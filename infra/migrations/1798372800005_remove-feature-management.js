// O catálogo de features passa a mudar só por migration: saem as features da
// tela de gerenciamento e a coluna que protegia o cadastro contra edição.
const FEATURES = [
  "create:feature",
  "read:feature",
  "update:feature",
  "delete:feature",
];

export const up = (pgm) => {
  const names = `ARRAY['${FEATURES.join("','")}']::varchar[]`;

  for (const table of ["users", "roles"]) {
    pgm.sql(`
      UPDATE ${table}
      SET
        features = ARRAY(SELECT unnest(features) EXCEPT SELECT unnest(${names}) ORDER BY 1),
        updated_at = timezone('utc', now())
      WHERE features && ${names};
    `);
  }

  pgm.sql(`
    UPDATE features
    SET
      deleted_at = timezone('utc', now()),
      updated_at = timezone('utc', now())
    WHERE name = ANY(${names}) AND deleted_at IS NULL;
  `);

  pgm.dropColumn("features", "is_protected");
};

export const down = false;
