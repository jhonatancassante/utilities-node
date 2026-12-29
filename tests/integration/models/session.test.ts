import database from "@/infra/database.ts";
import session from "@/models/session.ts";
import orchestrator from "@/tests/orchestrator.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

type Block = { bannedAt?: Date; timeoutUntil?: Date };

// Bloqueia a conta direto no banco: pela API as sessões também são encerradas,
// e aqui o que se confere é a sessão que ficou aberta.
async function blockAccount(userId: string, { bannedAt, timeoutUntil }: Block) {
  await database.query({
    text: `
      UPDATE
        users
      SET
        banned_at = $2,
        timeout_until = $3
      WHERE
        id = $1
    ;`,
    values: [userId, bannedAt ?? null, timeoutUntil ?? null],
  });
}

const BLOCKS: [string, Block, string][] = [
  ["banida", { bannedAt: new Date() }, "BannedUserError"],
  [
    "suspensa",
    { timeoutUntil: new Date("2099-01-01T00:00:00.000Z") },
    "TimedOutUserError",
  ],
];

describe("models/session.ts", () => {
  describe(".create()", () => {
    test("O banco não guarda o token, só o hash dele", async () => {
      const account = await orchestrator.createUser();

      const { id, token } = await session.create(account.id);

      const { rows } = await database.query({
        text: `
          SELECT
            token
          FROM
            sessions
          WHERE
            id = $1
        ;`,
        values: [id],
      });
      expect(token).toMatch(/^[0-9a-f]{96}$/);
      expect(rows[0]!.token).toMatch(/^[0-9a-f]{64}$/);
    });

    test("A sessão vale por 30 dias", async () => {
      const account = await orchestrator.createUser();
      const before = Date.now();

      const { expires_at } = await session.create(account.id);

      const lifetime = expires_at.getTime() - before;
      expect(lifetime / (24 * 60 * 60 * 1000)).toBeCloseTo(30, 1);
    });

    test.each(BLOCKS)("Com a conta %s", async (_, block, errorName) => {
      const account = await orchestrator.createUser();
      await blockAccount(account.id, block);

      await expect(session.create(account.id)).rejects.toMatchObject({
        name: errorName,
      });
    });
  });

  describe(".findOneValidByToken()", () => {
    test.each(BLOCKS)("Com a conta %s", async (_, block) => {
      const account = await orchestrator.createUser();
      const activeSession = await orchestrator.createSession(account);
      await blockAccount(account.id, block);

      await expect(
        session.findOneValidByToken(activeSession.token),
      ).rejects.toMatchObject({ name: "UnauthorizedError" });
    });
  });

  describe(".renew()", () => {
    test("Com a sessão encerrada depois de conferida", async () => {
      const account = await orchestrator.createUser();
      const activeSession = await orchestrator.createSession(account);
      const foundSession = await session.findOneValidByToken(
        activeSession.token,
      );

      await session.expireAllByUserId(account.id);

      await expect(session.renew(foundSession.id)).rejects.toMatchObject({
        name: "UnauthorizedError",
        message: "Usuário não possui sessão ativa.",
      });
    });

    test.each(BLOCKS)("Com a conta %s", async (_, block) => {
      const account = await orchestrator.createUser();
      const activeSession = await orchestrator.createSession(account);
      await blockAccount(account.id, block);

      await expect(session.renew(activeSession.id)).rejects.toMatchObject({
        name: "UnauthorizedError",
      });
    });
  });
});
