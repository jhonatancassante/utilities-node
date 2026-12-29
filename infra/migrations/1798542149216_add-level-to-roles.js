// - level: a conta só mexe em quem tem nível menor. O 100 é só do Administrador geral.
// - can_edit_same_level: libera os dados básicos de quem tem o mesmo nível.
// Os perfis já criados pela tela ficam no nível 1 até alguém os ajustar.
export const up = (pgm) => {
  pgm.addColumns("roles", {
    level: {
      type: "integer",
      notNull: true,
      default: 1,
    },
    can_edit_same_level: {
      type: "boolean",
      notNull: true,
      default: false,
    },
  });

  pgm.sql(`
    UPDATE
      roles
    SET
      level = 100,
      updated_at = timezone('utc', now())
    WHERE
      id = '9a1f4e36-52c8-4d0b-8e17-c03b7a5d2f64'
  ;`);

  pgm.addConstraint("roles", "roles_level_check", {
    check: `
      level BETWEEN 1 AND 100
      AND (level = 100) = (id = '9a1f4e36-52c8-4d0b-8e17-c03b7a5d2f64')
    `,
  });
};

export const down = false;
