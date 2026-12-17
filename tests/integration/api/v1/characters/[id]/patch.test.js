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

function patch(id, cookie, body) {
  return fetch(`${base()}/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: JSON.stringify(body),
  });
}

function get(id, cookie) {
  return fetch(`${base()}/${id}`, { headers: { Cookie: cookie } });
}

describe("PATCH /api/v1/characters/[id]", () => {
  describe("Usuário anônimo", () => {
    test("Editando um personagem", async () => {
      const owner = await createLoggedUser();
      const saved = await saveCharacter(owner.cookie);

      const response = await patch(saved.id, null, {
        content: makeCharacterContent(),
      });

      expect(response.status).toBe(403);
    });
  });

  describe("Dono do personagem", () => {
    test("Edita o personagem e atualiza `updated_at`", async () => {
      const owner = await createLoggedUser();
      const saved = await saveCharacter(owner.cookie, "Antes");

      const response = await patch(saved.id, owner.cookie, {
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

      const response = await patch(saved.id, owner.cookie, {
        content: invalid,
      });
      expect(response.status).toBe(400);

      const after = await (await get(saved.id, owner.cookie)).json();
      expect(after.name).toBe("Intacta");
    });

    test("Personagem excluído responde 404", async () => {
      const owner = await createLoggedUser();
      const saved = await saveCharacter(owner.cookie);
      await fetch(`${base()}/${saved.id}`, {
        method: "DELETE",
        headers: { Cookie: owner.cookie },
      });

      const response = await patch(saved.id, owner.cookie, {
        content: makeCharacterContent(),
      });

      expect(response.status).toBe(404);
    });
  });

  describe("Acesso cruzado entre contas", () => {
    test("Outra conta não edita e recebe 404", async () => {
      const owner = await createLoggedUser();
      const intruder = await createLoggedUser();
      const saved = await saveCharacter(owner.cookie, "Do dono");

      const response = await patch(saved.id, intruder.cookie, {
        content: makeCharacterContent({ name: "Invadido" }),
      });

      expect(response.status).toBe(404);
      expect((await response.json()).message).toBe(
        "O personagem informado não foi encontrado.",
      );

      const row = await database.query({
        text: "SELECT name, deleted_at FROM characters WHERE id = $1;",
        values: [saved.id],
      });
      expect(row.rows[0]).toEqual({ name: "Do dono", deleted_at: null });
    });
  });

  describe("Usuário sem as features de personagens", () => {
    test("O próprio dono é recusado (403)", async () => {
      const owner = await createLoggedUser();
      const saved = await saveCharacter(owner.cookie);
      await user.setFeatures(owner.user.id, [
        "create:session",
        "read:session",
        "update:user",
      ]);

      const response = await patch(saved.id, owner.cookie, {
        content: makeCharacterContent(),
      });

      expect(response.status).toBe(403);
    });
  });
});
