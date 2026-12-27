import database from "@/infra/database.js";
import { ValidationError } from "@/infra/errors.js";

// O catálogo muda só por migration. As ocultas (`is_visible = false`) não podem
// ser dadas pela administração.
async function findAllVisible() {
  const visibleFeatures = await runSelectQuery();

  return visibleFeatures;

  async function runSelectQuery() {
    const results = await database.query({
      text: `
        SELECT
          id,
          name,
          label,
          group_name,
          description,
          is_self_removable,
          is_privileged
        FROM
          features
        WHERE
          deleted_at IS NULL
          AND is_visible
        ORDER BY
          group_name,
          label,
          name
      ;`,
    });

    return results.rows;
  }
}

// Devolve a lista a gravar: os nomes escolhidos, sem repetir, e as ocultas que
// já estavam em `currentNames`, que a tela não mostra e não podem se perder.
async function resolveSelection(names, currentNames = []) {
  const visibleNames = await runSelectQuery([...names, ...currentNames]);
  const hiddenNames = currentNames.filter(
    (name) => !visibleNames.includes(name),
  );
  const selection = [...new Set([...names, ...hiddenNames])];
  const invalidNames = selection.filter(
    (name) => !visibleNames.includes(name) && !hiddenNames.includes(name),
  );

  if (invalidNames.length > 0) {
    throw new ValidationError({
      message: `As features a seguir não existem ou não podem ser dadas pela administração: ${invalidNames.join(", ")}.`,
      action: "Selecione apenas features da lista.",
    });
  }

  return selection;

  async function runSelectQuery(names) {
    const results = await database.query({
      text: `
        SELECT
          name
        FROM
          features
        WHERE
          name = ANY($1)
          AND is_visible
          AND deleted_at IS NULL
      ;`,
      values: [names],
    });

    return results.rows.map((item) => item.name);
  }
}

const feature = { findAllVisible, resolveSelection };

export default feature;
