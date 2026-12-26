import orchestrator from "tests/orchestrator.js";
import feature from "@/models/feature.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("POST /api/v1/admin/features", () => {
  const featureInput = {
    name: "read:reports",
    label: "Consultar relatórios",
    group_name: "Relatórios",
    description: "Permite consultar relatórios.",
  };

  describe("Usuário anônimo", () => {
    test("Cadastrando uma feature", async () => {
      const response = await fetch(`${orchestrator.API_URL}/admin/features`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(featureInput),
      });
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: 'Verifique se o seu usuário possui a feature "create:feature".',
        status_code: 403,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Cadastrando uma feature", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);

      const response = await fetch(`${orchestrator.API_URL}/admin/features`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify(featureInput),
      });
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: 'Verifique se o seu usuário possui a feature "create:feature".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Cadastrando uma feature com as opções padrão", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:feature",
      ]);

      const response = await fetch(`${orchestrator.API_URL}/admin/features`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify(featureInput),
      });
      expect(response.status).toBe(201);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        ...featureInput,
        id: expect.any(String),
        is_self_removable: true,
        is_privileged: false,
        is_protected: false,
        created_at: expect.any(String),
        updated_at: expect.any(String),
      });
    });

    test("Com um nome já cadastrado", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:feature",
      ]);
      await feature.create({ ...featureInput, name: "read:duplicatereports" });

      const response = await fetch(`${orchestrator.API_URL}/admin/features`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({
          ...featureInput,
          name: "read:duplicatereports",
        }),
      });
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "Já existe uma feature cadastrada com este nome.",
        action: "Escolha outro nome para a feature.",
        status_code: 400,
      });
    });

    test("Com o nome em formato inválido", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:feature",
      ]);

      const response = await fetch(`${orchestrator.API_URL}/admin/features`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({ ...featureInput, name: "Read:invalidreports" }),
      });
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "O nome da feature possui um formato inválido.",
        action:
          "Utilize letras minúsculas, números, sublinhado e dois-pontos para separar os níveis (ex.: read:user).",
        status_code: 400,
      });
    });
  });
});
