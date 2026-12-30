import { jest } from "@jest/globals";

import email from "@/infra/email.ts";
import { ServiceError } from "@/infra/errors.ts";
import emailChange from "@/models/email-change.ts";
import passwordReset from "@/models/password-reset.ts";
import user, { type UserRow } from "@/models/user.ts";
import orchestrator from "@/tests/orchestrator.ts";

const NEW_PASSWORD = "Senha-" + "Nova-" + "Segura-" + "123!!";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("models/password-reset.ts", () => {
  describe(".requestByEmail()", () => {
    test("Com falha no envio do e-mail, registra o erro sem revelar a conta", async () => {
      const account = await orchestrator.createUser();
      await orchestrator.activateUser(account);
      const failure = new ServiceError({
        message: "Não foi possível enviar o e-mail.",
      });
      jest.spyOn(email, "send").mockRejectedValue(failure);
      const log = jest.spyOn(console, "error").mockImplementation(() => {});

      await expect(
        passwordReset.requestByEmail(account.email),
      ).resolves.toMatchObject({ user_id: account.id });
      expect(log).toHaveBeenCalledWith(failure);
    });
  });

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

      await user.update(
        account.username,
        {
          name: "Outro Nome",
          email: account.email,
        },
        { actorUserId: account.id },
      );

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
        async (account: UserRow) => {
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
        (account: UserRow) =>
          user.update(
            account.username,
            {
              email: `novo-${account.id}@example.com`,
            },
            { actorUserId: account.id },
          ),
      ],
      [
        "trocar a senha",
        (account: UserRow) =>
          user.update(
            account.username,
            { password: NEW_PASSWORD },
            { actorUserId: account.id },
          ),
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
