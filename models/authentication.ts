import crypto from "node:crypto";
import user from "@/models/user.ts";
import password from "@/models/password.ts";
import {
  BannedUserError,
  TimedOutUserError,
  NotFoundError,
  UnauthorizedError,
} from "@/infra/errors.ts";

let dummyHashPromise: Promise<string | null> | null = null;

// O hash falso só é gerado na primeira vez em que é necessário, e não no
// carregamento do módulo. Se a geração falhar, a próxima chamada tenta de novo.
function getDummyHash() {
  if (!dummyHashPromise) {
    dummyHashPromise = password
      .hash(crypto.randomBytes(16).toString("hex"))
      .catch(() => {
        dummyHashPromise = null;
        return null;
      });
  }

  return dummyHashPromise;
}

async function getUser(providedEmail: string, providedPassword: string) {
  try {
    const storedUser = await findUserByEmail(providedEmail);

    await validatePassword(providedPassword, storedUser.password);

    if (storedUser.banned_at) {
      throw new BannedUserError({});
    }

    if (
      storedUser.timeout_until &&
      new Date(storedUser.timeout_until) > new Date()
    ) {
      throw new TimedOutUserError({
        message: `Esta conta está suspensa até ${new Date(storedUser.timeout_until).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}.`,
      });
    }

    return storedUser;
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      throw new UnauthorizedError({
        message: "Não foi possível autenticar seu usuário no sistema.",
        action:
          "Verifique se digitou o e-mail e a senha corretamente e tente novamente.",
        cause: error,
      });
    }

    throw error;
  }

  async function findUserByEmail(providedEmail: string) {
    try {
      return await user.findOneByEmail(providedEmail);
    } catch (error) {
      if (error instanceof NotFoundError) {
        const dummyHash = await getDummyHash();
        if (dummyHash) {
          await password.compare(providedPassword, dummyHash);
        }
        throw new UnauthorizedError({
          message: "E-mail não confere.",
          action:
            "Verifique se digitou o e-mail corretamente e tente novamente.",
          cause: error,
        });
      }
      throw error;
    }
  }

  async function validatePassword(
    providedPassword: string,
    storedPassword: string,
  ) {
    const correctPasswordMatch = await password.compare(
      providedPassword,
      storedPassword,
    );

    if (!correctPasswordMatch) {
      throw new UnauthorizedError({
        message: "Senha não confere.",
        action: "Verifique se digitou a senha corretamente e tente novamente.",
      });
    }
  }
}

const authentication = {
  getUser,
};

export default authentication;
