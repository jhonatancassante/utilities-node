// Sem chaves estrangeiras de propósito: a integridade entre personagens e
// usuários é garantida em models/character.js. A exclusão é lógica
// (`deleted_at`). `content` guarda o JSON versionado da ficha (o mesmo formato
// de exportar e importar), e `name` e `schema_version` são cópias dele para
// listar sem abrir o JSON.
export const up = (pgm) => {
  pgm.createTable("characters", {
    id: {
      type: "uuid",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },
    user_id: {
      type: "uuid",
      notNull: true,
    },
    name: {
      type: "varchar(150)",
      notNull: true,
    },
    schema_version: {
      type: "integer",
      notNull: true,
    },
    content: {
      type: "jsonb",
      notNull: true,
    },
    created_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("timezone('utc', now())"),
    },
    updated_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("timezone('utc', now())"),
    },
    deleted_at: {
      type: "timestamptz",
      notNull: false,
    },
  });

  pgm.createIndex("characters", ["user_id", "updated_at"], {
    where: "deleted_at IS NULL",
  });
};

export const down = false;
