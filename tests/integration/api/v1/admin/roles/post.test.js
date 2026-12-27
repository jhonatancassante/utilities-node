import { version as uuidVersion } from "uuid";

import orchestrator from "@/tests/orchestrator.js";
import role from "@/models/role.js";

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
      const { session } = await orchestrator.createUserWithFeatures([
        "create:role",
      ]);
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
        }),
      });
      expect(response.status).toBe(201);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        id: responseBody.id,
        name: "Suporte",
        description: "Atende os usuários.",
        features: ["read:usage", "read:user:others"],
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
      const { session } = await orchestrator.createUserWithFeatures([
        "create:role",
      ]);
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
      const { session } = await orchestrator.createUserWithFeatures([
        "create:role",
      ]);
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
      const { session } = await orchestrator.createUserWithFeatures([
        "create:role",
      ]);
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
          "Os campos obrigatórios não foram informados: description, features.",
        action: "Informe nome, descrição e features do perfil de acesso.",
        status_code: 400,
      });
    });
  });
});
