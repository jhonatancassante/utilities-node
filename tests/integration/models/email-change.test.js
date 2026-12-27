import { randomUUID } from "node:crypto";
import { setTimeout } from "node:timers/promises";

import database from "@/infra/database.js";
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
  describe(".save()", () => {
    // Quem bane trava a conta e depois os links. Se o pedido travasse os links
    // primeiro, o banco cancelaria um dos dois.
    test("Com a conta sendo banida ao mesmo tempo", async () => {
      const account = await orchestrator.createUser();
      await emailChange.save(randomUUID(), account.id, NEW_EMAIL);
      let request;

      await database.transaction(async (client) => {
        await client.query({
          text: `
            SELECT
              id
            FROM
              users
            WHERE
              id = $1
            FOR UPDATE
          ;`,
          values: [account.id],
        });
        request = emailChange.save(randomUUID(), account.id, NEW_EMAIL);
        await setTimeout(200);
        await client.query({
          text: `
            DELETE FROM
              user_email_change_tokens
            WHERE
              user_id = $1
          ;`,
          values: [account.id],
        });
      });

      await expect(request).resolves.not.toThrow();
    });
  });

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
