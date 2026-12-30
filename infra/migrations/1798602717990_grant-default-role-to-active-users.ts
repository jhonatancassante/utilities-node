import type { MigrationBuilder } from "node-pg-migrate";

// Conta ativada antes do perfil de acesso "Usuário" ficou sem perfil. Ela passa a
// ficar como a que é ativada hoje (models/activation.ts): com o perfil, as três
// features essenciais avulsas e, avulsas, só as que o perfil não dá. A conta que não
// tem `create:session` ainda não foi ativada, ou perdeu o acesso: não recebe nada.
export const up = (pgm: MigrationBuilder) => {
  pgm.sql(`
    UPDATE
      users
    SET
      role_id = roles.id,
      features = ARRAY['create:session', 'read:session', 'update:user']::varchar[] || ARRAY(
        SELECT
          standalone.name
        FROM
          unnest(users.features) WITH ORDINALITY AS standalone (name, position)
        WHERE
          standalone.name <> ALL (roles.features)
        ORDER BY
          standalone.position
      ),
      updated_at = timezone('utc', now())
    FROM
      roles
    WHERE
      roles.id = '5e0d5c1a-7b0e-4c57-9a43-2f6b8d1c9e70'
      AND users.role_id IS NULL
      AND 'create:session' = ANY (users.features)
  ;`);
};

export const down = false;
