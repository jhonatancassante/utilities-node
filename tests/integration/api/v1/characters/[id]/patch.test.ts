import { makeCharacterContent } from "@/tests/fixtures/character.ts";
import database from "@/infra/database.ts";
import user from "@/models/user.ts";
import orchestrator from "@/tests/orchestrator.ts";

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

async function saveCharacter(cookie: string, name = "Aelindra") {
  const response = await fetch(base(), {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify({ content: makeCharacterContent({ name }) }),
  });
  return await response.json();
}

function patch(id: string, cookie: string | null, body: unknown) {
  return fetch(`${base()}/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: JSON.stringify(body),
  });
}

function get(id: string, cookie: string) {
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
      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "update:character".',
        status_code: 403,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Com o próprio personagem", async () => {
      const owner = await createLoggedUser();
      const saved = await saveCharacter(owner.cookie, "Antes");

      const response = await patch(saved.id, owner.cookie, {
        content: makeCharacterContent({ name: "Depois" }),
      });
      expect(response.status).toBe(200);
      const body = await response.json();

      expect(body).toEqual({
        ...saved,
        name: "Depois",
        summary: body.content.summary,
        content: body.content,
        updated_at: body.updated_at,
      });
      expect(body.content.draft.name).toBe("Depois");
      expect(body.updated_at > saved.updated_at).toBe(true);

      const after = await (await get(saved.id, owner.cookie)).json();
      expect(after).toEqual(body);
    });

    test("Com uma ficha inválida, sem alterar a que está salva", async () => {
      const owner = await createLoggedUser();
      const saved = await saveCharacter(owner.cookie, "Intacta");
      const invalid = makeCharacterContent({
        draft: { classId: "classe-que-nao-existe" },
      });

      const response = await patch(saved.id, owner.cookie, {
        content: invalid,
      });
      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: expect.stringContaining('"classe-que-nao-existe"'),
        action: "Exporte a ficha novamente pelo site e tente salvar de novo.",
        status_code: 400,
      });

      const after = await (await get(saved.id, owner.cookie)).json();
      expect(after.name).toBe("Intacta");
    });

    test("Com um personagem excluído", async () => {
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
      expect(await response.json()).toEqual({
        name: "NotFoundError",
        message: "O personagem informado não foi encontrado.",
        action: "Verifique o identificador do personagem e tente novamente.",
        status_code: 404,
      });
    });

    test("Com o personagem de outra conta", async () => {
      const owner = await createLoggedUser();
      const intruder = await createLoggedUser();
      const saved = await saveCharacter(owner.cookie, "Do dono");

      const response = await patch(saved.id, intruder.cookie, {
        content: makeCharacterContent({ name: "Invadido" }),
      });

      expect(response.status).toBe(404);
      expect(await response.json()).toEqual({
        name: "NotFoundError",
        message: "O personagem informado não foi encontrado.",
        action: "Verifique o identificador do personagem e tente novamente.",
        status_code: 404,
      });

      const row = await database.query({
        text: `
          SELECT
            name,
            deleted_at
          FROM
            characters
          WHERE
            id = $1
        ;`,
        values: [saved.id],
      });
      expect(row.rows[0]).toEqual({ name: "Do dono", deleted_at: null });
    });

    test("Sem a feature correspondente, mesmo sendo o dono", async () => {
      const owner = await createLoggedUser();
      const saved = await saveCharacter(owner.cookie);
      await orchestrator.removeRoleFromUser(owner.user);
      await user.setFeatures(owner.user.id, [
        "create:session",
        "read:session",
        "update:user",
      ]);

      const response = await patch(saved.id, owner.cookie, {
        content: makeCharacterContent(),
      });

      expect(response.status).toBe(403);
      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "update:character".',
        status_code: 403,
      });
    });
  });
});
