import { makeCharacterContent } from "@/tests/fixtures/character.js";
import user from "@/models/user.js";
import orchestrator from "@/tests/orchestrator";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

const base = () => `${orchestrator.API_URL}/characters`;
const MISSING_ID = "00000000-0000-4000-8000-000000000000";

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

function get(id, cookie) {
  return fetch(`${base()}/${id}`, {
    headers: cookie ? { Cookie: cookie } : {},
  });
}

describe("GET /api/v1/characters/[id]", () => {
  describe("Usuário anônimo", () => {
    test("Consultando um personagem", async () => {
      const owner = await createLoggedUser();
      const saved = await saveCharacter(owner.cookie);

      const response = await get(saved.id, null);

      expect(response.status).toBe(403);
      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: 'Verifique se o seu usuário possui a feature "read:character".',
        status_code: 403,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Com o próprio personagem, traz o JSON completo", async () => {
      const owner = await createLoggedUser();
      const saved = await saveCharacter(owner.cookie, "Completa");

      const response = await get(saved.id, owner.cookie);
      expect(response.status).toBe(200);
      const body = await response.json();

      expect(body.id).toBe(saved.id);
      expect(body.name).toBe("Completa");
      expect(body.content.draft.name).toBe("Completa");
      expect(body).not.toHaveProperty("user_id");
      expect(body).not.toHaveProperty("deleted_at");
    });

    test.each(["nao-e-uuid", MISSING_ID])(
      "Com o identificador inexistente ou inválido %s",
      async (id) => {
        const owner = await createLoggedUser();

        const response = await get(id, owner.cookie);
        expect(response.status).toBe(404);
        expect(await response.json()).toEqual({
          name: "NotFoundError",
          message: "O personagem informado não foi encontrado.",
          action: "Verifique o identificador do personagem e tente novamente.",
          status_code: 404,
        });
      },
    );

    test("Com um personagem excluído", async () => {
      const owner = await createLoggedUser();
      const saved = await saveCharacter(owner.cookie);
      await fetch(`${base()}/${saved.id}`, {
        method: "DELETE",
        headers: { Cookie: owner.cookie },
      });

      const response = await get(saved.id, owner.cookie);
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

      const response = await get(saved.id, intruder.cookie);

      expect(response.status).toBe(404);
      expect(await response.json()).toEqual({
        name: "NotFoundError",
        message: "O personagem informado não foi encontrado.",
        action: "Verifique o identificador do personagem e tente novamente.",
        status_code: 404,
      });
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

      const response = await get(saved.id, owner.cookie);

      expect(response.status).toBe(403);
      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: 'Verifique se o seu usuário possui a feature "read:character".',
        status_code: 403,
      });
    });
  });
});
