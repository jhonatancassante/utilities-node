// Cada conta tem no máximo um perfil de acesso. `users.features` continua guardando só as
// features avulsas; as do perfil de acesso são somadas na leitura (models/user.js).
export const up = (pgm) => {
  pgm.addColumn("users", {
    role_id: {
      type: "uuid",
      notNull: false,
    },
  });
};

export const down = false;
