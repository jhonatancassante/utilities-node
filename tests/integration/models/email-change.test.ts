import { randomUUID } from "node:crypto";

import emailChange from "@/models/email-change.ts";
import passwordReset from "@/models/password-reset.ts";
import user from "@/models/user.ts";
import orchestrator from "@/tests/orchestrator.ts";

const NEW_EMAIL = "novo@example.com";
const NEW_PASSWORD = "Senha-" + "Nova-" + "Segura-" + "123!!";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("models/email-change.ts", () => {
  describe(".save()", () => {
    test("Com a conta sendo banida ao mesmo tempo", async () => {
      const account = await orchestrator.createUser();
      await emailChange.save(randomUUID(), account.id, NEW_EMAIL);

      const result = await orchestrator.runDuringBan(account.id, () =>
        emailChange.save(randomUUID(), account.id, NEW_EMAIL),
      );

      expect(result).toMatchObject({ status: "fulfilled" });
    });
  });

  describe(".confirm()", () => {
    test("Com a conta sendo banida ao mesmo tempo", async () => {
      const account = await orchestrator.createUser();
      const tokenId = randomUUID();
      await emailChange.save(tokenId, account.id, NEW_EMAIL);

      const result = await orchestrator.runDuringBan(account.id, () =>
        emailChange.confirm(tokenId),
      );

      expect(result).toMatchObject({ reason: { statusCode: 404 } });
    });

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
