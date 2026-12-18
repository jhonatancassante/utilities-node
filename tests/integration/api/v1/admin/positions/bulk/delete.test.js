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

function endpoint() {
  return `${orchestrator.API_URL}/admin/positions`;
}

describe("DELETE /api/v1/admin/positions/bulk", () => {
  describe("Usuário sem permissão", () => {
    test("Rejeitando usuário sem a feature correspondente", async () => {
      const sessionObject = await createSessionWithFeatures(["read:position"]);
      const first = await position.create({ name: uniquePositionName() });
      const second = await position.create({ name: uniquePositionName() });

      const response = await fetch(endpoint() + "/bulk", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify({ ids: [first.id, second.id] }),
      });

      expect(response.status).toBe(403);
    });
  });

  describe("Usuário com permissão", () => {
    test("Excluindo logicamente vários cargos com a feature correspondente", async () => {
      const sessionObject = await createSessionWithFeatures([
        "delete:position",
      ]);
      const first = await position.create({ name: uniquePositionName() });
      const second = await position.create({ name: uniquePositionName() });

      const response = await fetch(endpoint() + "/bulk", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify({ ids: [first.id, second.id] }),
      });

      expect(response.status).toBe(200);
      expect(await response.json()).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ id: first.id, name: first.name }),
          expect.objectContaining({ id: second.id, name: second.name }),
        ]),
      );

      await expect(position.findOneById(first.id)).rejects.toThrow(
        "O cargo informado não foi encontrado.",
      );
      await expect(position.findOneById(second.id)).rejects.toThrow(
        "O cargo informado não foi encontrado.",
      );
    });

    test("Rejeitando seleção vazia", async () => {
      const sessionObject = await createSessionWithFeatures([
        "delete:position",
      ]);
      const response = await fetch(endpoint() + "/bulk", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify({ ids: [] }),
      });

      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({
        name: "ValidationError",
        message: "A exclusão em lote deve conter entre 1 e 500 IDs únicos.",
      });
    });

    test("Rejeitando ID que não é UUID", async () => {
      const sessionObject = await createSessionWithFeatures([
        "delete:position",
      ]);
      const response = await fetch(endpoint() + "/bulk", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify({ ids: ["id-que-nao-e-uuid"] }),
      });

      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({ name: "ValidationError" });
    });
  });
});
