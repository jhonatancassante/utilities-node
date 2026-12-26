import orchestrator from "tests/orchestrator.js";
import feature from "@/models/feature.js";
import user from "@/models/user.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

async function createTestFeature(name) {
  return feature.create({
    name,
    label: "Consultar relatórios",
    group_name: "Relatórios",
    description: "Permite consultar relatórios.",
  });
}

describe("PATCH /api/v1/admin/features/[id]", () => {
  describe("Usuário anônimo", () => {
    test("Alterando uma feature", async () => {
      const createdFeature = await createTestFeature("read:reports1");

      const response = await fetch(
        `${orchestrator.API_URL}/admin/features/${createdFeature.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ label: "Ler relatórios" }),
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: 'Verifique se o seu usuário possui a feature "update:feature".',
        status_code: 403,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Alterando uma feature", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);
      const createdFeature = await createTestFeature("read:reports2");

      const response = await fetch(
        `${orchestrator.API_URL}/admin/features/${createdFeature.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ label: "Ler relatórios" }),
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: 'Verifique se o seu usuário possui a feature "update:feature".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Alterando os dados de uma feature", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:feature",
      ]);
      const createdFeature = await createTestFeature("read:reports3");

      const response = await fetch(
        `${orchestrator.API_URL}/admin/features/${createdFeature.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({
            label: "Ler relatórios",
            is_privileged: true,
          }),
        },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        id: createdFeature.id,
        name: "read:reports3",
        label: "Ler relatórios",
        group_name: "Relatórios",
        description: "Permite consultar relatórios.",
        is_self_removable: true,
        is_privileged: true,
        is_protected: false,
        created_at: createdFeature.created_at.toISOString(),
        updated_at: expect.any(String),
      });
    });

    test("Renomeando uma feature já atribuída a usuários", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:feature",
      ]);
      const createdFeature = await createTestFeature("read:reports4");
      const { user: targetUser } = await orchestrator.createUserWithFeatures([
        "read:reports4",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/features/${createdFeature.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ name: "read:documents" }),
        },
      );
      expect(response.status).toBe(200);
      expect((await response.json()).name).toBe("read:documents");

      const updatedUser = await user.findOneById(targetUser.id);
      expect(updatedUser.features).toContain("read:documents");
      expect(updatedUser.features).not.toContain("read:reports4");
    });

    test("Com uma feature protegida", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:feature",
      ]);
      const protectedFeature = await feature.findOneByName("read:feature");

      const response = await fetch(
        `${orchestrator.API_URL}/admin/features/${protectedFeature.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ label: "Alteração indevida" }),
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "Esta feature está protegida e não pode ser alterada.",
        action:
          "As informações de features protegidas não podem ser modificadas.",
        status_code: 400,
      });
    });

    test("Renomeando uma feature da qual o login depende", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:feature",
      ]);
      const loginFeature = await feature.findOneByName("create:session");
      expect(loginFeature.is_protected).toBe(false);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/features/${loginFeature.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ name: "create:sessao" }),
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message:
          "O nome desta feature não pode ser alterado porque o acesso ao site depende dele.",
        action: "Altere apenas o rótulo, o grupo ou a descrição.",
        status_code: 400,
      });
      expect((await feature.findOneById(loginFeature.id)).name).toBe(
        "create:session",
      );
    });

    test("Com ID inexistente", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:feature",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/features/99999999-9999-4999-8999-999999999999`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ label: "Ler relatórios" }),
        },
      );
      expect(response.status).toBe(404);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "NotFoundError",
        message: "A feature com o ID informado não foi encontrada.",
        action: "Verifique o ID e tente novamente.",
        status_code: 404,
      });
    });
  });
});
