// Sem chaves estrangeiras de propósito: a integridade entre coleções, cartas e
// marcações dos usuários é garantida em models/pocket-collection.js.
export const up = (pgm) => {
  pgm.createTable("pocket_sets", {
    id: {
      type: "varchar(20)",
      primaryKey: true,
    },
    name: {
      type: "varchar(120)",
      notNull: true,
    },
    card_total: {
      type: "integer",
      notNull: true,
      default: 0,
    },
    release_date: {
      type: "date",
      notNull: false,
    },
    boosters: {
      type: "jsonb",
      notNull: true,
      default: "[]",
    },
    cards_synced_at: {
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

  pgm.createTable("pocket_cards", {
    id: {
      type: "varchar(30)",
      primaryKey: true,
    },
    set_id: {
      type: "varchar(20)",
      notNull: true,
    },
    local_id: {
      type: "varchar(20)",
      notNull: true,
    },
    name: {
      type: "varchar(160)",
      notNull: true,
    },
    image: {
      type: "varchar(300)",
      notNull: false,
    },
    rarity: {
      type: "varchar(60)",
      notNull: false,
    },
    boosters: {
      type: "jsonb",
      notNull: true,
      default: "[]",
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

  pgm.createIndex("pocket_cards", ["set_id", "local_id"]);

  pgm.createTable("user_pocket_cards", {
    user_id: {
      type: "uuid",
      notNull: true,
    },
    card_id: {
      type: "varchar(30)",
      notNull: true,
    },
    collected_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("timezone('utc', now())"),
    },
  });

  pgm.createIndex("user_pocket_cards", "card_id");

  pgm.addConstraint("user_pocket_cards", "user_pocket_cards_pkey", {
    primaryKey: ["user_id", "card_id"],
  });
};

export const down = false;
