import { jest } from "@jest/globals";

import email from "@/infra/email.js";
import { updateUser } from "@/lib/server/update-user.js";
import emailChange from "@/models/email-change.js";
import password from "@/models/password.js";
import passwordReset from "@/models/password-reset.js";
import session from "@/models/session.js";
import user from "@/models/user.js";
import orchestrator from "tests/orchestrator.js";

const CURRENT_PASSWORD = "Senha-Atual-Segura-123!!";
const NEW_PASSWORD = "Senha-Nova-Segura-123!!";
const NEW_EMAIL = "novo@example.com";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
});

beforeEach(async () => {
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

afterEach(() => {
  jest.restoreAllMocks();
});

async function createAccount() {
  const { id } = await orchestrator.createUser({ password: CURRENT_PASSWORD });
  return user.findOneById(id);
}

function changeEmailAndPassword(account) {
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

describe("models/email-change.js", () => {
  test("Redefinir a senha cancela a troca de e-mail pendente", async () => {
    const account = await createAccount();
    const tokenId = await emailChange.sendLink(account, NEW_EMAIL);
    await emailChange.save(tokenId, account.id, NEW_EMAIL);

    const resetToken = await passwordReset.create(account.id);
    await passwordReset.resetPassword(resetToken.id, NEW_PASSWORD);

    await expect(emailChange.confirm(tokenId)).rejects.toMatchObject({
      statusCode: 404,
    });
    expect((await user.findOneById(account.id)).email).toBe(account.email);
  });

  test("Trocar e-mail e senha juntos mantém o link válido", async () => {
    const account = await createAccount();
    await orchestrator.deleteAllEmail();
    await changeEmailAndPassword(account);

    const { text } = await orchestrator.getLastEmail();
    await emailChange.confirm(orchestrator.extractUUID(text));

    expect((await user.findOneById(account.id)).email).toBe(NEW_EMAIL);
  });

  test.each([
    [
      "confirmar o novo e-mail",
      async (account) => {
        const tokenId = await emailChange.sendLink(account, NEW_EMAIL);
        await emailChange.save(tokenId, account.id, NEW_EMAIL);
        await emailChange.confirm(tokenId);
      },
    ],
    [
      "trocar o e-mail pela administração",
      (account) => user.update(account.username, { email: NEW_EMAIL }),
    ],
    [
      "trocar a senha",
      (account) => user.update(account.username, { password: NEW_PASSWORD }),
    ],
  ])("O link de recuperação de senha é cancelado ao %s", async (_, change) => {
    const account = await createAccount();
    const resetToken = await passwordReset.create(account.id);

    await change(account);

    await expect(
      passwordReset.resetPassword(resetToken.id, "Senha-Invasor-123456!!"),
    ).rejects.toMatchObject({ statusCode: 404 });
  });

  test("Alterar só o nome mantém o link de recuperação de senha", async () => {
    const account = await createAccount();
    const resetToken = await passwordReset.create(account.id);

    await user.update(account.username, {
      name: "Outro Nome",
      email: account.email,
    });

    await expect(
      passwordReset.findOneValidById(resetToken.id),
    ).resolves.toBeDefined();
  });

  test("Falha no envio do link não altera a senha nem encerra a sessão", async () => {
    const account = await createAccount();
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
});
