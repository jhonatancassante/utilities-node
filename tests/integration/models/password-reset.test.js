import emailChange from "@/models/email-change.js";
import passwordReset from "@/models/password-reset.js";
import user from "@/models/user.js";
import orchestrator from "@/tests/orchestrator.js";

const NEW_PASSWORD = "Senha-" + "Nova-" + "Segura-" + "123!!";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("models/password-reset.js", () => {
  describe(".create()", () => {
    test("Com a conta sendo banida ao mesmo tempo", async () => {
      const account = await orchestrator.createUser();
      await passwordReset.create(account.id);

      const result = await orchestrator.runDuringBan(account.id, () =>
        passwordReset.create(account.id),
      );

      expect(result).toMatchObject({ status: "fulfilled" });
    });
  });

  describe(".findOneValidById()", () => {
    test("Com só o nome da conta alterado depois do pedido", async () => {
      const account = await orchestrator.createUser();
      const resetToken = await passwordReset.create(account.id);

      await user.update(account.username, {
        name: "Outro Nome",
        email: account.email,
      });

      await expect(
        passwordReset.findOneValidById(resetToken.id),
      ).resolves.toBeDefined();
    });
  });

  describe(".resetPassword()", () => {
    test("Com a conta sendo banida ao mesmo tempo", async () => {
      const account = await orchestrator.createUser();
      const resetToken = await passwordReset.create(account.id);

      const result = await orchestrator.runDuringBan(account.id, () =>
        passwordReset.resetPassword(resetToken.id, NEW_PASSWORD),
      );

      expect(result).toMatchObject({ reason: { statusCode: 404 } });
    });

    test.each([
      [
        "confirmar o novo e-mail",
        async (account) => {
          const tokenId = await emailChange.sendLink(
            account,
            `novo-${account.id}@example.com`,
          );
          await emailChange.save(
            tokenId,
            account.id,
            `novo-${account.id}@example.com`,
          );
          await emailChange.confirm(tokenId);
        },
      ],
      [
        "trocar o e-mail pela administração",
        (account) =>
          user.update(account.username, {
            email: `novo-${account.id}@example.com`,
          }),
      ],
      [
        "trocar a senha",
        (account) => user.update(account.username, { password: NEW_PASSWORD }),
      ],
    ])("Com um link pedido antes de %s", async (_, change) => {
      const account = await orchestrator.createUser();
      const resetToken = await passwordReset.create(account.id);

      await change(account);

      await expect(
        passwordReset.resetPassword(
          resetToken.id,
          "Senha-" + "Invasor-" + "123456!!",
        ),
      ).rejects.toMatchObject({ statusCode: 404 });
    });
  });
});
