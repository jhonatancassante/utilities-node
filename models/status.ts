import database from "@/infra/database.ts";

type DatabaseStatus = {
  version?: string;
  max_connections: number;
  opened_connections: number;
};

// `version` só sai para quem tem `read:status:all`.
export type StatusSummary = {
  updated_at: string;
  dependencies: { database: DatabaseStatus };
};

async function getDatabaseStatus() {
  const databaseStatus = await runSelectQuery();

  return databaseStatus;

  async function runSelectQuery() {
    const results = await database.query<DatabaseStatus>({
      text: `
        SELECT
          current_setting('server_version') AS version,
          current_setting('max_connections')::int AS max_connections,
          (
            SELECT
              COUNT(*)::int
            FROM
              pg_stat_activity
            WHERE
              datname = current_database()
          ) AS opened_connections
      ;`,
    });

    return results.rows[0]!;
  }
}

const status = { getDatabaseStatus };

export default status;
