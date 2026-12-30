import { resolve } from "node:path";

import { runner as migrationRunner, type RunnerOption } from "node-pg-migrate";
import type { Client } from "pg";

import { ConflictError } from "@/infra/errors.ts";
import database from "@/infra/database.ts";

const defaultMigrationOptions: Omit<RunnerOption, "dbClient" | "databaseUrl"> =
  {
    dryRun: true,
    dir: resolve("infra", "migrations"),
    direction: "up",
    log: () => {},
    migrationsTable: "pgmigrations",
  };

const MIGRATION_LOCK_KEY = 73190421;

async function listPendingMigrations() {
  let dbClient: Client | undefined;

  try {
    dbClient = await database.getNewClient();

    return await migrationRunner({
      dbClient,
      ...defaultMigrationOptions,
      // Só lê: sem isto, a segunda consulta ao mesmo tempo daria erro.
      noLock: true,
    });
  } finally {
    await dbClient?.end();
  }
}

async function runPendingMigrations() {
  let dbClient: Client | undefined;
  let lockAcquired = false;

  try {
    dbClient = await database.getNewClient();

    lockAcquired = await runSelectLockQuery(dbClient);

    if (!lockAcquired) {
      throw new ConflictError({
        message: "Já existe uma execução de migrations em andamento.",
        action:
          "Aguarde a conclusão da execução atual e atualize a verificação.",
      });
    }

    return await migrationRunner({
      ...defaultMigrationOptions,
      dbClient,
      dryRun: false,
    });
  } finally {
    if (lockAcquired && dbClient) {
      await runSelectUnlockQuery(dbClient).catch((error) => {
        console.error(
          "Não foi possível liberar o bloqueio de migrations.",
          error,
        );
      });
    }

    await dbClient?.end();
  }

  async function runSelectLockQuery(client: Client) {
    const results = await client.query<{ locked: boolean }>({
      text: `
        SELECT
          pg_try_advisory_lock($1) AS locked
      ;`,
      values: [MIGRATION_LOCK_KEY],
    });

    return results.rows[0]!.locked;
  }

  async function runSelectUnlockQuery(client: Client) {
    await client.query({
      text: `
        SELECT
          pg_advisory_unlock($1)
      ;`,
      values: [MIGRATION_LOCK_KEY],
    });
  }
}

const migrator = {
  listPendingMigrations,
  runPendingMigrations,
};

export default migrator;
