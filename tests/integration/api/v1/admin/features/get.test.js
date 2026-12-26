import orchestrator from "tests/orchestrator.js";
import feature from "@/models/feature.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/v1/admin/features", () => {
  describe("Usuário anônimo", () => {
    test("Consultando as features", async () => {
      const response = await fetch(`${orchestrator.API_URL}/admin/features`);
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: 'Verifique se o seu usuário possui a feature "read:feature".',
        status_code: 403,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Consultando as features", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);

      const response = await fetch(`${orchestrator.API_URL}/admin/features`, {
        headers: { Cookie: `session_id=${session.token}` },
      });
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: 'Verifique se o seu usuário possui a feature "read:feature".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Consultando as features ativas, inclusive as criadas pela administração, com saída filtrada", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:feature",
      ]);
      const input = {
        label: "Consultar relatórios",
        group_name: "Relatórios",
        description: "Permite consultar relatórios.",
        is_privileged: true,
      };
      const activeFeature = await feature.create({
        ...input,
        name: "read:activereports",
      });
      const deletedFeature = await feature.create({
        ...input,
        name: "read:deletedreports",
      });
      await feature.delete(deletedFeature.id);

      const response = await fetch(`${orchestrator.API_URL}/admin/features`, {
        headers: { Cookie: `session_id=${session.token}` },
      });
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toContainEqual({
        ...input,
        id: activeFeature.id,
        name: "read:activereports",
        is_self_removable: true,
        is_protected: false,
        created_at: activeFeature.created_at.toISOString(),
        updated_at: activeFeature.updated_at.toISOString(),
      });
      expect(responseBody.map((item) => item.name)).not.toContain(
        "read:deletedreports",
      );
    });
  });
});
