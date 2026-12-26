// O banco passa a guardar só o SHA-256 do token (models/session.js). Converter
// os tokens atuais (96 caracteres) mantém logado quem já está logado. Os de 64
// já são hash: vieram de logins feitos entre o deploy e esta migration.
export const up = (pgm) => {
  pgm.sql(`
    DELETE FROM sessions WHERE expires_at < NOW();
    UPDATE sessions SET token = encode(sha256(token::bytea), 'hex')
    WHERE LENGTH(token) = 96;
  `);
  pgm.createIndex("sessions", "user_id");
};

export const down = false;
