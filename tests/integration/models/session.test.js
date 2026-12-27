import session from "@/models/session.js";
import orchestrator from "@/tests/orchestrator.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("models/session.js", () => {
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
  });
});
