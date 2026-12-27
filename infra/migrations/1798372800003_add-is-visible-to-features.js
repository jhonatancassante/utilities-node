// Features sem uso para quem administra: as do visitante e do cadastro, que o
// site dá sozinho, e as que só escolhem os campos da resposta.
const HIDDEN_FEATURES = [
  "create:user",
  "read:activation_token",
  "create:password_reset",
  "update:password_reset",
  "read:user",
  "read:user:self",
  "read:status",
];

export const up = (pgm) => {
  pgm.addColumn("features", {
    is_visible: {
      type: "boolean",
      notNull: true,
      default: true,
      comment: "Aparece ao dar features a um usuário ou perfil de acesso.",
    },
  });

  pgm.sql(`
    UPDATE features
    SET is_visible = false, updated_at = timezone('utc', now())
    WHERE name IN ('${HIDDEN_FEATURES.join("','")}');
  `);
};

export const down = false;
