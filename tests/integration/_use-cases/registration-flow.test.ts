import webserver from "@/infra/webserver.ts";
import activation from "@/models/activation.ts";
import user from "@/models/user.ts";
import orchestrator from "@/tests/orchestrator.ts";
import { ACTIVE_USER_FEATURES } from "@/configs/features.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
  await orchestrator.deleteAllEmail();
});

describe("POST /api/v1/users", () => {
  describe("Usuário anônimo", () => {
    const password = "Registration-" + "Flow-" + "123!!";
    let createUserResponseBody: { id: string; username: string };
    let activationTokenId: string | null;
    let loginCodeId: string;
    let sessionToken: string;

    test("Cria um usuário", async () => {
      const createUserResponse = await fetch(`${orchestrator.API_URL}/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: "registrationFlow",
          email: "registrationFlow@jhonatancassante.com.br",
          password,
        }),
      });
      expect(createUserResponse.status).toBe(201);

      const responseBody = await createUserResponse.json();
      createUserResponseBody = responseBody;

      expect(responseBody).toEqual({
        id: responseBody.id,
        username: "registrationFlow",
        name: "registrationFlow",
        created_at: responseBody.created_at,
        updated_at: responseBody.updated_at,
      });
    });

    test("Recebe um email de ativação", async () => {
      const lastEmail = await orchestrator.getLastEmail();

      expect(lastEmail.sender).toBe("<contato@jhonatancassante.com.br>");
      expect(lastEmail.recipients[0]).toBe(
        "<registrationFlow@jhonatancassante.com.br>",
      );
      expect(lastEmail.subject).toBe(
        "Ative seu cadastro no site jhonatancassante.com.br",
      );
      expect(lastEmail.text).toContain("registrationFlow");

      activationTokenId = orchestrator.extractUUID(lastEmail.text);
      expect(lastEmail.text).toContain(
        `${webserver.origin}/signup/activate/${activationTokenId}`,
      );

      const activationTokenObject =
        await activation.findOneValidById(activationTokenId);
      expect(activationTokenObject.user_id).toBe(createUserResponseBody.id);
      expect(activationTokenObject.used_at).toBe(null);
    });

    test("Ativa a conta", async () => {
      const activationResponse = await fetch(
        `${orchestrator.API_URL}/activations/${activationTokenId}`,
        {
          method: "PATCH",
        },
      );
      expect(activationResponse.status).toBe(200);

      const activationResponseBody = await activationResponse.json();

      expect(Date.parse(activationResponseBody.used_at)).not.toBeNaN();

      const activatedUser = await user.findOneByUsername(
        createUserResponseBody.username,
      );
      expect(activatedUser.features).toEqual(ACTIVE_USER_FEATURES);
    });

    test("Informa a senha e recebe o código por email", async () => {
      const response = await fetch(`${orchestrator.API_URL}/sessions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: "registrationFlow@jhonatancassante.com.br",
          password,
        }),
      });
      expect(response.status).toBe(202);

      loginCodeId = (await response.json()).login_code_id;
    });

    test("Confirma o código e entra", async () => {
      const lastEmail = await orchestrator.getLastEmail();
      expect(lastEmail.subject).toBe(
        "Seu código de acesso ao site jhonatancassante.com.br",
      );

      const createSessionResponse = await fetch(
        `${orchestrator.API_URL}/login-codes/${loginCodeId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            code: orchestrator.extractLoginCode(lastEmail.text),
          }),
        },
      );
      expect(createSessionResponse.status).toBe(201);

      const createSessionResponseBody = await createSessionResponse.json();
      expect(createSessionResponseBody.user_id).toBe(createUserResponseBody.id);
      expect(createSessionResponseBody).not.toHaveProperty("token");

      // O token só existe no cookie HttpOnly, nunca no corpo da resposta.
      sessionToken = orchestrator.getSessionCookieObject(
        createSessionResponse,
      )!.value!;
    });

    test("Recebe dados do usuário", async () => {
      const userResponse = await fetch(`${orchestrator.API_URL}/user`, {
        headers: {
          Cookie: `session_id=${sessionToken}`,
        },
      });
      expect(userResponse.status).toBe(200);

      const userResponseBody = await userResponse.json();
      expect(userResponseBody.id).toBe(createUserResponseBody.id);
    });
  });
});
