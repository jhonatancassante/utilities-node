import database from "@/infra/database.js";
import findPage from "@/lib/server/find-page.js";

// Uma página dos banimentos e desbanimentos, com o resumo de todo o histórico.
// `query`: page, page_size, sort, direction, search e action (ban ou unban).
async function listBanEvents(query = {}) {
  const page = await findPage({
    from: `
      user_ban_events AS events
      LEFT JOIN users ON users.id = events.user_id
    `,
    select: `
      events.id,
      events.user_id,
      events.actor_user_id,
      events.action,
      events.username,
      events.email,
      events.account_created_at,
      events.actor_username,
      events.actor_email,
      events.created_at,
      users.banned_at IS NOT NULL AS is_currently_banned,
      users.banned_at AS current_banned_at
    `,
    conditions: ["ban", "unban"].includes(query.action)
      ? [["events.action = ?", query.action]]
      : [],
    searchColumns: [
      "events.username",
      "events.email",
      "events.actor_username",
      "events.actor_email",
    ],
    sortColumns: {
      username: "events.username",
      account_created_at: "events.account_created_at",
      action: "events.action",
      created_at: "events.created_at",
      account_age: "events.created_at - events.account_created_at",
      actor_username: "events.actor_username",
      is_currently_banned: "users.banned_at IS NOT NULL",
    },
    defaultOrder: "events.created_at DESC, events.id DESC",
    query,
  });

  const summary = await runSelectQuery();

  return { ...page, summary };

  async function runSelectQuery() {
    const results = await database.query({
      text: `
        SELECT
          COUNT(*) FILTER (
            WHERE
              events.action = 'ban'
          )::int AS bans,
          COUNT(*) FILTER (
            WHERE
              events.action = 'unban'
          )::int AS unbans,
          COUNT(DISTINCT users.id) FILTER (
            WHERE
              users.banned_at IS NOT NULL
          )::int AS currently_banned
        FROM
          user_ban_events AS events
          LEFT JOIN users ON users.id = events.user_id
      ;`,
    });

    return results.rows[0];
  }
}

async function findMigrationEvents() {
  const migrationEvents = await runSelectQuery();

  return migrationEvents;

  async function runSelectQuery() {
    const results = await database.query({
      text: `
        SELECT
          id,
          name,
          run_on AT TIME ZONE 'UTC' AS run_on
        FROM
          pgmigrations
        ORDER BY
          run_on DESC,
          id DESC
      ;`,
    });

    return results.rows;
  }
}

const audit = {
  listBanEvents,
  findMigrationEvents,
};

export default audit;
