export const up = (pgm) => {
  // O índice único recusaria nomes já repetidos: fica o cargo mais antigo. As
  // contas guardam o nome, sem diferenciar maiúsculas, e não perdem o cargo.
  pgm.sql(`
    UPDATE
      positions
    SET
      deleted_at = timezone('utc', now()),
      updated_at = timezone('utc', now())
    WHERE
      deleted_at IS NULL
      AND EXISTS (
        SELECT
          1
        FROM
          positions AS older
        WHERE
          older.deleted_at IS NULL
          AND LOWER(older.name) = LOWER(positions.name)
          AND (older.created_at, older.id) < (positions.created_at, positions.id)
      )
  ;`);

  pgm.createIndex("positions", "LOWER(name)", {
    name: "positions_name_unique",
    unique: true,
    where: "deleted_at IS NULL",
  });
};

export const down = false;
