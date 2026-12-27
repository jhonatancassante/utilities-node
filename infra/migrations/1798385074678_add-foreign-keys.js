// Um `user_id` sem chave estrangeira aceita um usuário que não existe. Antes de
// criar as chaves, sai o que ficou sem dono: o Postgres recusaria essas linhas.
const FOREIGN_KEYS = [
  { table: "sessions", column: "user_id", references: "users" },
  { table: "login_codes", column: "user_id", references: "users" },
  { table: "user_activation_tokens", column: "user_id", references: "users" },
  {
    table: "user_password_reset_tokens",
    column: "user_id",
    references: "users",
  },
  { table: "user_email_change_tokens", column: "user_id", references: "users" },
  { table: "characters", column: "user_id", references: "users" },
  { table: "user_pocket_cards", column: "user_id", references: "users" },
].map((foreignKey) => ({ ...foreignKey, onDelete: "CASCADE" }));

// Histórico e documentos emitidos sobrevivem à conta.
const HISTORY_FOREIGN_KEYS = [
  { table: "user_ban_events", column: "user_id", references: "users" },
  { table: "user_ban_events", column: "actor_user_id", references: "users" },
  { table: "certificates", column: "user_id", references: "users" },
].map((foreignKey) => ({ ...foreignKey, onDelete: "SET NULL" }));

// A origem não é apagada enquanto alguém aponta para ela.
const PROTECTED_FOREIGN_KEYS = [
  { table: "users", column: "role_id", references: "roles" },
  { table: "pocket_cards", column: "set_id", references: "pocket_sets" },
  { table: "user_pocket_cards", column: "card_id", references: "pocket_cards" },
];

export const up = (pgm) => {
  pgm.alterColumn("certificates", "user_id", { notNull: false });

  // Uma carta sem coleção não aparece no site e volta na próxima atualização do
  // catálogo; sai antes das marcações, que dependem dela.
  removeOrphans("pocket_cards", "set_id", "pocket_sets");
  removeOrphans("user_pocket_cards", "card_id", "pocket_cards");
  FOREIGN_KEYS.forEach(({ table, column, references }) =>
    removeOrphans(table, column, references),
  );
  HISTORY_FOREIGN_KEYS.forEach(({ table, column, references }) =>
    clearOrphans(table, column, references),
  );
  clearOrphans("users", "role_id", "roles");

  [...FOREIGN_KEYS, ...HISTORY_FOREIGN_KEYS, ...PROTECTED_FOREIGN_KEYS].forEach(
    ({ table, column, references, onDelete }) =>
      pgm.addConstraint(table, `${table}_${column}_fkey`, {
        foreignKeys: { columns: column, references, onDelete },
      }),
  );

  // As outras chaves já têm índice. O de `characters` só cobre os não excluídos, e
  // apagar uma conta precisa achar todos.
  pgm.createIndex("characters", "user_id");
  pgm.createIndex("user_activation_tokens", "user_id");
  pgm.createIndex("user_ban_events", "actor_user_id");
  pgm.createIndex("certificates", "user_id");
  pgm.createIndex("real_estate_property_imports", "user_id");
  pgm.createIndex("users", "role_id");

  function removeOrphans(table, column, references) {
    pgm.sql(`
      DELETE FROM
        ${table}
      WHERE
        NOT EXISTS (
          SELECT
            1
          FROM
            ${references}
          WHERE
            ${references}.id = ${table}.${column}
        )
    ;`);
  }

  function clearOrphans(table, column, references) {
    pgm.sql(`
      UPDATE
        ${table}
      SET
        ${column} = NULL
      WHERE
        ${column} IS NOT NULL
        AND NOT EXISTS (
          SELECT
            1
          FROM
            ${references}
          WHERE
            ${references}.id = ${table}.${column}
        )
    ;`);
  }
};

export const down = false;
