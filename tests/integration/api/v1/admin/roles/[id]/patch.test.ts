import { setTimeout } from "node:timers/promises";

import orchestrator from "@/tests/orchestrator.ts";
import {
  ADMIN_ROLE_ID,
  DEFAULT_ROLE_ID,
  type Feature,
} from "@/configs/features.ts";
import database from "@/infra/database.ts";
import user from "@/models/user.ts";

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
      const { session } = await orchestrator.createUserWithFeatures(
        ["update:role", "read:assessed_value"],
        { level: 10 },
      );
      const role = await orchestrator.createRole(["read:audit"]);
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
        level: 1,
        can_edit_same_level: false,
        created_at: role.created_at.toISOString(),
        updated_at: responseBody.updated_at,
      });
      expect(responseBody.updated_at > role.updated_at.toISOString()).toBe(
        true,
      );

      const updatedUser = await user.findOneById(roleUser.id);
      expect(updatedUser.features).toContain("read:assessed_value");
      expect(updatedUser.features).not.toContain("read:audit");
    });

    test("Com o nome de outro perfil de acesso", async () => {
      const { session } = await orchestrator.createUserWithFeatures(
        ["update:role"],
        { level: 10 },
      );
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
      const { session } = await orchestrator.createUserWithFeatures(
        ["update:role"],
        { level: 10 },
      );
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

    test.each([
      [
        "Alterando um perfil de acesso de nível igual",
        10,
        { name: "Outro nome" },
      ],
      [
        "Alterando um perfil de acesso de nível superior",
        11,
        { name: "Outro nome" },
      ],
      ["Rebaixando um perfil de acesso de nível superior", 11, { level: 1 }],
      ["Subindo um perfil de acesso ao próprio nível", 1, { level: 10 }],
    ])("%s", async (_situation, level, body) => {
      const { session } = await orchestrator.createUserWithFeatures(
        ["update:role"],
        { level: 10 },
      );
      const role = await orchestrator.createRole([], { level });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/roles/${role.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify(body),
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
    });

    test("Alterando o próprio perfil de acesso", async () => {
      const { user: roleManager, session } =
        await orchestrator.createUserWithFeatures(["update:role"], {
          level: 10,
        });
      const { role } = await user.findOneById(roleManager.id);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/roles/${role!.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ can_edit_same_level: true }),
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
    });

    test.each<[string, Feature[], object]>([
      ["Acrescentando uma feature", [], { features: ["read:audit"] }],
      [
        "Subindo o nível de um perfil de acesso com uma feature",
        ["read:audit"],
        { level: 5 },
      ],
      [
        "Liberando a edição do mesmo nível em um perfil de acesso com uma feature",
        ["read:audit"],
        { can_edit_same_level: true },
      ],
    ])("%s que quem altera não possui", async (_situation, features, body) => {
      const { session } = await orchestrator.createUserWithFeatures(
        ["update:role"],
        { level: 10 },
      );
      const role = await orchestrator.createRole(features);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/roles/${role.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify(body),
        },
      );
      expect(response.status).toBe(403);

      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message: "Você não pode dar features que não possui: read:audit.",
        action: "Retire essas features ou peça a alteração a quem as possui.",
        status_code: 403,
      });
    });

    test("Mantendo no perfil de acesso uma feature que quem altera não possui", async () => {
      const { session } = await orchestrator.createUserWithFeatures(
        ["update:role"],
        { level: 10 },
      );
      const role = await orchestrator.createRole(["read:audit"], { level: 5 });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/roles/${role.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ features: ["read:audit"], level: 4 }),
        },
      );
      expect(response.status).toBe(200);
      expect(await response.json()).toMatchObject({
        features: ["read:audit"],
        level: 4,
      });
    });

    test("Alterando um perfil de acesso enquanto o nível dele sobe acima do de quem altera", async () => {
      const { session } = await orchestrator.createUserWithFeatures(
        ["update:role"],
        { level: 10 },
      );
      const role = await orchestrator.createRole([]);
      let update!: Promise<Response>;

      await database.transaction(async (client) => {
        await user.lockPermissionChanges(client);
        update = fetch(`${orchestrator.API_URL}/admin/roles/${role.id}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ level: 2 }),
        });
        // Tempo para a alteração chegar à trava.
        await setTimeout(500);
        await client.query({
          text: `
            UPDATE
              roles
            SET
              level = 11
            WHERE
              id = $1
          ;`,
          values: [role.id],
        });
      });

      expect((await update)!.status).toBe(403);
    });
  });
});
