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
        'create:character',
        'Salvar personagens de Tormenta20',
        'Entretenimento',
        'Permite salvar novos personagens de Tormenta20 na própria conta, até o limite de personagens por conta.',
        true,
        false,
        false
      ),
      (
        'read:character',
        'Consultar personagens de Tormenta20',
        'Entretenimento',
        'Permite listar e abrir os próprios personagens salvos de Tormenta20.',
        true,
        false,
        false
      ),
      (
        'update:character',
        'Editar personagens de Tormenta20',
        'Entretenimento',
        'Permite alterar os próprios personagens salvos de Tormenta20.',
        true,
        false,
        false
      ),
      (
        'delete:character',
        'Excluir personagens de Tormenta20',
        'Entretenimento',
        'Permite excluir os próprios personagens salvos de Tormenta20.',
        true,
        false,
        false
      );
  `);
};

export const down = false;
