import orchestrator from "@/tests/orchestrator.js";
import {
  ACTIVE_USER_FEATURES,
  DEFAULT_ROLE_ID,
  ESSENTIAL_FEATURES,
} from "@/configs/features.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/v1/admin/users/[username]", () => {
  describe("Usuário anônimo", () => {
    test("Consultando um usuário", async () => {
      const targetUser = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "read:user:others".',
        status_code: 403,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Consultando outro usuário", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);
      const targetUser = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "read:user:others".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Consultando outro usuário sem expor a senha", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:user:others",
      ]);
      const { user: targetUser } = await orchestrator.createUserWithFeatures([
        "read:audit",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        id: targetUser.id,
        username: targetUser.username,
        name: targetUser.name,
        email: targetUser.email,
        features: expect.arrayContaining([
          ...ACTIVE_USER_FEATURES,
          "read:audit",
        ]),
        standalone_features: [...ESSENTIAL_FEATURES, "read:audit"],
        role: {
          id: DEFAULT_ROLE_ID,
          name: "Usuário",
          features: ACTIVE_USER_FEATURES,
          level: 1,
          can_edit_same_level: false,
        },
        privileged_features: ["read:audit"],
        banned_at: null,
        timeout_until: null,
        created_at: targetUser.created_at.toISOString(),
        updated_at: expect.any(String),
      });
    });

    test("Consultando um usuário com perfil de acesso, com a origem de cada feature", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:user:others",
      ]);
      const { user: targetUser } = await orchestrator.createUserWithFeatures([
        "read:usage",
      ]);
      const role = await orchestrator.createRole(["read:usage", "read:audit"]);
      await orchestrator.giveRoleToUser(targetUser, role);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
        { headers: { Cookie: `session_id=${session.token}` } },
      );
      expect(response.status).toBe(200);

      expect(await response.json()).toMatchObject({
        features: [...ESSENTIAL_FEATURES, "read:usage", "read:audit"],
        standalone_features: [...ESSENTIAL_FEATURES, "read:usage"],
        role: {
          id: role.id,
          name: role.name,
          features: ["read:usage", "read:audit"],
          level: 1,
          can_edit_same_level: false,
        },
        privileged_features: expect.arrayContaining([
          "read:usage",
          "read:audit",
        ]),
      });
    });

    test("Com nome de usuário inexistente", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:user:others",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/UsuarioInexistente`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(404);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "NotFoundError",
        message: "O nome de usuário informado não foi encontrado no sistema.",
        action:
          "Verifique se digitou o nome de usuário corretamente e tente novamente.",
        status_code: 404,
      });
    });
  });
});
