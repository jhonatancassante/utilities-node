import orchestrator from "@/tests/orchestrator.js";
import user from "@/models/user.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
  await orchestrator.createPocketCatalog();
});

const URL = `${orchestrator.API_URL}/entertainment/pokemon-pocket/sets`;

describe("GET /api/v1/entertainment/pokemon-pocket/sets", () => {
  describe("Usuário anônimo", () => {
    test("Listando as coleções", async () => {
      const response = await fetch(URL);
      expect(response.status).toBe(403);

      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "read:pocket_collection".',
        status_code: 403,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Listando as coleções com a conta recém-ativada", async () => {
      const createdUser = await orchestrator.createUser();
      await orchestrator.activateUser(createdUser);
      const sessionObject = await orchestrator.createSession(createdUser);

      const response = await fetch(URL, {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      expect(response.status).toBe(200);
    });
  });

  describe("Usuário sem a feature da coleção", () => {
    test("Listando as coleções", async () => {
      const createdUser = await orchestrator.createUser();
      await orchestrator.activateUser(createdUser);
      await user.setFeatures(createdUser.id, [
        "create:session",
        "read:session",
        "update:user",
      ]);
      const sessionObject = await orchestrator.createSession(createdUser);

      const response = await fetch(URL, {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      expect(response.status).toBe(403);
    });
  });

  describe("Usuário com acesso à coleção", () => {
    test("Listando as coleções com a contagem de cartas obtidas", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:pocket_collection",
        "update:pocket_collection",
      ]);
      await fetch(
        `${orchestrator.API_URL}/entertainment/pokemon-pocket/cards/T1-002`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ collected: true }),
        },
      );

      const response = await fetch(URL, {
        headers: { Cookie: `session_id=${session.token}` },
      });
      expect(response.status).toBe(200);

      expect(await response.json()).toEqual([
        {
          id: "T1",
          name: "Coleção de Teste",
          card_total: 3,
          collected_count: 1,
          release_date: "2024-10-30",
          boosters: [
            { id: "T1-pikachu", name: "Pikachu" },
            { id: "T1-mewtwo", name: "Mewtwo" },
          ],
        },
      ]);
    });

    test("Sem exibir a coleção de outro usuário", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:pocket_collection",
      ]);

      const response = await fetch(URL, {
        headers: { Cookie: `session_id=${session.token}` },
      });

      const responseBody = await response.json();
      expect(responseBody[0].collected_count).toBe(0);
    });
  });
});
