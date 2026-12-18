// Contador diário de fichas de personagem criadas (assistente concluído), de
// quem tem conta e de quem não tem. Sem usuário, IP ou navegador, e sem chaves
// estrangeiras, como `usage_daily_counts`. O histórico começa com as fichas que
// já estavam salvas, contadas no dia da criação (fuso de São Paulo).
export const up = (pgm) => {
  pgm.createTable("character_daily_counts", {
    day: {
      type: "date",
      primaryKey: true,
    },
    total: {
      type: "integer",
      notNull: true,
      default: 0,
    },
  });

  pgm.sql(`
    INSERT INTO character_daily_counts (day, total)
    SELECT
      (created_at AT TIME ZONE 'America/Sao_Paulo')::date AS day,
      COUNT(*)::int AS total
    FROM characters
    GROUP BY 1
  ;`);
};

export const down = false;
