import emailChange from "@/models/email-change.js";
import passwordReset from "@/models/password-reset.js";
import user from "@/models/user.js";
import orchestrator from "@/tests/orchestrator.js";

const NEW_EMAIL = "novo@example.com";
const NEW_PASSWORD = "Senha-" + "Nova-" + "Segura-" + "123!!";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("models/email-change.js", () => {
  describe(".confirm()", () => {
    test("Com a senha redefinida depois do pedido", async () => {
      const account = await orchestrator.createUser();
      const tokenId = await emailChange.sendLink(account, NEW_EMAIL);
      await emailChange.save(tokenId, account.id, NEW_EMAIL);

      const resetToken = await passwordReset.create(account.id);
      await passwordReset.resetPassword(resetToken.id, NEW_PASSWORD);

      await expect(emailChange.confirm(tokenId)).rejects.toMatchObject({
        statusCode: 404,
      });
      expect((await user.findOneById(account.id)).email).toBe(account.email);
    });
  });
});
