import { runner as migrationRunner } from "node-pg-migrate";

import database from "@/infra/database.ts";
import migrator from "@/models/migrator.ts";
import position from "@/models/position.ts";
import orchestrator from "@/tests/orchestrator.ts";

const MIGRATION = "1798400360000_add-unique-name-to-positions";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await runMigrationsBefore(MIGRATION);
});

describe("infra/migrations/1798400360000_add-unique-name-to-positions.js", () => {
  describe(".up()", () => {
    test("Com cargos repetidos, mantém só o mais antigo de cada nome", async () => {
      const oldest = await position.create({ name: "Contador" });
      await position.create({ name: "contador" });
      await position.create({ name: "CONTADOR" });
      const other = await position.create({ name: "Fiscal" });

      await orchestrator.runPendingMigrations();

      const positions = await position.findAll();

      expect(positions.map(({ id }) => id)).toEqual([oldest.id, other.id]);
    });
  });
});

async function runMigrationsBefore(name: string) {
  const pending = await migrator.listPendingMigrations();
  const dbClient = await database.getNewClient();

  try {
    await migrationRunner({
      dbClient,
      dir: "infra/migrations",
      direction: "up",
      count: pending.findIndex((migration) => migration.name === name),
      migrationsTable: "pgmigrations",
      log: () => {},
    });
  } finally {
    await dbClient.end();
  }
}
