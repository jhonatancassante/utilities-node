import orchestrator from "@/tests/orchestrator.ts";
import {
  ADMIN_ROLE_ID,
  DEFAULT_ROLE_ID,
  ESSENTIAL_FEATURES,
} from "@/configs/features.ts";
import database from "@/infra/database.ts";
import user from "@/models/user.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("DELETE /api/v1/admin/roles/[id]", () => {
  describe("Usuário anônimo", () => {
    test("Excluindo um perfil de acesso", async () => {
      const role = await orchestrator.createRole(["read:usage"]);
      const response = await fetch(
        `${orchestrator.API_URL}/admin/roles/${role.id}`,
        {
          method: "DELETE",
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: 'Verifique se o seu usuário possui a feature "delete:role".',
        status_code: 403,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Excluindo um perfil de acesso", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);
      const role = await orchestrator.createRole(["read:usage"]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/roles/${role.id}`,
        {
          method: "DELETE",
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: 'Verifique se o seu usuário possui a feature "delete:role".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Excluindo um perfil de acesso, com os usuários sem ele e com as features avulsas", async () => {
      const { session } = await orchestrator.createUserWithFeatures(
        ["delete:role"],
        { level: 10 },
      );
      const role = await orchestrator.createRole(
        ["read:certificate", "read:assessed_value"],
        {
          name: "Temporário",
        },
      );
      const { user: roleUser } = await orchestrator.createUserWithFeatures([
        "read:certificate",
      ]);
      await orchestrator.giveRoleToUser(roleUser, role);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/roles/${role.id}`,
        {
          method: "DELETE",
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        id: role.id,
        name: "Temporário",
        description: role.description,
        features: ["read:certificate", "read:assessed_value"],
        level: 1,
        can_edit_same_level: false,
        created_at: role.created_at.toISOString(),
        updated_at: responseBody.updated_at,
      });
      expect(responseBody.updated_at > role.updated_at.toISOString()).toBe(
        true,
      );

      expect(await user.findOneById(roleUser.id)).toMatchObject({
        role: null,
        features: [...ESSENTIAL_FEATURES, "read:certificate"],
      });
      // O nome volta a ficar livre.
      const sameName = await orchestrator.createRole([], {
        name: "Temporário",
      });
      expect(sameName.id).not.toBe(role.id);
    });

    test("Excluindo um perfil de acesso enquanto ele é dado a uma conta", async () => {
      const { session } = await orchestrator.createUserWithFeatures(
        ["delete:role"],
        { level: 10 },
      );
      const targetUser = await orchestrator.createUser();
      const role = await orchestrator.createRole(["read:usage"]);
      let deletion!: Promise<Response>;

      await database.transaction(async (client) => {
        await user.lockPermissionChanges(client);
        deletion = fetch(`${orchestrator.API_URL}/admin/roles/${role.id}`, {
          method: "DELETE",
          headers: { Cookie: `session_id=${session.token}` },
        });
        // Tempo para a exclusão chegar à trava.
        await new Promise((resolve) => setTimeout(resolve, 500));
        await client.query({
          text: `
            UPDATE
              users
            SET
              role_id = $2
            WHERE
              id = $1
          ;`,
          values: [targetUser.id, role.id],
        });
      });

      expect((await deletion)!.status).toBe(200);
      expect((await user.findOneById(targetUser.id)).role).toBeNull();
    });

    test.each([
      ["Administrador geral", ADMIN_ROLE_ID],
      ["Usuário", DEFAULT_ROLE_ID],
    ])("Excluindo o perfil do sistema %s", async (_name, id) => {
      const { session } = await orchestrator.createUserWithFeatures([
        "delete:role",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/roles/${id}`,
        {
          method: "DELETE",
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(400);

      expect(await response.json()).toEqual({
        name: "ValidationError",
        message:
          "Este perfil de acesso é do sistema e não pode ser alterado nem excluído.",
        action: "Crie outro perfil de acesso com as features desejadas.",
        status_code: 400,
      });
    });

    test.each([
      ["inexistente", "99999999-9999-4999-8999-999999999999"],
      ["inválido", "suporte"],
    ])("Com ID %s", async (_situation, id) => {
      const { session } = await orchestrator.createUserWithFeatures([
        "delete:role",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/roles/${id}`,
        {
          method: "DELETE",
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(404);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "NotFoundError",
        message: "O perfil de acesso com o ID informado não foi encontrado.",
        action: "Atualize a lista e tente novamente.",
        status_code: 404,
      });
    });

    test.each([
      ["igual", 10],
      ["superior", 11],
    ])(
      "Excluindo um perfil de acesso de nível %s",
      async (_situation, level) => {
        const { session } = await orchestrator.createUserWithFeatures(
          ["delete:role"],
          { level: 10 },
        );
        const role = await orchestrator.createRole([], { level });

        const response = await fetch(
          `${orchestrator.API_URL}/admin/roles/${role.id}`,
          {
            method: "DELETE",
            headers: { Cookie: `session_id=${session.token}` },
          },
        );
        expect(response.status).toBe(403);

        expect(await response.json()).toEqual({
          name: "ForbiddenError",
          message:
            "Você só pode criar, alterar ou excluir perfis de acesso de nível menor que o seu.",
          action: "Escolha um perfil de acesso ou um nível menor.",
          status_code: 403,
        });
      },
    );
  });
});
