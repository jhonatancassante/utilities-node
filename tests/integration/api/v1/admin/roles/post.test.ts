import { version as uuidVersion } from "uuid";

import { ADMIN_ROLE_ID } from "@/configs/features.ts";
import orchestrator from "@/tests/orchestrator.ts";
import role from "@/models/role.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("POST /api/v1/admin/roles", () => {
  describe("Usuário anônimo", () => {
    test("Criando um perfil de acesso", async () => {
      const response = await fetch(`${orchestrator.API_URL}/admin/roles`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Suporte",
          description: "Atende os usuários.",
          features: ["read:usage"],
        }),
      });
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: 'Verifique se o seu usuário possui a feature "create:role".',
        status_code: 403,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Criando um perfil de acesso", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);

      const response = await fetch(`${orchestrator.API_URL}/admin/roles`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({
          name: "Suporte",
          description: "Atende os usuários.",
          features: ["read:usage"],
        }),
      });
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: 'Verifique se o seu usuário possui a feature "create:role".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Criando um perfil de acesso", async () => {
      const { session } = await orchestrator.createUserWithFeatures(
        ["create:role", "read:usage", "read:user:others"],
        { level: 10 },
      );
      const response = await fetch(`${orchestrator.API_URL}/admin/roles`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({
          name: " Suporte ",
          description: "Atende os usuários.",
          features: ["read:usage", "read:user:others", "read:usage"],
          level: 9,
        }),
      });
      expect(response.status).toBe(201);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        id: responseBody.id,
        name: "Suporte",
        description: "Atende os usuários.",
        features: ["read:usage", "read:user:others"],
        level: 9,
        can_edit_same_level: false,
        created_at: responseBody.created_at,
        updated_at: responseBody.updated_at,
      });

      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(Date.parse(responseBody.created_at)).not.toBeNaN();
      expect(Date.parse(responseBody.updated_at)).not.toBeNaN();

      const roleInDatabase = (await role.findAll()).find(
        (item) => item.id === responseBody.id,
      );
      expect(roleInDatabase).toMatchObject({
        name: "Suporte",
        description: "Atende os usuários.",
        features: ["read:usage", "read:user:others"],
      });
    });

    test("Com um nome já usado, sem diferenciar maiúsculas", async () => {
      const { session } = await orchestrator.createUserWithFeatures(
        ["create:role", "read:usage", "read:user:others"],
        { level: 10 },
      );
      await orchestrator.createRole([], { name: "Financeiro" });

      const response = await fetch(`${orchestrator.API_URL}/admin/roles`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({
          name: "FINANCEIRO",
          description: "Outro perfil de acesso.",
          features: [],
          level: 1,
        }),
      });
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "Já existe um perfil de acesso com este nome.",
        action: "Escolha outro nome para o perfil de acesso.",
        status_code: 400,
      });
    });

    test("Com uma feature inexistente", async () => {
      const { session } = await orchestrator.createUserWithFeatures(
        ["create:role", "read:usage", "read:user:others"],
        { level: 10 },
      );
      const response = await fetch(`${orchestrator.API_URL}/admin/roles`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({
          name: "Curioso",
          description: "Perfil de acesso com feature errada.",
          features: ["read:usage", "feature:inexistente"],
          level: 1,
        }),
      });
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message:
          "As features a seguir não existem ou não podem ser dadas pela administração: feature:inexistente.",
        action: "Selecione apenas features da lista.",
        status_code: 400,
      });
    });

    test("Sem os campos obrigatórios", async () => {
      const { session } = await orchestrator.createUserWithFeatures(
        ["create:role", "read:usage", "read:user:others"],
        { level: 10 },
      );
      const response = await fetch(`${orchestrator.API_URL}/admin/roles`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({ name: "Incompleto" }),
      });
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message:
          "Os campos obrigatórios não foram informados: description, features, level.",
        action:
          "Informe nome, descrição, features e nível do perfil de acesso.",
        status_code: 400,
      });
    });

    test.each([
      ["igual ao próprio", 10],
      ["superior ao próprio", 11],
    ])("Com nível %s", async (_situation, level) => {
      const { session } = await orchestrator.createUserWithFeatures(
        ["create:role"],
        { level: 10 },
      );

      const response = await fetch(`${orchestrator.API_URL}/admin/roles`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({
          name: "Novo perfil de acesso",
          description: "Perfil de acesso recusado.",
          features: [],
          level,
        }),
      });
      expect(response.status).toBe(403);

      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message:
          "Você só pode criar, alterar ou excluir perfis de acesso de nível menor que o seu.",
        action: "Escolha um perfil de acesso ou um nível menor.",
        status_code: 403,
      });
    });

    test("Com uma feature que quem cria não possui", async () => {
      const { session } = await orchestrator.createUserWithFeatures(
        ["create:role"],
        { level: 10 },
      );

      const response = await fetch(`${orchestrator.API_URL}/admin/roles`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({
          name: "Novo perfil de acesso",
          description: "Perfil de acesso recusado.",
          features: ["read:audit"],
          level: 1,
        }),
      });
      expect(response.status).toBe(403);

      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message: "Você não pode dar features que não possui: read:audit.",
        action: "Retire essas features ou peça a alteração a quem as possui.",
        status_code: 403,
      });
    });

    test.each([
      ["zero", 0],
      ["do Administrador geral", 100],
    ])("Com o nível %s", async (_situation, level) => {
      const { user: administrator, session } =
        await orchestrator.createUserWithFeatures([]);
      await orchestrator.giveRoleToUser(administrator, { id: ADMIN_ROLE_ID });

      const response = await fetch(`${orchestrator.API_URL}/admin/roles`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({
          name: "Novo perfil de acesso",
          description: "Perfil de acesso recusado.",
          features: [],
          level,
        }),
      });
      expect(response.status).toBe(400);

      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "O campo level deve ser um número inteiro entre 1 e 99.",
        action: "Revise o número informado.",
        status_code: 400,
      });
    });

    // A API já recusa o 100. A restrição do banco protege de uma migration errada.
    test("Com o nível 100 gravado direto no banco", async () => {
      await expect(
        orchestrator.createRole([], { level: 100 }),
      ).rejects.toMatchObject({
        cause: { constraint: "roles_level_check" },
      });
    });
  });
});
