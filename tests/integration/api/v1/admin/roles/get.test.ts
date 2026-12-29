import orchestrator from "@/tests/orchestrator.js";
import { ACTIVE_USER_FEATURES, DEFAULT_ROLE_ID } from "@/configs/features.js";
import database from "@/infra/database.js";
import feature from "@/models/feature.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/v1/admin/roles", () => {
  describe("Usuário anônimo", () => {
    test("Consultando os perfis de acesso", async () => {
      const response = await fetch(`${orchestrator.API_URL}/admin/roles`, {
        method: "GET",
      });
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui uma das features: "create:role", "update:role", "delete:role", "update:user:role".',
        status_code: 403,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Consultando os perfis de acesso", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);

      const response = await fetch(`${orchestrator.API_URL}/admin/roles`, {
        method: "GET",
        headers: { Cookie: `session_id=${session.token}` },
      });
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui uma das features: "create:role", "update:role", "delete:role", "update:user:role".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Consultando os perfis de acesso em ordem alfabética, com a quantidade de usuários", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:user:role",
      ]);
      const support = await orchestrator.createRole(["read:usage"], {
        name: "suporte",
      });
      const auditor = await orchestrator.createRole([], { name: "Auditor" });
      const { user: supportUser } = await orchestrator.createUserWithFeatures(
        [],
      );
      await orchestrator.giveRoleToUser(supportUser, support);

      const response = await fetch(`${orchestrator.API_URL}/admin/roles`, {
        method: "GET",
        headers: { Cookie: `session_id=${session.token}` },
      });
      expect(response.status).toBe(200);

      // O primeiro e o último são criados por migration.
      const createdRoles = await response.json();
      const generalAdmin = createdRoles.shift();
      const defaultRole = createdRoles.pop();
      expect(generalAdmin).toMatchObject({
        name: "Administrador geral",
        level: 100,
      });
      expect(generalAdmin.features.sort()).toEqual(
        (await feature.findAllVisible()).map((item) => item.name).sort(),
      );
      // Uma privilegiada oculta ficaria fora do Administrador geral.
      const privileged = await database.query(
        `
          SELECT
            name
          FROM
            features
          WHERE
            is_privileged
            AND deleted_at IS NULL
        ;`,
      );
      expect(generalAdmin.features).toEqual(
        expect.arrayContaining(privileged.rows.map((item) => item.name)),
      );
      expect(defaultRole).toMatchObject({
        id: DEFAULT_ROLE_ID,
        name: "Usuário",
        features: ACTIVE_USER_FEATURES,
        level: 1,
      });
      expect(createdRoles).toEqual([
        {
          id: auditor.id,
          name: "Auditor",
          description: auditor.description,
          features: [],
          level: 1,
          can_edit_same_level: false,
          users_count: 0,
          created_at: auditor.created_at.toISOString(),
          updated_at: auditor.updated_at.toISOString(),
        },
        {
          id: support.id,
          name: "suporte",
          description: support.description,
          features: ["read:usage"],
          level: 1,
          can_edit_same_level: false,
          users_count: 1,
          created_at: support.created_at.toISOString(),
          updated_at: support.updated_at.toISOString(),
        },
      ]);
    });
  });
});
