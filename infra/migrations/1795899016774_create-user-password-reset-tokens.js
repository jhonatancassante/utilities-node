export const up = (pgm) => {
  pgm.createTable("user_password_reset_tokens", {
    id: {
      type: "uuid",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },
    used_at: {
      type: "timestamptz",
      notNull: false,
    },
    user_id: {
      type: "uuid",
      notNull: true,
    },
    expires_at: {
      type: "timestamptz",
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
  });

  pgm.createIndex("user_password_reset_tokens", "user_id");

  pgm.sql(`
    INSERT INTO features (
      name,
      label,
      group_name,
      description,
      is_self_removable,
      is_privileged,
      is_protected
    )
    VALUES
      (
        'create:password_reset',
        'Solicitar recuperação de senha',
        'Recuperação de senha',
        'Permite solicitar o envio do link de recuperação de senha por e-mail.',
        true,
        false,
        false
      ),
      (
        'update:password_reset',
        'Redefinir senha por token',
        'Recuperação de senha',
        'Permite definir uma nova senha utilizando o token enviado por e-mail.',
        true,
        false,
        false
      );
  `);
};

export const down = false;
