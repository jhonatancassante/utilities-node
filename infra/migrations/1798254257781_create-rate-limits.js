// Contadores de tentativas por janela de tempo (models/rate-limit.js). A chave é
// um hash: nenhum IP ou e-mail fica gravado.
export const up = (pgm) => {
  pgm.createTable("rate_limits", {
    key: {
      type: "varchar(64)",
      primaryKey: true,
    },
    hits: {
      type: "integer",
      notNull: true,
    },
    expires_at: {
      type: "timestamptz",
      notNull: true,
    },
  });

  pgm.createIndex("rate_limits", "expires_at");
};

export const down = false;
