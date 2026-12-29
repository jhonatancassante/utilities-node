import { setTimeout } from "node:timers/promises";

import database from "@/infra/database.ts";
import user from "@/models/user.ts";
import orchestrator from "@/tests/orchestrator.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("models/user.ts", () => {
  describe(".create()", () => {
    test("Com espaços antes e depois do nome de usuário e do e-mail", async () => {
      const created = await orchestrator.createUser({
        username: "  comespacos ",
        email: " com-espacos@example.com ",
      });

      expect(created).toMatchObject({
        username: "comespacos",
        email: "com-espacos@example.com",
      });
    });
  });

  describe(".findOneById()", () => {
    test("Com id inexistente", async () => {
      await expect(
        user.findOneById("99999999-9999-4999-8999-999999999999"),
      ).rejects.toMatchObject({
        name: "NotFoundError",
        message: "O id de usuário informado não foi encontrado no sistema.",
      });
    });
  });

  describe(".setBanStatus()", () => {
    test("Com um status que não é booleano, não bane a conta", async () => {
      const account = await orchestrator.createUser();

      await expect(
        // @ts-expect-error valor inválido de propósito
        user.setBanStatus(account.username, "banido"),
      ).rejects.toMatchObject({ name: "ValidationError" });

      expect((await user.findOneById(account.id)).banned_at).toBeNull();
    });
  });

  describe(".setTimeoutStatus()", () => {
    test("Sem informar quem suspende, não suspende a conta", async () => {
      const account = await orchestrator.createUser();

      await expect(
        // @ts-expect-error falta quem suspende, de propósito
        user.setTimeoutStatus(
          account.username,
          new Date(Date.now() + 60000).toISOString(),
        ),
      ).rejects.toMatchObject({ name: "NotFoundError" });

      expect((await user.findOneById(account.id)).timeout_until).toBeNull();
    });
  });

  describe(".update()", () => {
    test("Com outro campo alterado ao mesmo tempo, mantém as duas alterações", async () => {
      const account = await orchestrator.createUser();
      const newEmail = `novo-${account.id}@example.com`;
      let nameUpdate;

      await database.transaction(async (client) => {
        await client.query({
          text: `
            UPDATE
              users
            SET
              email = $2
            WHERE
              id = $1
          ;`,
          values: [account.id, newEmail],
        });
        // Já leu o e-mail antigo e espera a conta ser liberada para gravar.
        nameUpdate = user.update(
          account.username,
          { name: "Outro Nome" },
          { actorUserId: account.id },
        );
        await setTimeout(200);
      });
      await nameUpdate;

      expect(await user.findOneById(account.id)).toMatchObject({
        name: "Outro Nome",
        email: newEmail,
      });
    });
  });
});
