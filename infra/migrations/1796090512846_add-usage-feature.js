export const up = (pgm) => {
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
    VALUES (
      'read:usage',
      'Consultar uso do site',
      'Sistema',
      'Permite consultar o detalhamento de uso das ferramentas e aplicações por período.',
      true,
      true,
      false
    );
  `);
};

export const down = false;
