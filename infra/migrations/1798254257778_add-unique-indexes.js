// O código compara e-mail e nome de usuário sem diferenciar maiúsculas; estes
// índices garantem a mesma regra no banco, mesmo em pedidos simultâneos, e
// aceleram o login. Se já houver duplicatas, a migration falha sem alterar nada
// e o erro mostra qual valor se repete (consultas em docs/desenvolvimento.md).
export const up = (pgm) => {
  pgm.sql(`
    CREATE UNIQUE INDEX users_lower_username_key ON users (LOWER(username));
    CREATE UNIQUE INDEX users_lower_email_key ON users (LOWER(email));
    CREATE UNIQUE INDEX assessed_values_year_key
      ON assessed_values (year)
      WHERE deleted_at IS NULL;
  `);
};

export const down = false;
