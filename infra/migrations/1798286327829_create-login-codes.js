// Códigos do login em dois fatores (models/login-code.js). Só o mais recente
// vale, por isso há no máximo uma linha por usuário.
export const up = (pgm) => {
  pgm.createTable("login_codes", {
    user_id: {
      type: "uuid",
      primaryKey: true,
    },
    id: {
      type: "uuid",
      notNull: true,
      unique: true,
    },
    code_hash: {
      type: "varchar(44)",
      notNull: true,
    },
    attempts: {
      type: "integer",
      notNull: true,
      default: 0,
    },
    expires_at: {
      type: "timestamptz",
      notNull: true,
    },
  });
};

export const down = false;
