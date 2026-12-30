import { jest } from "@jest/globals";

import email from "@/infra/email.ts";
import { updateUser } from "@/lib/server/update-user.ts";
import emailChange from "@/models/email-change.ts";
import password from "@/models/password.ts";
import session from "@/models/session.ts";
import user, { type User, type UserRow } from "@/models/user.ts";
import orchestrator from "@/tests/orchestrator.ts";

const CURRENT_PASSWORD = "Senha-" + "Atual-" + "Segura-" + "123!!";
const NEW_PASSWORD = "Senha-" + "Nova-" + "Segura-" + "123!!";
const NEW_EMAIL = "novo@example.com";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

afterEach(() => {
  jest.restoreAllMocks();
});

function changeEmailAndPassword(createdUser: UserRow) {
  // O `updateUser` só usa os campos da própria linha.
  const account = createdUser as User;

  return updateUser({
    actor: account,
    targetUser: account,
    body: {
      email: NEW_EMAIL,
      password: NEW_PASSWORD,
      current_password: CURRENT_PASSWORD,
    },
  });
}

describe("lib/server/update-user.ts", () => {
  describe(".updateUser()", () => {
    test("Com falha no envio do link, não altera a senha nem encerra a sessão", async () => {
      const account = await orchestrator.createUser({
        password: CURRENT_PASSWORD,
      });
      const { token } = await orchestrator.createSession(account);
      jest.spyOn(email, "send").mockRejectedValue(new Error("SMTP fora do ar"));

      await expect(changeEmailAndPassword(account)).rejects.toThrow(
        "SMTP fora do ar",
      );

      const stored = await user.findOneById(account.id);
      expect(await password.compare(CURRENT_PASSWORD, stored.password)).toBe(
        true,
      );
      await expect(session.findOneValidByToken(token)).resolves.toBeDefined();
    });

    test("Com e-mail e senha juntos, o link de confirmação continua válido", async () => {
      const account = await orchestrator.createUser({
        password: CURRENT_PASSWORD,
      });
      await orchestrator.deleteAllEmail();
      await changeEmailAndPassword(account);

      const { text } = await orchestrator.getLastEmail();
      await emailChange.confirm(orchestrator.extractUUID(text)!);

      expect((await user.findOneById(account.id)).email).toBe(NEW_EMAIL);
    });
  });
});
