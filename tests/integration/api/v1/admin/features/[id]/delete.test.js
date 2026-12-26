import orchestrator from "tests/orchestrator.js";
import feature from "@/models/feature.js";
import user from "@/models/user.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

async function createTestFeature(name, overrides = {}) {
  return feature.create({
    name,
    label: "Consultar relatórios",
    group_name: "Relatórios",
    description: "Permite consultar relatórios.",
    ...overrides,
  });
}

describe("DELETE /api/v1/admin/features/[id]", () => {
  describe("Usuário anônimo", () => {
    test("Excluindo uma feature", async () => {
      const createdFeature = await createTestFeature("read:reports1");

      const response = await fetch(
        `${orchestrator.API_URL}/admin/features/${createdFeature.id}`,
        { method: "DELETE" },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: 'Verifique se o seu usuário possui a feature "delete:feature".',
        status_code: 403,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Excluindo uma feature", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);
      const createdFeature = await createTestFeature("read:reports2");

      const response = await fetch(
        `${orchestrator.API_URL}/admin/features/${createdFeature.id}`,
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
        action: 'Verifique se o seu usuário possui a feature "delete:feature".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Excluindo logicamente uma feature e retirando-a dos usuários, mesmo quando eles não podem removê-la", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "delete:feature",
      ]);
      const createdFeature = await createTestFeature("read:lockedreports", {
        is_self_removable: false,
      });
      const { user: targetUser } = await orchestrator.createUserWithFeatures([
        "read:lockedreports",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/features/${createdFeature.id}`,
        {
          method: "DELETE",
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(200);
      expect(await response.json()).toMatchObject({
        id: createdFeature.id,
        name: "read:lockedreports",
      });

      await expect(feature.findOneById(createdFeature.id)).rejects.toThrow(
        "A feature com o ID informado não foi encontrada.",
      );
      const updatedUser = await user.findOneById(targetUser.id);
      expect(updatedUser.features).toContain("read:session");
      expect(updatedUser.features).not.toContain("read:lockedreports");
    });

    test("Com uma feature protegida", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "delete:feature",
      ]);
      const protectedFeature = await feature.findOneByName("read:feature");

      const response = await fetch(
        `${orchestrator.API_URL}/admin/features/${protectedFeature.id}`,
        {
          method: "DELETE",
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "Esta feature está protegida e não pode ser excluída.",
        action: "As features protegidas não podem ser removidas do sistema.",
        status_code: 400,
      });
    });

    test("Com uma feature da qual o login depende", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "delete:feature",
      ]);
      const loginFeature = await feature.findOneByName("create:session");
      expect(loginFeature.is_protected).toBe(false);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/features/${loginFeature.id}`,
        {
          method: "DELETE",
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message:
          "Esta feature não pode ser excluída porque o acesso ao site depende dela.",
        action: "Retire a feature apenas dos usuários que não devem tê-la.",
        status_code: 400,
      });
      expect((await feature.findOneById(loginFeature.id)).name).toBe(
        "create:session",
      );
    });

    test("Com ID inexistente", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "delete:feature",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/features/99999999-9999-4999-8999-999999999999`,
        {
          method: "DELETE",
          headers: { Cookie: `session_id=${session.token}` },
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
