import orchestrator from "tests/orchestrator.js";
import database from "@/infra/database.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

async function getTotal() {
  const result = await database.query(
    "SELECT COALESCE(SUM(total), 0)::int AS total, COUNT(*)::int AS rows FROM character_daily_counts;",
  );
  return result.rows[0];
}

describe("POST /api/v1/usage/characters", () => {
  describe("Usuário anônimo", () => {
    test("Registrando uma ficha criada", async () => {
      const response = await fetch(`${orchestrator.API_URL}/usage/characters`, {
        method: "POST",
      });
      expect(response.status).toBe(201);

      expect(await response.json()).toEqual({ recorded: true });
      expect(await getTotal()).toEqual({ total: 1, rows: 1 });
    });

    test("Somando as fichas do mesmo dia na mesma linha", async () => {
      await fetch(`${orchestrator.API_URL}/usage/characters`, {
        method: "POST",
      });
      await fetch(`${orchestrator.API_URL}/usage/characters`, {
        method: "POST",
      });

      expect(await getTotal()).toEqual({ total: 3, rows: 1 });
    });
  });

  describe("Usuário padrão", () => {
    test("Registrando uma ficha criada", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);

      const response = await fetch(`${orchestrator.API_URL}/usage/characters`, {
        method: "POST",
        headers: { Cookie: `session_id=${session.token}` },
      });
      expect(response.status).toBe(201);

      expect(await response.json()).toEqual({ recorded: true });
      expect(await getTotal()).toEqual({ total: 4, rows: 1 });
    });

    test("Sem guardar nenhum dado pessoal", async () => {
      const columns = await database.query(
        "SELECT column_name FROM information_schema.columns WHERE table_name = 'character_daily_counts' ORDER BY column_name;",
      );

      expect(columns.rows.map((column) => column.column_name)).toEqual([
        "day",
        "total",
      ]);
    });
  });

  describe("Métodos não permitidos", () => {
    test("GET não é aceito", async () => {
      const response = await fetch(`${orchestrator.API_URL}/usage/characters`);

      expect(response.status).toBe(405);
      expect(response.headers.get("Allow")).toBe("POST");
    });
  });
});
