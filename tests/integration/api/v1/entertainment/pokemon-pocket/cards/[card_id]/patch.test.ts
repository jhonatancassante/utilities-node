import orchestrator from "@/tests/orchestrator.ts";
import database from "@/infra/database.ts";
import user from "@/models/user.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
  await orchestrator.createPocketCatalog();
});

const BASE_URL = `${orchestrator.API_URL}/entertainment/pokemon-pocket/cards`;

function patchCard(cardId: string, sessionToken: string | null, body: unknown) {
  return fetch(`${BASE_URL}/${cardId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...(sessionToken && { Cookie: `session_id=${sessionToken}` }),
    },
    body: JSON.stringify(body),
  });
}

async function findCollectedIds(userId: string) {
  const results = await database.query({
    text: `
      SELECT
        card_id
      FROM
        user_pocket_cards
      WHERE
        user_id = $1
    ;`,
    values: [userId],
  });
  return results.rows.map((row) => row.card_id);
}

describe("PATCH /api/v1/entertainment/pokemon-pocket/cards/[card_id]", () => {
  describe("Usuário anônimo", () => {
    test("Marcando uma carta", async () => {
      const response = await patchCard("T1-001", null, { collected: true });
      expect(response.status).toBe(403);

      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "update:pocket_collection".',
        status_code: 403,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Com acesso somente de leitura", async () => {
      const { user: createdUser, session } =
        await orchestrator.createUserWithFeatures([]);
      await orchestrator.removeRoleFromUser(createdUser);
      await user.setFeatures(createdUser.id, [
        "create:session",
        "read:session",
        "update:user",
        "read:pocket_collection",
      ]);

      const response = await patchCard("T1-001", session.token, {
        collected: true,
      });

      expect(response.status).toBe(403);
      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "update:pocket_collection".',
        status_code: 403,
      });
    });

    test("Marcando e desmarcando uma carta", async () => {
      const { user: createdUser, session } =
        await orchestrator.createUserWithFeatures([]);

      const marked = await patchCard("T1-003", session.token, {
        collected: true,
      });
      expect(marked.status).toBe(200);

      const markedBody = await marked.json();

      expect(markedBody).toEqual({
        id: "T1-003",
        collected: true,
        collected_at: markedBody.collected_at,
      });
      expect(Date.parse(markedBody.collected_at)).not.toBeNaN();
      expect(await findCollectedIds(createdUser.id)).toEqual(["T1-003"]);

      const unmarked = await patchCard("T1-003", session.token, {
        collected: false,
      });
      expect(unmarked.status).toBe(200);
      expect(await unmarked.json()).toEqual({
        id: "T1-003",
        collected: false,
        collected_at: null,
      });
      expect(await findCollectedIds(createdUser.id)).toEqual([]);
    });

    test("Marcando a mesma carta duas vezes", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);

      const first = await (
        await patchCard("T1-002", session.token, { collected: true })
      ).json();
      const second = await patchCard("T1-002", session.token, {
        collected: true,
      });

      expect(second.status).toBe(200);
      expect((await second.json()).collected_at).toBe(first.collected_at);
    });

    test("Com carta inexistente", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);

      const response = await patchCard("T1-999", session.token, {
        collected: true,
      });
      expect(response.status).toBe(404);

      expect(await response.json()).toEqual({
        name: "NotFoundError",
        message: "A carta informada não foi encontrada.",
        action: "Verifique o código da carta e tente novamente.",
        status_code: 404,
      });
    });

    test("Com o campo collected inválido", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);

      const response = await patchCard("T1-001", session.token, {
        collected: "sim",
      });
      expect(response.status).toBe(400);

      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: 'O campo "collected" deve ser verdadeiro ou falso.',
        action: "Informe true para marcar a carta ou false para desmarcar.",
        status_code: 400,
      });
    });

    test("Com corpo que não é um objeto", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);

      const response = await patchCard("T1-001", session.token, []);

      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "O corpo da requisição deve ser um objeto JSON.",
        action: "Envie um objeto com o campo collected.",
        status_code: 400,
      });
    });
  });
});
