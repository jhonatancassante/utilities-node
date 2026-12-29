import orchestrator from "@/tests/orchestrator.ts";
import user from "@/models/user.ts";
import type { PocketCardItem } from "@/lib/client/api.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
  await orchestrator.createPocketCatalog();
});

const BASE_URL = `${orchestrator.API_URL}/entertainment/pokemon-pocket/sets`;

describe("GET /api/v1/entertainment/pokemon-pocket/sets/[set_id]/cards", () => {
  describe("Usuário anônimo", () => {
    test("Listando as cartas de uma coleção", async () => {
      const response = await fetch(`${BASE_URL}/T1/cards`);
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
    test("Sem a feature correspondente", async () => {
      const { user: createdUser, session } =
        await orchestrator.createUserWithFeatures([]);
      await orchestrator.removeRoleFromUser(createdUser);
      await user.setFeatures(createdUser.id, [
        "create:session",
        "read:session",
        "update:user",
      ]);

      const response = await fetch(`${BASE_URL}/T1/cards`, {
        headers: { Cookie: `session_id=${session.token}` },
      });
      expect(response.status).toBe(403);
      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "read:pocket_collection".',
        status_code: 403,
      });
    });

    test("Listando as cartas de uma coleção", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);

      const response = await fetch(`${BASE_URL}/T1/cards`, {
        headers: { Cookie: `session_id=${session.token}` },
      });
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody.set.id).toBe("T1");
      expect(responseBody.cards).toEqual([
        {
          id: "T1-001",
          set_id: "T1",
          local_id: "001",
          name: "Bulbasauro",
          image: "https://assets.example.com/T1/001",
          rarity: "Comum",
          boosters: [{ id: "T1-pikachu", name: "Pikachu" }],
          collected: false,
          collected_at: null,
        },
        expect.objectContaining({ id: "T1-002", rarity: "Incomum" }),
        expect.objectContaining({ id: "T1-003", boosters: [] }),
      ]);
    });

    test("Com coleção inexistente", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);

      const response = await fetch(`${BASE_URL}/Inexistente/cards`, {
        headers: { Cookie: `session_id=${session.token}` },
      });
      expect(response.status).toBe(404);

      expect(await response.json()).toEqual({
        name: "NotFoundError",
        message: "A coleção informada não foi encontrada.",
        action: "Verifique o código da coleção e tente novamente.",
        status_code: 404,
      });
    });

    test("Com código de coleção inválido", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);

      const response = await fetch(
        `${BASE_URL}/${encodeURIComponent("A1; DROP")}/cards`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );

      expect(response.status).toBe(404);
      expect(await response.json()).toEqual({
        name: "NotFoundError",
        message: "A coleção informada não foi encontrada.",
        action: "Verifique o código da coleção e tente novamente.",
        status_code: 404,
      });
    });

    test("Com cartas marcadas por outro usuário", async () => {
      const first = await orchestrator.createUserWithFeatures([]);
      const second = await orchestrator.createUserWithFeatures([]);
      await fetch(
        `${orchestrator.API_URL}/entertainment/pokemon-pocket/cards/T1-001`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${first.session.token}`,
          },
          body: JSON.stringify({ collected: true }),
        },
      );

      const firstBody = await (
        await fetch(`${BASE_URL}/T1/cards`, {
          headers: { Cookie: `session_id=${first.session.token}` },
        })
      ).json();
      const secondBody = await (
        await fetch(`${BASE_URL}/T1/cards`, {
          headers: { Cookie: `session_id=${second.session.token}` },
        })
      ).json();

      expect(
        firstBody.cards.map((card: PocketCardItem) => card.collected),
      ).toEqual([true, false, false]);
      expect(
        secondBody.cards.every((card: PocketCardItem) => !card.collected),
      ).toBe(true);
    });
  });
});
