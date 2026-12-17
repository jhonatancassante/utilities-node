// Todo usuário ativado passa a receber, ao ativar a conta, as features do
// Pokémon TCG Pocket e dos personagens de Tormenta20 (models/activation.js).
// Esta migration dá as mesmas features a quem já estava ativado e ainda não as
// tem. "Ativado" significa ter `create:session`; contas pendentes de ativação
// não recebem nada.
export const up = (pgm) => {
  pgm.sql(`
    UPDATE users
    SET
      features = features || ARRAY(
        SELECT feature
        FROM unnest(ARRAY[
          'read:pocket_collection',
          'update:pocket_collection',
          'create:character',
          'read:character',
          'update:character',
          'delete:character'
        ]::varchar[]) AS feature
        WHERE feature <> ALL(users.features)
      ),
      updated_at = timezone('utc', now())
    WHERE
      'create:session' = ANY(features)
      AND NOT (features @> ARRAY[
        'read:pocket_collection',
        'update:pocket_collection',
        'create:character',
        'read:character',
        'update:character',
        'delete:character'
      ]::varchar[]);
  `);
};

export const down = false;
