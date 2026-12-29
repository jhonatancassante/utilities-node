import {
  attributes,
  type AttributeId,
  type AttributeModifiers,
  type Attributes,
} from "@/features/character-sheet/lib/rules/data/attributes.ts";
import {
  races,
  resolveRaceVariant,
  type RaceSelections,
} from "@/features/character-sheet/lib/rules/data/races.ts";

// Escolhas da raça mais as que ficam fora de `raceSelections` no rascunho.
export type RaceModifierChoices = RaceSelections & {
  flexibleAttributes?: string[];
  openRaces?: boolean;
  openAttributes?: string[];
};

export function convertRollToAttribute(roll: number) {
  if (!Number.isInteger(roll) || roll < 3 || roll > 18) {
    throw new Error("A rolagem deve ser um número inteiro entre 3 e 18.");
  }

  const entry = attributes.rollTable.find(
    ({ minimum, maximum }) => roll >= minimum && roll <= maximum,
  );

  // A tabela cobre todos os valores de 3 a 18.
  return entry!.value;
}

export function validatePointBuy(values?: AttributeModifiers | null) {
  const errors: string[] = [];
  const costs = attributes.pointBuyCosts;
  const attributeValues = attributes.names.map((name) => values?.[name]);

  if (
    Object.keys(values || {}).length !== attributes.names.length ||
    attributes.names.some((name) => !Object.hasOwn(values || {}, name))
  ) {
    errors.push("Informe somente os seis atributos.");
  }

  for (const name of attributes.names) {
    const value = values?.[name];

    if (!Number.isInteger(value) || !Object.hasOwn(costs, value!)) {
      errors.push(`${name}: valor inválido para compra por pontos.`);
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors, pointsSpent: null };
  }

  const negativeAttributes = attributeValues.filter((value) => value === -1);

  if (negativeAttributes.length > 1) {
    errors.push("Apenas um atributo pode ser reduzido para –1.");
  }

  // Sem erros até aqui, todo valor existe na tabela de custos.
  const pointsSpent = attributeValues.reduce<number>(
    (total, value) => total + costs[value!]!,
    0,
  );
  const availablePoints = attributes.pointBuyStartingPoints;

  if (pointsSpent > availablePoints) {
    errors.push("A distribuição ultrapassa os pontos disponíveis.");
  }

  return {
    valid: errors.length === 0,
    errors,
    pointsSpent,
    availablePoints,
    remainingPoints: availablePoints - pointsSpent,
  };
}

// Valores dos modificadores fixos da raça (e do conjunto escolhido, quando há),
// na ordem em que o catálogo os lista. Servem de "vagas" na regra de raças
// abertas (Heróis de Arton, p. 281).
export function getRaceModifierSlots(
  raceId: string,
  choices: RaceModifierChoices = {},
) {
  const race = races[raceId] ? resolveRaceVariant(raceId, choices) : undefined;

  if (!race) {
    return [];
  }

  const slots = Object.values(race.attributeModifiers || {});
  const selectedSet =
    race.alternativeAttributeSets?.[(choices.lineage || choices.attributeSet)!];

  return [...slots, ...Object.values(selectedSet || {})];
}

// Raças abertas: cada modificador racial vai para o atributo que o jogador
// escolher, no máximo um por atributo.
function applyOpenRaceModifiers(
  result: Record<string, number>,
  slots: number[],
  assignedAttributes: string[] = [],
) {
  if (assignedAttributes.length !== slots.length) {
    throw new Error(
      "Distribua os modificadores raciais abertos: um atributo para cada modificador.",
    );
  }

  if (
    assignedAttributes.some(
      (attribute) =>
        !(attributes.names as readonly string[]).includes(attribute),
    )
  ) {
    throw new Error(
      "Distribua os modificadores raciais abertos: escolha um atributo para cada modificador.",
    );
  }

  if (new Set(assignedAttributes).size !== assignedAttributes.length) {
    throw new Error(
      "Distribua os modificadores raciais abertos: não aplique dois modificadores no mesmo atributo.",
    );
  }

  slots.forEach((modifier, index) => {
    // As duas listas têm o mesmo tamanho (conferido acima).
    const attribute = assignedAttributes[index]!;

    result[attribute] = (result[attribute] || 0) + modifier;
  });
}

export function applyRaceModifiers(
  baseAttributes: Attributes,
  raceId: string,
  choices: RaceModifierChoices = {},
): Attributes {
  const race = races[raceId] ? resolveRaceVariant(raceId, choices) : undefined;

  if (!race) {
    throw new Error(`Raça não encontrada: ${raceId}.`);
  }

  // Os ids de atributo vêm das escolhas do jogador, conferidas a cada passo.
  const result: Record<string, number> = { ...baseAttributes };
  const openSlots = choices.openRaces
    ? getRaceModifierSlots(raceId, choices)
    : null;

  if (openSlots) {
    if (
      race.alternativeAttributeSets &&
      !race.alternativeAttributeSets[(choices.lineage || choices.attributeSet)!]
    ) {
      throw new Error("Escolha uma opção válida de modificadores raciais.");
    }

    if (openSlots.length > 0) {
      applyOpenRaceModifiers(result, openSlots, choices.openAttributes);
    }
  } else {
    for (const [attribute, modifier] of Object.entries(
      race.attributeModifiers || {},
    )) {
      result[attribute] = (result[attribute] || 0) + modifier;
    }
  }

  const { flexibleBonuses } = race;

  if (flexibleBonuses) {
    const selected = choices.flexibleAttributes || [];

    // Algumas raças permitem +2 em um único atributo no lugar de +1 em vários.
    const { allowSingleDouble = false } = flexibleBonuses;
    const validCounts = allowSingleDouble
      ? [1, flexibleBonuses.count]
      : [flexibleBonuses.count];

    if (!validCounts.includes(selected.length)) {
      throw new Error(
        allowSingleDouble
          ? `Escolha ${flexibleBonuses.count} atributos (+1 em cada) ou 1 atributo (+2) para o bônus racial.`
          : `Escolha ${flexibleBonuses.count} atributos para o bônus racial.`,
      );
    }

    if (new Set(selected).size !== selected.length) {
      throw new Error("Os atributos escolhidos devem ser diferentes.");
    }

    if (
      selected.some(
        (attribute) =>
          !(flexibleBonuses.allowedAttributes as string[]).includes(attribute),
      )
    ) {
      throw new Error("A raça não permite um dos atributos escolhidos.");
    }

    const bonus = allowSingleDouble && selected.length === 1 ? 2 : 1;

    for (const attribute of selected) {
      result[attribute] = (result[attribute] || 0) + bonus;
    }
  }

  if (race.alternativeAttributeSets && !openSlots) {
    const selectedSet =
      race.alternativeAttributeSets[(choices.lineage || choices.attributeSet)!];

    if (!selectedSet) {
      throw new Error("Escolha uma opção válida de modificadores raciais.");
    }

    for (const [attribute, modifier] of Object.entries(selectedSet)) {
      result[attribute] = (result[attribute] || 0) + modifier;
    }
  }

  // Duende animal: +1 em um atributo a escolha (Heróis de Arton, p. 9).
  if (
    raceId === "duende" &&
    choices.duendeNature === "animal" &&
    (attributes.names as readonly string[]).includes(choices.animalAttribute!)
  ) {
    result[choices.animalAttribute!] =
      (result[choices.animalAttribute!] || 0) + 1;
  }

  // Herança de Al-Gazara (suraggel): +1 no atributo sorteado.
  const randomAttribute = choices.heritageOptions?.attribute;

  if (
    raceId === "suraggel" &&
    choices.heritage === "al-gazara" &&
    (attributes.names as readonly string[]).includes(randomAttribute!)
  ) {
    result[randomAttribute!] = (result[randomAttribute!] || 0) + 1;
  }

  return result as Attributes;
}

export function validateRolledAttributes(values?: AttributeModifiers | null) {
  const errors: string[] = [];
  const attributeValues = attributes.names.map((name) => values?.[name]);
  const allowedValues = new Set(attributes.rollTable.map(({ value }) => value));

  if (
    Object.keys(values || {}).length !== attributes.names.length ||
    attributes.names.some((name) => !Object.hasOwn(values || {}, name))
  ) {
    errors.push("Informe os seis atributos.");
  }

  if (attributeValues.some((value) => !allowedValues.has(value!))) {
    errors.push(
      "Os atributos devem corresponder aos resultados da tabela de rolagem.",
    );
  }

  const total = attributeValues.reduce<number>(
    (sum, value) => sum + (Number.isInteger(value) ? value! : 0),
    0,
  );

  if (errors.length === 0 && total < 6) {
    errors.push(
      "A soma dos atributos deve ser pelo menos 6. Role novamente o menor resultado.",
    );
  }

  return {
    valid: errors.length === 0,
    errors,
    total: errors.length === 0 ? total : null,
  };
}

// Método Khalmyr (Heróis de Arton, p. 281): os seis valores fixos 3, 3, 2, 1, 0
// e –1 são distribuídos entre os atributos, cada um usado uma única vez.
export function validateKhalmyrAttributes(values?: AttributeModifiers | null) {
  const errors: string[] = [];
  const received = attributes.names
    .map((name) => values?.[name])
    .sort((first, second) => second! - first!);
  const expected = [...attributes.khalmyrValues].sort(
    (first, second) => second - first,
  );

  if (
    Object.keys(values || {}).length !== attributes.names.length ||
    attributes.names.some((name) => !Object.hasOwn(values || {}, name))
  ) {
    errors.push("Informe os seis atributos.");
  } else if (received.some((value, index) => value !== expected[index])) {
    errors.push(
      "Distribuição Khalmyr: use exatamente os valores 3, 3, 2, 1, 0 e –1, cada um em um atributo.",
    );
  }

  return { valid: errors.length === 0, errors };
}

// Ponto de partida do método Khalmyr: todos os atributos em 0, para o
// jogador distribuir os valores onde quiser. O 0 não se esgota; os demais
// valores só podem ser usados na quantidade que o método dá.
export const KHALMYR_DEFAULT_ASSIGNMENT = Object.freeze(
  Object.fromEntries(attributes.names.map((name) => [name, 0])) as Attributes,
);

// Uma distribuição válida de exemplo (3, 3, 2, 1, 0 e –1 na ordem dos
// atributos), usada em testes e como referência.
export const KHALMYR_EXAMPLE_ASSIGNMENT = Object.freeze(
  Object.fromEntries(
    attributes.names.map((name, index) => [
      name,
      attributes.khalmyrValues[index],
    ]),
  ) as Attributes,
);

// Quantas vezes `value` ainda pode ser usado, sem contar o atributo
// `ignoredAttribute` (que está sendo editado). O 0 nunca se esgota.
function countAvailableKhalmyrValue(
  baseAttributes: AttributeModifiers,
  value: number,
  ignoredAttribute: string,
) {
  if (value === 0) {
    return Infinity;
  }

  const total = attributes.khalmyrValues.filter(
    (candidate) => candidate === value,
  ).length;
  const used = attributes.names.filter(
    (name) => name !== ignoredAttribute && baseAttributes[name] === value,
  ).length;

  return total - used;
}

// Valores que o atributo pode receber agora: o 0, o valor que já tem e os que
// ainda sobram na distribuição, do maior para o menor.
export function getKhalmyrAvailableValues(
  baseAttributes: AttributeModifiers,
  attribute: string,
) {
  return [...new Set(attributes.khalmyrValues)]
    .filter(
      (value) =>
        countAvailableKhalmyrValue(baseAttributes, value, attribute) > 0,
    )
    .sort((first, second) => second - first);
}

// Valores ainda não distribuídos (ex.: [3, 1]), exceto o 0, que o jogador
// pode deixar em qualquer atributo restante.
export function getKhalmyrRemainingValues(
  baseAttributes?: AttributeModifiers | null,
) {
  const remaining = [...attributes.khalmyrValues].filter(
    (value) => value !== 0,
  );

  for (const name of attributes.names) {
    const index = remaining.indexOf(baseAttributes?.[name] as number);

    if (baseAttributes?.[name] !== 0 && index !== -1) {
      remaining.splice(index, 1);
    }
  }

  return remaining.sort((first, second) => second - first);
}

// Atribui `value` a `attribute` no método Khalmyr. Só aceita valores do método
// e que ainda estejam disponíveis; o 0 pode ser repetido para redistribuir.
export function assignKhalmyrValue(
  baseAttributes: Attributes,
  attribute: AttributeId,
  value: number,
): Attributes {
  if (
    !attributes.khalmyrValues.includes(value) ||
    baseAttributes[attribute] === value ||
    countAvailableKhalmyrValue(baseAttributes, value, attribute) <= 0
  ) {
    return baseAttributes;
  }

  return { ...baseAttributes, [attribute]: value };
}
