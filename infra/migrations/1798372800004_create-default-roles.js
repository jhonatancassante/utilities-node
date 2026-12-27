export const up = (pgm) => {
  // Todas as features visíveis até aqui. Quem cadastrar outra por migration deve
  // incluí-la neste perfil na mesma migration. Os IDs são fixos (configs/features.js)
  // porque o código precisa encontrar os dois perfis.
  pgm.sql(`
    INSERT INTO roles (id, name, description, features)
    SELECT
      '9a1f4e36-52c8-4d0b-8e17-c03b7a5d2f64',
      'Administrador geral',
      'Acesso completo: todas as features que podem ser dadas.',
      array_agg(name ORDER BY name)
    FROM features
    WHERE deleted_at IS NULL AND is_visible;
  `);

  // Dado a cada conta na ativação.
  pgm.sql(`
    INSERT INTO roles (id, name, description, features)
    VALUES (
      '5e0d5c1a-7b0e-4c57-9a43-2f6b8d1c9e70',
      'Usuário',
      'Acesso inicial de toda conta ativada.',
      ARRAY[
        'create:session',
        'read:session',
        'update:user',
        'read:pocket_collection',
        'update:pocket_collection',
        'create:character',
        'read:character',
        'update:character',
        'delete:character'
      ]
    );
  `);

  // Quem já tem todas as features protegidas é administrador completo hoje.
  pgm.sql(`
    UPDATE users
    SET
      role_id = '9a1f4e36-52c8-4d0b-8e17-c03b7a5d2f64',
      updated_at = timezone('utc', now())
    WHERE features @> (
      SELECT array_agg(name)
      FROM features
      WHERE is_protected = true AND deleted_at IS NULL
    );
  `);
};

export const down = false;
