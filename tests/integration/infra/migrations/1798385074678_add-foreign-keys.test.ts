import { runner as migrationRunner } from "node-pg-migrate";

import database from "@/infra/database.ts";
import { ServiceError } from "@/infra/errors.ts";
import migrator from "@/models/migrator.ts";
import orchestrator from "@/tests/orchestrator.ts";
import type { UserRow } from "@/models/user.ts";

const MIGRATION = "1798385074678_add-foreign-keys";
const MISSING_ID = "00000000-0000-4000-8000-000000000000";

let owner: UserRow;

// O banco fica como estava em produção, com registros sem dono, antes de a
// migration rodar.
beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await runMigrationsBefore(MIGRATION);
  await orchestrator.createPocketCatalog();

  owner = await orchestrator.createUser();

  await insertUserRecords(owner.id, "T1-001");
  await insertUserRecords(MISSING_ID, "T1-002");
  await insertUserPocketCard(owner.id, "X9-001");
  await insertPocketCard("X8-001", "X8");
  await insertUserPocketCard(owner.id, "X8-001");
  await setRole(owner.id, MISSING_ID);

  await orchestrator.runPendingMigrations();
});

describe("infra/migrations/1798385074678_add-foreign-keys.js", () => {
  describe(".up()", () => {
    test.each([
      "sessions",
      "login_codes",
      "user_activation_tokens",
      "user_password_reset_tokens",
      "user_email_change_tokens",
      "characters",
    ])("Em %s, apaga só o que não tem dono", async (table) => {
      expect(await findUserIds(table)).toEqual([owner.id]);
    });

    test.each(["certificates", "user_ban_events"])(
      "Em %s, mantém o registro sem dono, com `user_id` vazio",
      async (table) => {
        expect(await findUserIds(table)).toEqual([owner.id, null]);
      },
    );

    test("Com cartas e marcações sem origem, apaga só elas", async () => {
      const marks = await database.query(`
        SELECT
          user_id,
          card_id
        FROM
          user_pocket_cards
      ;`);
      const cards = await database.query(`
        SELECT
          id
        FROM
          pocket_cards
        ORDER BY
          id
      ;`);

      expect(marks.rows).toEqual([{ user_id: owner.id, card_id: "T1-001" }]);
      expect(cards.rows.map(({ id }) => id)).toEqual([
        "T1-001",
        "T1-002",
        "T1-003",
      ]);
    });

    test("Com perfil de acesso inexistente, deixa a conta sem perfil", async () => {
      const users = await database.query(`
        SELECT
          id,
          role_id
        FROM
          users
      ;`);

      expect(users.rows).toEqual([{ id: owner.id, role_id: null }]);
    });

    test("Depois dela, o banco recusa o que aponta para um registro inexistente", async () => {
      await expect(insertCertificate(MISSING_ID)).rejects.toThrow(ServiceError);
      await expect(insertCharacter(MISSING_ID)).rejects.toThrow(ServiceError);
      await expect(insertPocketCard("X8-001", "X8")).rejects.toThrow(
        ServiceError,
      );
      await expect(setRole(owner.id, MISSING_ID)).rejects.toThrow(ServiceError);
    });

    test("Toda chave estrangeira tem um índice completo que começa por ela", async () => {
      const results = await database.query(`
        SELECT
          conrelid::regclass::text AS table_name,
          conname
        FROM
          pg_constraint
        WHERE
          contype = 'f'
          AND connamespace = 'public'::regnamespace
          AND NOT EXISTS (
            SELECT
              1
            FROM
              pg_index
            WHERE
              pg_index.indrelid = pg_constraint.conrelid
              AND pg_index.indkey[0] = pg_constraint.conkey[1]
              AND pg_index.indpred IS NULL
          )
      ;`);

      expect(results.rows).toEqual([]);
    });

    test("Apagando a conta, some o que é dela e ficam o histórico e as certidões", async () => {
      await database.query({
        text: `
          DELETE FROM
            users
          WHERE
            id = $1
        ;`,
        values: [owner.id],
      });

      expect(await findUserIds("sessions")).toEqual([]);
      expect(await findUserIds("characters")).toEqual([]);
      expect(await findUserIds("user_pocket_cards")).toEqual([]);
      expect(await findUserIds("certificates")).toEqual([null, null]);
      expect(await findUserIds("user_ban_events")).toEqual([null, null]);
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

async function insertUserRecords(userId: string, cardId: string) {
  await insertToken("user_activation_tokens", userId);
  await insertToken("user_password_reset_tokens", userId);

  await database.query({
    text: `
      INSERT INTO
        sessions (token, user_id, expires_at)
      VALUES
        ($1, $2, NOW())
    ;`,
    values: [userId, userId],
  });
  await database.query({
    text: `
      INSERT INTO
        login_codes (user_id, id, code_hash, expires_at)
      VALUES
        ($1, gen_random_uuid(), 'hash', NOW())
    ;`,
    values: [userId],
  });
  await database.query({
    text: `
      INSERT INTO
        user_email_change_tokens (user_id, new_email, expires_at)
      VALUES
        ($1, 'novo@example.com', NOW())
    ;`,
    values: [userId],
  });
  await database.query({
    text: `
      INSERT INTO
        user_ban_events (
          user_id,
          actor_user_id,
          action,
          username,
          email,
          account_created_at
        )
      VALUES
        ($1, $1, 'ban', 'conta', 'conta@example.com', NOW())
    ;`,
    values: [userId],
  });

  await insertCharacter(userId);
  await insertCertificate(userId);
  await insertUserPocketCard(userId, cardId);
}

async function insertToken(table: string, userId: string) {
  await database.query({
    text: `
      INSERT INTO
        ${table} (user_id, expires_at)
      VALUES
        ($1, NOW())
    ;`,
    values: [userId],
  });
}

async function insertCharacter(userId: string) {
  await database.query({
    text: `
      INSERT INTO
        characters (user_id, name, schema_version, content)
      VALUES
        ($1, 'Personagem', 1, '{}')
    ;`,
    values: [userId],
  });
}

async function insertCertificate(userId: string) {
  await database.query({
    text: `
      INSERT INTO
        certificates (
          user_id,
          issuer_name,
          issuer_position,
          applicant_name,
          purpose,
          physical_property_id,
          physical_registration,
          owner_name,
          promissory_buyer,
          property_street,
          property_neighborhood,
          land_area,
          built_area,
          land_value,
          building_value,
          total_value
        )
      VALUES
        (
          $1,
          'Emissor',
          'Cargo',
          'Requerente',
          'Fim',
          1,
          '1',
          'Dono',
          'Comprador',
          'Rua',
          'Bairro',
          1,
          1,
          1,
          1,
          2
        )
    ;`,
    values: [userId],
  });
}

async function insertPocketCard(cardId: string, setId: string) {
  await database.query({
    text: `
      INSERT INTO
        pocket_cards (id, set_id, local_id, name)
      VALUES
        ($1, $2, '001', 'Carta')
    ;`,
    values: [cardId, setId],
  });
}

async function insertUserPocketCard(userId: string, cardId: string) {
  await database.query({
    text: `
      INSERT INTO
        user_pocket_cards (user_id, card_id)
      VALUES
        ($1, $2)
    ;`,
    values: [userId, cardId],
  });
}

async function setRole(userId: string, roleId: string) {
  await database.query({
    text: `
      UPDATE
        users
      SET
        role_id = $2
      WHERE
        id = $1
    ;`,
    values: [userId, roleId],
  });
}

async function findUserIds(table: string) {
  const results = await database.query(`
    SELECT
      user_id
    FROM
      ${table}
    ORDER BY
      user_id NULLS LAST
  ;`);

  return results.rows.map((row) => row.user_id);
}
