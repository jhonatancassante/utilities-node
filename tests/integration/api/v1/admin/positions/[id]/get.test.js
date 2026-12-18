import { randomUUID } from "node:crypto";
import orchestrator from "tests/orchestrator.js";
import position from "@/models/position.js";

function uniquePositionName() {
  return `Cargo ${randomUUID()}`;
}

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

function endpoint(id) {
  return `${orchestrator.API_URL}/admin/positions/${id}`;
}

describe("GET /api/v1/admin/positions/[id]", () => {
  describe("Usuário sem permissão", () => {
    test("Rejeitando usuário sem a feature correspondente", async () => {
      const sessionObject = await createSessionWithFeatures([]);
      const record = await position.create({ name: uniquePositionName() });
      const response = await fetch(endpoint(record.id), {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });
      expect(response.status).toBe(403);
    });
  });

  describe("Usuário com permissão", () => {
    test("Consultando cargo com saída filtrada", async () => {
      const sessionObject = await createSessionWithFeatures(["read:position"]);
      const record = await position.create({ name: uniquePositionName() });
      const response = await fetch(endpoint(record.id), {
        headers: { Cookie: `session_id=${sessionObject.token}` },
      });
      expect(response.status).toBe(200);
      const body = await response.json();
      expect(body).toMatchObject({ id: record.id, name: record.name });
      expect(body).not.toHaveProperty("deleted_at");
    });

    test("Retornando 404 para cargo inexistente", async () => {
      const sessionObject = await createSessionWithFeatures(["read:position"]);
      const response = await fetch(
        endpoint("99999999-9999-4999-8999-999999999999"),
        {
          headers: { Cookie: `session_id=${sessionObject.token}` },
        },
      );
      expect(response.status).toBe(404);
    });

    test("Com ID malformado", async () => {
      const method = "GET";
      const feature = "read:position";
      const sessionObject = await createSessionWithFeatures([feature]);
      const response = await fetch(endpoint("id-que-nao-e-uuid"), {
        method,
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body:
          method === "PATCH"
            ? JSON.stringify({ name: "Novo nome" })
            : undefined,
      });

      expect(response.status).toBe(404);
      expect(await response.json()).toMatchObject({
        name: "NotFoundError",
        message: "O cargo informado não foi encontrado.",
      });
    });
  });
});
