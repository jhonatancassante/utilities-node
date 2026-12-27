import orchestrator from "@/tests/orchestrator.js";
import { ADMIN_ROLE_ID, DEFAULT_ROLE_ID } from "@/configs/features.js";
import user from "@/models/user.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("PATCH /api/v1/admin/roles/[id]", () => {
  describe("Usuário anônimo", () => {
    test("Alterando um perfil de acesso", async () => {
      const role = await orchestrator.createRole(["read:usage"]);
      const response = await fetch(
        `${orchestrator.API_URL}/admin/roles/${role.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: "Outro nome" }),
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: 'Verifique se o seu usuário possui a feature "update:role".',
        status_code: 403,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Alterando um perfil de acesso", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);
      const role = await orchestrator.createRole(["read:usage"]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/roles/${role.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ name: "Outro nome" }),
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: 'Verifique se o seu usuário possui a feature "update:role".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Trocando as features de um perfil de acesso, com efeito em quem já o possui", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:role",
      ]);
      const role = await orchestrator.createRole(["read:certificate"]);
      const { user: roleUser } = await orchestrator.createUserWithFeatures([]);
      await orchestrator.giveRoleToUser(roleUser, role);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/roles/${role.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ features: ["read:assessed_value"] }),
        },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        id: role.id,
        name: role.name,
        description: role.description,
        features: ["read:assessed_value"],
        created_at: role.created_at.toISOString(),
        updated_at: responseBody.updated_at,
      });
      expect(responseBody.updated_at > role.updated_at.toISOString()).toBe(
        true,
      );

      const updatedUser = await user.findOneById(roleUser.id);
      expect(updatedUser.features).toContain("read:assessed_value");
      expect(updatedUser.features).not.toContain("read:certificate");
    });

    test("Com o nome de outro perfil de acesso", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:role",
      ]);
      const role = await orchestrator.createRole(["read:usage"]);
      await orchestrator.createRole([], { name: "Editor" });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/roles/${role.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ name: "editor" }),
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "Já existe um perfil de acesso com este nome.",
        action: "Escolha outro nome para o perfil de acesso.",
        status_code: 400,
      });
    });

    test("Sem nenhum campo", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:role",
      ]);
      const role = await orchestrator.createRole(["read:usage"]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/roles/${role.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({}),
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "Nenhum dado foi informado para atualização.",
        action: "Informe ao menos um campo que deseja alterar.",
        status_code: 400,
      });
    });

    test("Retirando do próprio perfil de acesso uma feature que o usuário não pode remover de si", async () => {
      const { user: roleManager, session } =
        await orchestrator.createUserWithFeatures(["update:role"]);
      const role = await orchestrator.createRole(["update:user"]);
      await user.setFeatures(roleManager.id, [
        "create:session",
        "read:session",
        "update:role",
      ]);
      await orchestrator.giveRoleToUser(roleManager, role);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/roles/${role.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ features: [] }),
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message:
          "As seguintes features não podem ser removidas deste usuário: update:user.",
        action:
          "Uma feature não removível pode ser atribuída, mas não pode ser retirada pelo próprio usuário.",
        status_code: 400,
      });
    });

    test.each([
      ["Administrador geral", ADMIN_ROLE_ID],
      ["Usuário", DEFAULT_ROLE_ID],
    ])("Alterando o perfil do sistema %s", async (_name, id) => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:role",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/roles/${id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ features: ["read:usage"] }),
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
        "update:role",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/roles/${id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ name: "Outro nome" }),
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
  });
});
