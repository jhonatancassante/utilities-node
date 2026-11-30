// Contadores diários de uso, sem dados pessoais: nada de usuário, IP ou
// navegador. Cada linha apenas soma quantas vezes uma ferramenta ou aplicação
// foi aberta em um dia. Sem chaves estrangeiras de propósito: `kind` e `slug`
// são validados em models/usage.js contra os registros de configs/.
export const up = (pgm) => {
  pgm.createTable("usage_daily_counts", {
    day: {
      type: "date",
      notNull: true,
    },
    kind: {
      type: "varchar(20)",
      notNull: true,
    },
    slug: {
      type: "varchar(60)",
      notNull: true,
    },
    total: {
      type: "integer",
      notNull: true,
      default: 0,
    },
  });

  pgm.addConstraint("usage_daily_counts", "usage_daily_counts_pkey", {
    primaryKey: ["day", "kind", "slug"],
  });
};

export const down = false;
