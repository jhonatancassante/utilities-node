import { version as uuidVersion } from "uuid";

import orchestrator from "@/tests/orchestrator.ts";
import position from "@/models/position.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("POST /api/v1/admin/positions", () => {
  describe("Usuário anônimo", () => {
    test("Cadastrando um cargo", async () => {
      const response = await fetch(`${orchestrator.API_URL}/admin/positions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Escriturário" }),
      });
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "create:position".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Cadastrando um cargo com apenas a feature de leitura", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "read:position",
      ]);

      const response = await fetch(`${orchestrator.API_URL}/admin/positions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({ name: "Escriturário" }),
      });
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "create:position".',
        status_code: 403,
      });
    });

    test("Cadastrando um cargo com apenas a feature de criação", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:position",
      ]);

      const response = await fetch(`${orchestrator.API_URL}/admin/positions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({ name: "  Analista Administrativo  " }),
      });
      expect(response.status).toBe(201);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        id: responseBody.id,
        name: "Analista Administrativo",
        created_at: responseBody.created_at,
        updated_at: responseBody.updated_at,
      });
      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(Date.parse(responseBody.created_at)).not.toBeNaN();
      expect(Date.parse(responseBody.updated_at)).not.toBeNaN();
      expect((await position.findOneById(responseBody.id)).name).toBe(
        "Analista Administrativo",
      );
    });

    test("Com nome já cadastrado, sem diferenciar maiúsculas", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:position",
      ]);
      await position.create({ name: "Fiscal de Tributos" });

      const response = await fetch(`${orchestrator.API_URL}/admin/positions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({ name: "fiscal de tributos" }),
      });
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "Já existe um cargo cadastrado com este nome.",
        action: "Escolha outro nome para o cargo.",
        status_code: 400,
      });
    });

    test("Com o nome de um cargo já excluído", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:position",
      ]);
      const deleted = await position.create({ name: "Tesoureiro" });
      await position.delete(deleted.id);

      const response = await fetch(`${orchestrator.API_URL}/admin/positions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({ name: "Tesoureiro" }),
      });
      expect(response.status).toBe(201);

      const responseBody = await response.json();

      expect(responseBody.name).toBe("Tesoureiro");
      expect(responseBody.id).not.toBe(deleted.id);
    });

    test("Com nome acima de 60 caracteres", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "create:position",
      ]);

      const response = await fetch(`${orchestrator.API_URL}/admin/positions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({ name: "C".repeat(61) }),
      });
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "O campo name deve ser um texto válido de até 60 caracteres.",
        action: "Revise o texto informado.",
        status_code: 400,
      });
    });
  });
});
