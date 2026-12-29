import { ADMIN_ROLE_ID } from "@/configs/features.ts";
import { version as uuidVersion } from "uuid";

import activation from "@/models/activation.ts";
import database from "@/infra/database.ts";
import orchestrator from "@/tests/orchestrator.ts";
import user from "@/models/user.ts";
import password from "@/models/password.ts";
import session from "@/models/session.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("POST /api/v1/users", () => {
  const validPassword = "Senha-De-" + "Teste-" + "Segura-" + "123!!";

  describe("Usuário anônimo", () => {
    test("Com dados únicos e válidos", async () => {
      const response = await fetch(`${orchestrator.API_URL}/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: "Nome de Teste",
          username: "unicoevalido",
          email: "unico_e-valido@jhonatancassante.com.br",
          password: validPassword,
        }),
      });
      expect(response.status).toBe(201);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        id: responseBody.id,
        username: "unicoevalido",
        name: "Nome de Teste",
        created_at: responseBody.created_at,
        updated_at: responseBody.updated_at,
      });

      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(Date.parse(responseBody.created_at)).not.toBeNaN();
      expect(Date.parse(responseBody.updated_at)).not.toBeNaN();

      const userInDatabase = await user.findOneByUsername("unicoevalido");
      expect(userInDatabase.name).toBe("Nome de Teste");
      expect(userInDatabase.email).toBe(
        "unico_e-valido@jhonatancassante.com.br",
      );
      const correctPasswordMatch = await password.compare(
        validPassword,
        userInDatabase.password,
      );

      expect(correctPasswordMatch).toBe(true);

      const incorrectPassword = validPassword.replace("123", "124");
      const incorrectPasswordMatch = await password.compare(
        incorrectPassword,
        userInDatabase.password,
      );

      expect(incorrectPasswordMatch).toBe(false);
    });

    test("Com o `Content-Type` em maiúsculas", async () => {
      const response = await fetch(`${orchestrator.API_URL}/users`, {
        method: "POST",
        headers: { "Content-Type": "APPLICATION/JSON; charset=UTF-8" },
        body: JSON.stringify({
          username: "tipoemmaiusculas",
          email: "tipo-em-maiusculas@example.com",
          password: validPassword,
        }),
      });
      expect(response.status).toBe(201);

      const responseBody = await response.json();

      expect(responseBody.username).toBe("tipoemmaiusculas");
    });

    test.each([
      [
        "que não é um JSON válido",
        "{errado",
        {
          name: "ValidationError",
          message: "O corpo da requisição não é um JSON válido.",
          action: "Corrija o JSON enviado e tente novamente.",
          status_code: 400,
        },
      ],
      [
        "acima de 3 MB",
        JSON.stringify("a".repeat(3 * 1024 * 1024)),
        {
          name: "PayloadTooLargeError",
          message: "O conteúdo enviado é grande demais.",
          action: "Envie no máximo 3 MB por requisição.",
          status_code: 413,
        },
      ],
    ])("Com um corpo %s", async (_description, body, expectedError) => {
      const response = await fetch(`${orchestrator.API_URL}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      });
      expect(response.status).toBe(expectedError.status_code);

      expect(await response.json()).toEqual(expectedError);
    });

    test("Com `features` no corpo, que são ignoradas", async () => {
      const response = await fetch(`${orchestrator.API_URL}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: "semfeatures",
          email: "semfeatures@example.com",
          password: validPassword,
          features: ["create:session", "update:user:others"],
        }),
      });
      expect(response.status).toBe(201);

      const userInDatabase = await user.findOneByUsername("semfeatures");
      expect(userInDatabase.features).toEqual(["read:activation_token"]);
    });

    test("Com foto de perfil em formato não permitido", async () => {
      const response = await fetch(`${orchestrator.API_URL}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: "fotoformato",
          email: "fotoformato@example.com",
          password: validPassword,
          profile_photo:
            "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=",
        }),
      });

      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "O formato da imagem não é permitido.",
        action: "Envie uma imagem JPEG, PNG ou WebP.",
        status_code: 400,
      });
    });

    test("Com nome de usuário duplicado", async () => {
      const response1 = await fetch(`${orchestrator.API_URL}/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: "usernameduplicado",
          email: "usernameduplicado1@jhonatancassante.com.br",
          password: validPassword,
        }),
      });
      expect(response1.status).toBe(201);

      const response2 = await fetch(`${orchestrator.API_URL}/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: "UsernameDuplicado",
          email: "usernameduplicado2@jhonatancassante.com.br",
          password: validPassword,
        }),
      });
      expect(response2.status).toBe(400);

      const response2Body = await response2.json();

      expect(response2Body).toEqual({
        name: "ValidationError",
        message: "O nome de usuário informado já está sendo utilizado.",
        action: "Utilize outro nome de usuário para realizar esta operação.",
        status_code: 400,
      });
    });

    test("Com email inválido", async () => {
      const response = await fetch(`${orchestrator.API_URL}/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: "emailInvalido",
          email: "emailInvalido",
          password: validPassword,
        }),
      });
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "O e-mail informado não possui um formato válido.",
        action:
          "Verifique se digitou o e-mail corretamente (ex: nome@dominio.com).",
        status_code: 400,
      });
    });

    test("Com dados de um cadastro cujo link de ativação venceu", async () => {
      const abandoned = await orchestrator.createUser({
        username: "abandonado",
        email: "abandonado@example.com",
      });
      const token = await activation.create(abandoned.id);
      const signUp = () =>
        fetch(`${orchestrator.API_URL}/users`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: "abandonado",
            email: "ABANDONADO@example.com",
            password: validPassword,
          }),
        });

      // Enquanto o link vale, o cadastro continua reservado.
      const reserved = await signUp();
      expect(reserved.status).toBe(400);
      expect(await reserved.json()).toEqual({
        name: "ValidationError",
        message: "O nome de usuário informado já está sendo utilizado.",
        action: "Utilize outro nome de usuário para realizar esta operação.",
        status_code: 400,
      });

      await activation.expireToken(token.id);
      const response = await signUp();
      expect(response.status).toBe(201);
      expect((await response.json()).id).not.toBe(abandoned.id);

      // Conta ativada nunca é substituída, mesmo com um token antigo vencido.
      const active = await user.findOneByUsername("abandonado");
      await orchestrator.activateUser(active);
      await database.query(
        `
          UPDATE
            user_activation_tokens
          SET
            expires_at = NOW()
        ;`,
      );
      expect((await signUp()).status).toBe(400);
    });

    test("Com os dados de um cadastro vencido que já recebeu um perfil de acesso", async () => {
      const administrator = await orchestrator.createUser();
      await orchestrator.giveRoleToUser(administrator, { id: ADMIN_ROLE_ID });
      const token = await activation.create(administrator.id);
      await activation.expireToken(token.id);

      const response = await fetch(`${orchestrator.API_URL}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: administrator.username,
          email: administrator.email,
          password: validPassword,
        }),
      });
      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "O nome de usuário informado já está sendo utilizado.",
        action: "Utilize outro nome de usuário para realizar esta operação.",
        status_code: 400,
      });
      expect((await user.findOneById(administrator.id)).role!.id).toBe(
        ADMIN_ROLE_ID,
      );
    });

    test("Com email duplicado", async () => {
      const response1 = await fetch(`${orchestrator.API_URL}/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: "emailduplicado1",
          email: "emailduplicado@jhonatancassante.com.br",
          password: validPassword,
        }),
      });
      expect(response1.status).toBe(201);

      const response2 = await fetch(`${orchestrator.API_URL}/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: "emailduplicado2",
          email: "EmailDuplicado@jhonatancassante.com.br",
          password: validPassword,
        }),
      });
      expect(response2.status).toBe(400);

      const response2Body = await response2.json();

      expect(response2Body).toEqual({
        name: "ValidationError",
        message: "O e-mail informado já está sendo utilizado.",
        action: "Utilize outro e-mail para realizar esta operação.",
        status_code: 400,
      });
    });

    test.each([
      [
        "nome de usuário com caracteres inválidos",
        {
          username: "usuario!",
          email: "usuario-invalido@exemplo.com",
          password: validPassword,
        },
        "O nome de usuário contém caracteres não permitidos.",
        "Utilize somente letras sem acento, números, hífen (-) e sublinhado (_).",
      ],
      [
        "email com mais de 254 caracteres",
        {
          username: "usuario123",
          email: "a".repeat(245) + "@example.com",
          password: validPassword,
        },
        "O e-mail deve ter no máximo 254 caracteres.",
        "Utilize um endereço de e-mail mais curto.",
      ],
      [
        "senha com menos de 16 caracteres",
        {
          username: "usuario123",
          email: "usuario-valido@exemplo.com",
          password: "Aa" + "Bb12" + "!!" + "xyZ" + "wvut",
        },
        "A senha deve ter pelo menos 16 caracteres.",
        "Utilize uma senha com pelo menos 16 caracteres.",
      ],
      [
        "senha sem letras minúsculas",
        {
          username: "usuario123",
          email: "usuario-valido@exemplo.com",
          password: "123456789" + "0123456789",
        },
        "A senha deve conter pelo menos 1 letra minúscula.",
        "Adicione pelo menos 1 letra de a a z em minúsculo.",
      ],
      [
        "senha com mais de 64 caracteres",
        {
          username: "usuario123",
          email: "usuario-valido@exemplo.com",
          password: "S".repeat(65),
        },
        "A senha deve ter no máximo 64 caracteres.",
        "Reduza a senha para até 64 caracteres.",
      ],
    ])("Com %s", async (_description, userInput, message, action) => {
      const response = await fetch(`${orchestrator.API_URL}/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userInput),
      });

      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({
        name: "ValidationError",
        message,
        action,
        status_code: 400,
      });
    });

    test("Com um cookie `session_id` expirado", async () => {
      const oldUser = await orchestrator.createUser();
      await orchestrator.activateUser(oldUser);
      const oldSession = await orchestrator.createSession(oldUser);
      await session.expireById(oldSession.id);

      const response = await fetch(`${orchestrator.API_URL}/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${oldSession.token}`,
        },
        body: JSON.stringify({
          username: "cadastroComCookieExpirado",
          email: "cadastro.cookie.expirado@example.com",
          password: validPassword,
        }),
      });
      expect(response.status).toBe(201);

      const sessionCookie = orchestrator.getSessionCookieObject(response);
      expect(sessionCookie).toEqual({
        name: "session_id",
        value: "invalid",
        maxAge: -1,
        httpOnly: true,
        path: "/",
        sameSite: "lax",
      });
    });

    test("Com um cookie `session_id` inexistente", async () => {
      const response = await fetch(`${orchestrator.API_URL}/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${"0".repeat(96)}`,
        },
        body: JSON.stringify({
          username: "cadastroComCookieInexistente",
          email: "cadastro.cookie.inexistente@example.com",
          password: validPassword,
        }),
      });

      expect(response.status).toBe(201);
    });
  });

  describe("Usuário padrão", () => {
    test("Com dados únicos e válidos", async () => {
      const user1 = await orchestrator.createUser();
      await orchestrator.activateUser(user1);
      const user1SessionObject = await orchestrator.createSession(user1);

      const user2Response = await fetch(`${orchestrator.API_URL}/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${user1SessionObject.token}`,
        },
        body: JSON.stringify({
          username: "unicoevalido",
          email: "unicoevalido@jhonatancassante.com.br",
          password: validPassword,
        }),
      });
      expect(user2Response.status).toBe(403);

      const responseBody = await user2Response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: 'Verifique se o seu usuário possui a feature "create:user".',
        status_code: 403,
      });
    });
  });
});
