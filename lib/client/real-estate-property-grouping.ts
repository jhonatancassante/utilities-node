type GroupedProperty = {
  ctm?: unknown;
  grouping?: unknown;
  physical_registration?: unknown;
};

export default function getGroupingIssues<Item extends GroupedProperty>(
  records: Item[],
) {
  const groups = new Map<string, Item[]>();

  records.forEach((record) => {
    const ctm = String(record.ctm ?? "").replace(/[^0-9]/g, "");
    if (!groups.has(ctm)) {
      groups.set(ctm, []);
    }
    groups.get(ctm)!.push(record);
  });

  return Array.from(groups.entries())
    .map(([ctm, properties]) => {
      const issues: string[] = [];
      const hasIndividual = properties.some(
        (property) => property.grouping === "I",
      );
      const hasEnglobed = properties.some((property) =>
        ["P", "A"].includes(String(property.grouping)),
      );
      const principals = properties.filter(
        (property) => property.grouping === "P",
      );

      if (
        properties.some(
          (property) => !["I", "P", "A"].includes(String(property.grouping)),
        )
      ) {
        issues.push("Há cadastro com classificação diferente de I, P ou A.");
      }
      if (hasIndividual && hasEnglobed) {
        issues.push(
          "O CTM mistura cadastros individuais (I) com cadastros englobados (P/A).",
        );
      }
      if (hasEnglobed) {
        if (principals.length !== 1) {
          issues.push(
            "O conjunto deve possuir exatamente um cadastro principal (P).",
          );
        }
        properties.forEach((property) => {
          const isMainRegistration = String(
            property.physical_registration ?? "",
          )
            .trim()
            .endsWith(".01");
          if (isMainRegistration && property.grouping === "A") {
            issues.push(
              "O cadastro terminado em .01 não pode estar classificado como agregado (A).",
            );
          }
          if (!isMainRegistration && property.grouping === "P") {
            issues.push(
              "Somente o cadastro terminado em .01 pode ser principal (P).",
            );
          }
        });
      }

      return { ctm, properties, issues: Array.from(new Set(issues)) };
    })
    .filter((group) => group.issues.length > 0);
}

// Na revisão, cada cadastro é a posição dele no arquivo: o ID físico pode se repetir.
export function getPositionsToReview<Item extends GroupedProperty>(
  records: Item[],
) {
  const positions = new Map(records.map((record, index) => [record, index]));
  return getGroupingIssues(records).flatMap(({ properties }) =>
    properties.map((property) => positions.get(property)!),
  );
}

export function changeGrouping<Item extends GroupedProperty>(
  records: Item[],
  positions: number[],
  grouping: string,
) {
  const changed = new Set(positions);
  return records.map((record, index) =>
    changed.has(index) ? { ...record, grouping } : record,
  );
}
