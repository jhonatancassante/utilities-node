// Só usuários com esta feature usam o conversor de arquivos para Markdown. Ela
// não é concedida automaticamente: a administração a atribui a quem precisa.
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
      'create:markdown_conversion',
      'Converter arquivos para Markdown',
      'Ferramentas',
      'Permite usar o conversor de arquivos para Markdown, até o limite de tamanho por arquivo e a cota mensal compartilhada.',
      true,
      false,
      false
    );
  `);
};

export const down = false;
