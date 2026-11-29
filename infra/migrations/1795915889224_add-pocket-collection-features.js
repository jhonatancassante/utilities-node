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
    VALUES
      (
        'read:pocket_collection',
        'Acessar coleção do Pokémon TCG Pocket',
        'Entretenimento',
        'Permite acessar o rastreador de cartas do Pokémon TCG Pocket e consultar a própria coleção.',
        true,
        false,
        false
      ),
      (
        'update:pocket_collection',
        'Marcar cartas do Pokémon TCG Pocket',
        'Entretenimento',
        'Permite marcar e desmarcar cartas como obtidas na própria coleção do Pokémon TCG Pocket.',
        true,
        false,
        false
      );
  `);
};

export const down = false;
