import { makeCharacterContent } from "@/tests/fixtures/character.js";
import user from "@/models/user.js";
import orchestrator from "@/tests/orchestrator";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

const url = () => `${orchestrator.API_URL}/characters`;

async function createLoggedUser() {
  const createdUser = await orchestrator.createUser();
  await orchestrator.activateUser(createdUser);
  const sessionObject = await orchestrator.createSession(createdUser);
  return { user: createdUser, cookie: `session_id=${sessionObject.token}` };
}

async function saveCharacter(cookie, name) {
  const response = await fetch(url(), {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify({ content: makeCharacterContent({ name }) }),
  });
  return await response.json();
}

describe("GET /api/v1/characters", () => {
  describe("Usuário anônimo", () => {
    test("Listando os personagens", async () => {
      const response = await fetch(url());

      expect(response.status).toBe(403);
    });
  });

  describe("Usuário ativado (features padrão)", () => {
    test("Lista sem o JSON completo e com o limite da conta", async () => {
      const { cookie } = await createLoggedUser();
      const saved = await saveCharacter(cookie, "Aelindra");

      const response = await fetch(url(), { headers: { Cookie: cookie } });
      expect(response.status).toBe(200);
      const body = await response.json();

      expect(body.limit).toBe(10);
      expect(body.characters).toHaveLength(1);
      expect(body.characters[0].id).toBe(saved.id);
      expect(body.characters[0]).not.toHaveProperty("content");
      expect(body.characters[0]).not.toHaveProperty("user_id");
      expect(body.characters[0]).not.toHaveProperty("deleted_at");
    });

    test("Traz só os personagens da própria conta", async () => {
      const first = await createLoggedUser();
      const second = await createLoggedUser();
      await saveCharacter(first.cookie, "Da primeira");
      await saveCharacter(second.cookie, "Da segunda");

      const response = await fetch(url(), {
        headers: { Cookie: second.cookie },
      });
      const body = await response.json();

      expect(body.characters.map(({ name }) => name)).toEqual(["Da segunda"]);
    });
  });

  describe("Usuário sem as features de personagens", () => {
    test("Listando os personagens", async () => {
      const { user: logged, cookie } = await createLoggedUser();
      await user.setFeatures(logged.id, [
        "create:session",
        "read:session",
        "update:user",
      ]);

      const response = await fetch(url(), { headers: { Cookie: cookie } });

      expect(response.status).toBe(403);
    });
  });
});
