// O catálogo salvo só é buscado de novo depois de 1 dia. Envelhecer as datas faz
// a próxima visita já trazer as cartas shiny separadas e os pacotes corrigidos.
// As cartas marcadas pelos usuários não são tocadas.
export const up = (pgm) => {
  pgm.sql(`
    UPDATE pocket_sets
    SET updated_at = updated_at - interval '2 days',
        cards_synced_at = cards_synced_at - interval '2 days';
  `);
};

export const down = false;
