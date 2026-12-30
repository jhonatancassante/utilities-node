import orchestrator from "@/tests/orchestrator.ts";
import { ACTIVE_USER_FEATURES } from "@/configs/features.ts";
import type { FeatureItem } from "@/lib/client/api.ts";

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
        action:
          'Verifique se o seu usuário possui uma das features: "update:user:features", "create:role", "update:role".',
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
        action:
          'Verifique se o seu usuário possui uma das features: "update:user:features", "create:role", "update:role".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Consultando as features que podem ser dadas, sem os campos internos", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:user:features",
      ]);

      const response = await fetch(`${orchestrator.API_URL}/admin/features`, {
        headers: { Cookie: `session_id=${session.token}` },
      });
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toContainEqual({
        id: expect.any(String),
        name: "read:audit",
        label: "Consultar Auditoria",
        group_name: "Sistema",
        description:
          "Permite consultar as informações de auditoria do sistema.",
        is_self_removable: true,
        is_privileged: true,
      });
      const names = responseBody.map((item: FeatureItem) => item.name);
      expect(names).toEqual(expect.arrayContaining(ACTIVE_USER_FEATURES));
      // A primeira é oculta; a segunda saiu do catálogo.
      expect(names).not.toContain("create:user");
      expect(names).not.toContain("read:feature");
    });
  });
});
