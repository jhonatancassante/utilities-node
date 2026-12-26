import orchestrator from "tests/orchestrator.js";
import feature from "@/models/feature.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/v1/admin/users/[username]/timeout", () => {
  describe("Usuário anônimo", () => {
    test("Conferindo se um usuário pode ser suspenso", async () => {
      const targetUser = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}/timeout`,
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "read:user:others".',
        status_code: 403,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Conferindo se um usuário pode ser suspenso", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);
      const targetUser = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}/timeout`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "read:user:others".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Conferindo um usuário que pode ser suspenso", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:user:others",
      ]);
      const targetUser = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}/timeout`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ allowed: true });
    });

    test("Conferindo o único administrador com todas as permissões protegidas", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:user:others",
      ]);
      const protectedFeatures = (await feature.findAll())
        .filter((item) => item.is_protected)
        .map((item) => item.name);
      const { user: lastAdministrator } =
        await orchestrator.createUserWithFeatures(protectedFeatures);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${lastAdministrator.username}/timeout`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(409);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ConflictError",
        message:
          "Esta operação não pode ser realizada porque o usuário é o último administrador com todas as permissões protegidas.",
        action:
          "Conceda todas as permissões protegidas a outra conta antes de banir ou suspender este usuário.",
        status_code: 409,
      });
    });
  });
});
