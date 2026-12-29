import orchestrator from "@/tests/orchestrator.ts";
import database from "@/infra/database.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

async function postEvent(body: unknown) {
  return await fetch(`${orchestrator.API_URL}/usage/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

async function getTotal(kind: string, slug: string) {
  const result = await database.query({
    text: `
      SELECT
        SUM(total)::int AS total,
        COUNT(*)::int AS rows
      FROM
        usage_daily_counts
      WHERE
        kind = $1
        AND slug = $2
    ;`,
    values: [kind, slug],
  });
  return result.rows[0];
}

describe("POST /api/v1/usage/events", () => {
  describe("Usuário anônimo", () => {
    test("Registrando o uso de uma ferramenta", async () => {
      const response = await postEvent({ kind: "tool", slug: "qr-code" });
      expect(response.status).toBe(201);

      expect(await response.json()).toEqual({ kind: "tool", slug: "qr-code" });
      expect(await getTotal("tool", "qr-code")).toEqual({ total: 1, rows: 1 });
    });

    test("Somando os usos do mesmo dia na mesma linha", async () => {
      await postEvent({ kind: "tool", slug: "qr-code" });
      await postEvent({ kind: "tool", slug: "qr-code" });

      expect(await getTotal("tool", "qr-code")).toEqual({ total: 3, rows: 1 });
    });

    test("Registrando o uso de uma aplicação de entretenimento", async () => {
      const response = await postEvent({
        kind: "entertainment",
        slug: "mtg-adventure-creator",
      });
      expect(response.status).toBe(201);

      expect(await getTotal("entertainment", "mtg-adventure-creator")).toEqual({
        total: 1,
        rows: 1,
      });
    });

    test("Com uma ferramenta que não existe", async () => {
      const response = await postEvent({ kind: "tool", slug: "nao-existe" });
      expect(response.status).toBe(400);

      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "A ferramenta ou aplicação informada não é válida.",
        action:
          'Envie `kind` ("tool" ou "entertainment") e o `slug` de uma ferramenta ou aplicação existente.',
        status_code: 400,
      });
      expect(await getTotal("tool", "nao-existe")).toEqual({
        total: null,
        rows: 0,
      });
    });

    test.each([
      ["com o tipo trocado", "entertainment"],
      ["com um tipo que é propriedade do JavaScript (toString)", "toString"],
      ["com um tipo que é propriedade do JavaScript (__proto__)", "__proto__"],
      [
        "com um tipo que é propriedade do JavaScript (constructor)",
        "constructor",
      ],
      ["com o tipo em uma lista", ["tool"]],
    ])("Registrando um uso %s", async (_, kind) => {
      const response = await postEvent({ kind, slug: "qr-code" });

      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "A ferramenta ou aplicação informada não é válida.",
        action:
          'Envie `kind` ("tool" ou "entertainment") e o `slug` de uma ferramenta ou aplicação existente.',
        status_code: 400,
      });
    });

    test("Sem corpo", async () => {
      const response = await fetch(`${orchestrator.API_URL}/usage/events`, {
        method: "POST",
      });

      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "A ferramenta ou aplicação informada não é válida.",
        action:
          'Envie `kind` ("tool" ou "entertainment") e o `slug` de uma ferramenta ou aplicação existente.',
        status_code: 400,
      });
    });
  });
});
