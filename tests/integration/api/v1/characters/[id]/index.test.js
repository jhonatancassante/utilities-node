import { makeCharacterContent } from "@/tests/fixtures/character.js";
import database from "@/infra/database.js";
import user from "@/models/user.js";
import orchestrator from "@/tests/orchestrator";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

const base = () => `${orchestrator.API_URL}/characters`;

async function createLoggedUser() {
  const createdUser = await orchestrator.createUser();
  await orchestrator.activateUser(createdUser);
  const sessionObject = await orchestrator.createSession(createdUser);
  return { user: createdUser, cookie: `session_id=${sessionObject.token}` };
}

async function saveCharacter(cookie, name = "Aelindra") {
  const response = await fetch(base(), {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify({ content: makeCharacterContent({ name }) }),
  });
  return await response.json();
}

function request(method, id, cookie, body) {
  return fetch(`${base()}/${id}`, {
    method,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
}

describe("/api/v1/characters/[id]", () => {
  describe("Usuário anônimo", () => {
    test.each(["GET", "PATCH", "DELETE"])("%s é recusado", async (method) => {
      const owner = await createLoggedUser();
      const saved = await saveCharacter(owner.cookie);
      const response = await request(
        method,
        saved.id,
        null,
        method === "PATCH" ? { content: makeCharacterContent() } : undefined,
      );

      expect(response.status).toBe(403);
    });
  });

  describe("Dono do personagem", () => {
    test("Consulta o personagem com o JSON completo", async () => {
      const owner = await createLoggedUser();
      const saved = await saveCharacter(owner.cookie, "Completa");

      const response = await request("GET", saved.id, owner.cookie);
      expect(response.status).toBe(200);
      const body = await response.json();

      expect(body.id).toBe(saved.id);
      expect(body.name).toBe("Completa");
      expect(body.content.draft.name).toBe("Completa");
    });

    test("Edita o personagem e atualiza `updated_at`", async () => {
      const owner = await createLoggedUser();
      const saved = await saveCharacter(owner.cookie, "Antes");

      const response = await request("PATCH", saved.id, owner.cookie, {
        content: makeCharacterContent({ name: "Depois" }),
      });
      expect(response.status).toBe(200);
      const body = await response.json();

      expect(body.name).toBe("Depois");
      expect(body.content.draft.name).toBe("Depois");
      expect(Date.parse(body.updated_at)).toBeGreaterThanOrEqual(
        Date.parse(saved.updated_at),
      );
      expect(body.created_at).toBe(saved.created_at);
    });

    test("Edição com ficha inválida não altera o salvo", async () => {
      const owner = await createLoggedUser();
      const saved = await saveCharacter(owner.cookie, "Intacta");
      const invalid = makeCharacterContent({
        draft: { classId: "classe-que-nao-existe" },
      });

      const response = await request("PATCH", saved.id, owner.cookie, {
        content: invalid,
      });
      expect(response.status).toBe(400);

      const after = await (await request("GET", saved.id, owner.cookie)).json();
      expect(after.name).toBe("Intacta");
    });

    test("Exclui com exclusão lógica e some da consulta e da lista", async () => {
      const owner = await createLoggedUser();
      const saved = await saveCharacter(owner.cookie);

      const response = await request("DELETE", saved.id, owner.cookie);
      expect(response.status).toBe(200);

      const row = await database.query({
        text: "SELECT deleted_at FROM characters WHERE id = $1;",
        values: [saved.id],
      });
      expect(row.rowCount).toBe(1);
      expect(row.rows[0].deleted_at).not.toBeNull();

      expect((await request("GET", saved.id, owner.cookie)).status).toBe(404);
      expect((await request("DELETE", saved.id, owner.cookie)).status).toBe(
        404,
      );
      expect(
        (
          await request("PATCH", saved.id, owner.cookie, {
            content: makeCharacterContent(),
          })
        ).status,
      ).toBe(404);

      const list = await (
        await fetch(base(), { headers: { Cookie: owner.cookie } })
      ).json();
      expect(list.characters).toEqual([]);
    });

    test.each(["nao-e-uuid", "00000000-0000-4000-8000-000000000000"])(
      "Identificador inexistente ou inválido (%s) responde 404",
      async (id) => {
        const owner = await createLoggedUser();

        expect((await request("GET", id, owner.cookie)).status).toBe(404);
      },
    );
  });

  describe("Acesso cruzado entre contas", () => {
    test("Outra conta não consulta, edita nem exclui, e recebe 404", async () => {
      const owner = await createLoggedUser();
      const intruder = await createLoggedUser();
      const saved = await saveCharacter(owner.cookie, "Do dono");

      const get = await request("GET", saved.id, intruder.cookie);
      const patch = await request("PATCH", saved.id, intruder.cookie, {
        content: makeCharacterContent({ name: "Invadido" }),
      });
      const del = await request("DELETE", saved.id, intruder.cookie);

      for (const response of [get, patch, del]) {
        expect(response.status).toBe(404);
        expect((await response.json()).message).toBe(
          "O personagem informado não foi encontrado.",
        );
      }

      const row = await database.query({
        text: "SELECT name, deleted_at FROM characters WHERE id = $1;",
        values: [saved.id],
      });
      expect(row.rows[0]).toEqual({ name: "Do dono", deleted_at: null });

      const stillThere = await request("GET", saved.id, owner.cookie);
      expect(stillThere.status).toBe(200);
    });

    test("A resposta para personagem alheio é igual à de um que não existe", async () => {
      const owner = await createLoggedUser();
      const intruder = await createLoggedUser();
      const saved = await saveCharacter(owner.cookie);

      const alien = await (
        await request("GET", saved.id, intruder.cookie)
      ).json();
      const missing = await (
        await request(
          "GET",
          "00000000-0000-4000-8000-000000000000",
          intruder.cookie,
        )
      ).json();

      expect(alien.message).toBe(missing.message);
      expect(alien.action).toBe(missing.action);
    });

    test("Sem a feature, o dono também é recusado (403)", async () => {
      const owner = await createLoggedUser();
      const saved = await saveCharacter(owner.cookie);
      await user.setFeatures(owner.user.id, [
        "create:session",
        "read:session",
        "update:user",
      ]);

      for (const [method, body] of [
        ["GET"],
        ["PATCH", { content: makeCharacterContent() }],
        ["DELETE"],
      ]) {
        const response = await request(method, saved.id, owner.cookie, body);
        expect(response.status).toBe(403);
      }
    });
  });
});
