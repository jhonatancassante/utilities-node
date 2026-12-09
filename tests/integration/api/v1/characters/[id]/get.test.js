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
    });
  });

  describe("Dono do personagem", () => {
    test("Consulta o personagem com o JSON completo", async () => {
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
      "Identificador inexistente ou inválido (%s) responde 404",
      async (id) => {
        const owner = await createLoggedUser();

        expect((await get(id, owner.cookie)).status).toBe(404);
      },
    );

    test("Personagem excluído responde 404", async () => {
      const owner = await createLoggedUser();
      const saved = await saveCharacter(owner.cookie);
      await fetch(`${base()}/${saved.id}`, {
        method: "DELETE",
        headers: { Cookie: owner.cookie },
      });

      expect((await get(saved.id, owner.cookie)).status).toBe(404);
    });
  });

  describe("Acesso cruzado entre contas", () => {
    test("Outra conta não consulta e recebe 404", async () => {
      const owner = await createLoggedUser();
      const intruder = await createLoggedUser();
      const saved = await saveCharacter(owner.cookie, "Do dono");

      const response = await get(saved.id, intruder.cookie);

      expect(response.status).toBe(404);
      expect((await response.json()).message).toBe(
        "O personagem informado não foi encontrado.",
      );
    });

    test("A resposta para personagem alheio é igual à de um que não existe", async () => {
      const owner = await createLoggedUser();
      const intruder = await createLoggedUser();
      const saved = await saveCharacter(owner.cookie);

      const alien = await (await get(saved.id, intruder.cookie)).json();
      const missing = await (await get(MISSING_ID, intruder.cookie)).json();

      expect(alien.message).toBe(missing.message);
      expect(alien.action).toBe(missing.action);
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

      const response = await get(saved.id, owner.cookie);

      expect(response.status).toBe(403);
    });
  });
});
