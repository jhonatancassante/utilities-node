import orchestrator from "tests/orchestrator.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

async function createSessionWithFeatures(features) {
  const testUser = await orchestrator.createUser();
  await orchestrator.activateUser(testUser);
  if (features.length > 0) {
    await orchestrator.addFeaturesToUser(testUser, features);
  }
  return await orchestrator.createSession(testUser);
}

function endpoint() {
  return `${orchestrator.API_URL}/admin/assessed-values`;
}

describe("POST /api/v1/admin/assessed-values", () => {
  const input = {
    year: 2027,
    decree: "67890",
    sector_1: 150.75,
    residential_regular: 230.5,
  };

  describe("Usuário sem permissão", () => {
    test("Rejeitando usuário sem a feature correspondente", async () => {
      const sessionObject = await createSessionWithFeatures([
        "read:assessed_value",
      ]);
      const response = await fetch(endpoint(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify(input),
      });
      expect(response.status).toBe(403);
    });
  });

  describe("Usuário com permissão", () => {
    test("Cadastrando registro e filtrando a resposta", async () => {
      const sessionObject = await createSessionWithFeatures([
        "create:assessed_value",
        "read:assessed_value",
      ]);
      const response = await fetch(endpoint(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify(input),
      });
      expect(response.status).toBe(201);
      const body = await response.json();
      expect(body).toMatchObject({
        ...input,
        sector_1: "150.75",
        residential_regular: "230.50",
      });
      expect(body.id).toBeDefined();
      expect(body).not.toHaveProperty("deleted_at");
    });

    test("Rejeitando um segundo cadastro para o mesmo exercício", async () => {
      const sessionObject = await createSessionWithFeatures([
        "create:assessed_value",
        "read:assessed_value",
      ]);
      const create = () =>
        fetch(endpoint(), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${sessionObject.token}`,
          },
          body: JSON.stringify({ year: 1999 }),
        });

      expect((await create()).status).toBe(201);
      const response = await create();
      expect(response.status).toBe(400);
      expect((await response.json()).message).toBe(
        "Já existem valores venais cadastrados para este exercício.",
      );
    });

    test("Rejeitando ano inválido", async () => {
      const sessionObject = await createSessionWithFeatures([
        "create:assessed_value",
        "read:assessed_value",
      ]);
      const response = await fetch(endpoint(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify({ ...input, year: "2027" }),
      });
      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({
        name: "ValidationError",
        message: "O campo year deve ser um número inteiro entre 1 e 9999.",
      });
    });

    test("Rejeitando valor numérico negativo", async () => {
      const sessionObject = await createSessionWithFeatures([
        "create:assessed_value",
        "read:assessed_value",
      ]);
      const response = await fetch(endpoint(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify({ ...input, sector_1: -1 }),
      });
      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({
        name: "ValidationError",
        message:
          "O campo sector_1 deve ser um número com até duas casas decimais entre 0 e 9999999999.99.",
      });
    });
  });
});
