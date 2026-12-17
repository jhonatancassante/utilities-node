import orchestrator from "tests/orchestrator.js";
import database from "@/infra/database.js";
import user from "@/models/user.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/v1/admin/users", () => {
  describe("Usuário anônimo", () => {
    test("Pesquisando usuários", async () => {
      const response = await fetch(
        `${orchestrator.API_URL}/admin/users?search=usuario`,
      );

      expect(response.status).toBe(403);
      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "read:user:others".',
        status_code: 403,
      });
    });

    test("Listando todos os usuários", async () => {
      const response = await fetch(`${orchestrator.API_URL}/admin/users`);

      expect(response.status).toBe(403);
      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "read:user:others".',
        status_code: 403,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Pesquisando usuários", async () => {
      const createdUser = await orchestrator.createUser();
      await orchestrator.activateUser(createdUser);
      const sessionObject = await orchestrator.createSession(createdUser);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users?search=usuario`,
        {
          headers: { Cookie: `session_id=${sessionObject.token}` },
        },
      );

      expect(response.status).toBe(403);
    });
  });

  describe("Usuário privilegiado", () => {
    test("Pesquisando pelo nome de usuário", async () => {
      const privilegedUser = await orchestrator.createUser();
      await orchestrator.activateUser(privilegedUser);
      await orchestrator.addFeaturesToUser(privilegedUser, [
        "update:user:others",
        "read:user:others",
      ]);
      const sessionObject = await orchestrator.createSession(privilegedUser);
      const targetUser = await orchestrator.createUser({
        username: "adminSearchUsername",
        email: "admin-search@example.com",
      });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users?search=adminSearchUser`,
        {
          headers: { Cookie: `session_id=${sessionObject.token}` },
        },
      );

      expect(response.status).toBe(200);
      const responseBody = await response.json();

      expect(responseBody).toHaveLength(1);
      expect(responseBody[0]).toMatchObject({
        id: targetUser.id,
        username: targetUser.username,
        email: targetUser.email,
        features: targetUser.features,
      });
      expect(Date.parse(responseBody[0].created_at)).not.toBeNaN();
      expect(Date.parse(responseBody[0].updated_at)).not.toBeNaN();
      expect(responseBody[0]).not.toHaveProperty("password");
    });

    test("Pesquisando pelo e-mail", async () => {
      const privilegedUser = await orchestrator.createUser();
      await orchestrator.activateUser(privilegedUser);
      await orchestrator.addFeaturesToUser(privilegedUser, [
        "update:user:others",
        "read:user:others",
      ]);
      const sessionObject = await orchestrator.createSession(privilegedUser);
      const targetUser = await orchestrator.createUser({
        username: "adminSearchEmail",
        email: "find-this-email@example.com",
      });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users?search=FIND-THIS-EMAIL`,
        {
          headers: { Cookie: `session_id=${sessionObject.token}` },
        },
      );

      expect(response.status).toBe(200);
      const responseBody = await response.json();

      expect(responseBody).toHaveLength(1);
      expect(responseBody[0].id).toBe(targetUser.id);
      expect(responseBody[0].email).toBe(targetUser.email);
    });

    test("Pesquisa usuários pelo nome", async () => {
      const privilegedUser = await orchestrator.createUser();
      await orchestrator.addFeaturesToUser(privilegedUser, [
        "update:user:others",
        "read:user:others",
      ]);
      const sessionObject = await orchestrator.createSession(privilegedUser);
      const createdUser = await orchestrator.createUser({
        username: "adminSearchName",
      });
      const targetUser = await user.update(createdUser.username, {
        name: "Zefirina Quaresmeira",
      });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users?search=quaresmeira`,
        {
          headers: { Cookie: `session_id=${sessionObject.token}` },
        },
      );

      expect(response.status).toBe(200);
      const responseBody = await response.json();

      expect(responseBody).toHaveLength(1);
      expect(responseBody[0].id).toBe(targetUser.id);
    });

    test("Inclui a própria conta nos resultados", async () => {
      const privilegedUser = await orchestrator.createUser({
        username: "privilegedSearchSelf",
      });
      await orchestrator.activateUser(privilegedUser);
      await orchestrator.addFeaturesToUser(privilegedUser, [
        "update:user:others",
        "read:user:others",
      ]);
      const sessionObject = await orchestrator.createSession(privilegedUser);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users?search=privilegedSearchSelf`,
        {
          headers: { Cookie: `session_id=${sessionObject.token}` },
        },
      );

      expect(response.status).toBe(200);
      const responseBody = await response.json();
      expect(responseBody).toHaveLength(1);
      expect(responseBody[0].id).toBe(privilegedUser.id);
    });

    test("Listando todos os usuários, sem pesquisa", async () => {
      const privilegedUser = await orchestrator.createUser({
        username: "listAllPrivileged",
      });
      await orchestrator.activateUser(privilegedUser);
      await orchestrator.addFeaturesToUser(privilegedUser, [
        "update:user:others",
        "read:user:others",
      ]);
      const sessionObject = await orchestrator.createSession(privilegedUser);
      for (let index = 1; index <= 11; index++) {
        await orchestrator.createUser({ username: `listAllUser${index}` });
      }
      const expectedTotal = (
        await database.query("SELECT COUNT(*)::int AS total FROM users;")
      ).rows[0].total;

      const response = await fetch(`${orchestrator.API_URL}/admin/users`, {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });

      expect(response.status).toBe(200);
      const responseBody = await response.json();

      expect(expectedTotal).toBeGreaterThan(10);
      expect(responseBody).toHaveLength(expectedTotal);
      expect(responseBody.map((listedUser) => listedUser.username)).toEqual(
        [...responseBody.map((listedUser) => listedUser.username)].sort(
          (a, b) => (a < b ? -1 : a > b ? 1 : 0),
        ),
      );
      expect(responseBody.some((item) => "password" in item)).toBe(false);
    });

    test("Com termo de pesquisa menor que dois caracteres", async () => {
      const privilegedUser = await orchestrator.createUser();
      await orchestrator.activateUser(privilegedUser);
      await orchestrator.addFeaturesToUser(privilegedUser, [
        "update:user:others",
        "read:user:others",
      ]);
      const sessionObject = await orchestrator.createSession(privilegedUser);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users?search=a`,
        {
          headers: { Cookie: `session_id=${sessionObject.token}` },
        },
      );

      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "Informe ao menos dois caracteres para pesquisar um usuário.",
        action: "Pesquise pelo nome, nome de usuário ou e-mail.",
        status_code: 400,
      });
    });
  });
});
