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

describe("PATCH /api/v1/admin/positions/[id]", () => {
  describe("Usuário sem permissão", () => {
    test("Rejeitando usuário sem a feature correspondente", async () => {
      const sessionObject = await createSessionWithFeatures(["read:position"]);
      const record = await position.create({ name: uniquePositionName() });
      const response = await fetch(endpoint(record.id), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify({ name: "Analista Administrativo" }),
      });
      expect(response.status).toBe(403);
    });
  });

  describe("Usuário com permissão", () => {
    test("Atualizando cargo com apenas a feature de atualização", async () => {
      const sessionObject = await createSessionWithFeatures([
        "update:position",
      ]);
      const record = await position.create({ name: uniquePositionName() });
      const response = await fetch(endpoint(record.id), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify({ name: "Analista Administrativo" }),
      });

      expect(response.status).toBe(200);
      expect(await response.json()).toMatchObject({
        id: record.id,
        name: "Analista Administrativo",
      });
    });

    test("Rejeitando atualização sem campos", async () => {
      const sessionObject = await createSessionWithFeatures([
        "update:position",
      ]);
      const record = await position.create({ name: uniquePositionName() });
      const response = await fetch(endpoint(record.id), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify({}),
      });

      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({
        name: "ValidationError",
        message: "Nenhum dado foi informado para atualização.",
      });
    });

    test("Com ID malformado", async () => {
      const method = "PATCH";
      const feature = "update:position";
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
