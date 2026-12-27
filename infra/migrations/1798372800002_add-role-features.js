export const up = (pgm) => {
  pgm.sql(`
    INSERT INTO features (
      name,
      label,
      group_name,
      description,
      is_self_removable,
      is_privileged
    )
    VALUES
      (
        'create:role',
        'Criar perfil de acesso',
        'Perfis de acesso',
        'Permite cadastrar novos perfis de acesso e escolher as features de cada um.',
        true,
        true
      ),
      (
        'update:role',
        'Alterar perfil de acesso',
        'Perfis de acesso',
        'Permite alterar os perfis de acesso. A mudança vale para todos os usuários do perfil de acesso.',
        true,
        true
      ),
      (
        'delete:role',
        'Excluir perfil de acesso',
        'Perfis de acesso',
        'Permite excluir perfis de acesso, retirando-os dos usuários que os possuem.',
        true,
        true
      ),
      (
        'update:user:role',
        'Gerenciar perfil de acesso de usuários',
        'Usuários',
        'Permite dar, trocar e retirar o perfil de acesso de outras contas.',
        true,
        true
      );
  `);
};

export const down = false;
