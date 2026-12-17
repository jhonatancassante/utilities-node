// Consumo mensal do conversor de arquivos para Markdown. Uma linha por mês
// (primeiro dia do mês no fuso de São Paulo) com o total de bytes reservados e
// de arquivos enviados; sem dados pessoais. A cota renova sozinha porque o mês
// seguinte passa a usar outra linha. Os limites ficam em configs/markitdown.js.
export const up = (pgm) => {
  pgm.createTable("markitdown_monthly_usage", {
    month: {
      type: "date",
      primaryKey: true,
    },
    bytes_used: {
      type: "bigint",
      notNull: true,
      default: 0,
    },
    files_count: {
      type: "integer",
      notNull: true,
      default: 0,
    },
  });
};

export const down = false;
