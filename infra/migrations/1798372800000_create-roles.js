// Perfis de acesso (roles): conjuntos de features que o usuário recebe de uma vez
// (docs/autenticacao.md). Os nomes repetem os da tabela `features`.
export const up = (pgm) => {
  pgm.createTable("roles", {
    id: {
      type: "uuid",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },
    name: {
      type: "varchar(50)",
      notNull: true,
    },
    description: {
      type: "text",
      notNull: true,
    },
    features: {
      type: "varchar[]",
      notNull: true,
      default: "{}",
    },
    deleted_at: {
      type: "timestamptz",
      notNull: false,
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
  });

  pgm.createIndex("roles", "LOWER(name)", {
    name: "roles_name_unique",
    unique: true,
    where: "deleted_at IS NULL",
  });
};

export const down = false;
