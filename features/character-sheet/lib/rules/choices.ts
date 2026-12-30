import type {
  AttributeId,
  AttributeModifiers,
} from "@/features/character-sheet/lib/rules/data/attributes.ts";
import { classes as classesById } from "@/features/character-sheet/lib/rules/data/classes.ts";
import { createIssues, type Issue } from "./issues.ts";
import { validateSuraggelHeritage } from "./suraggel-heritage.ts";
import {
  deities as deitiesById,
  type Deity,
} from "@/features/character-sheet/lib/rules/data/deities.ts";
import { generalPowers as generalPowersById } from "@/features/character-sheet/lib/rules/data/general-powers.ts";
import {
  origins,
  type Origin,
} from "@/features/character-sheet/lib/rules/data/origins.ts";
import type { OriginSelections } from "./creation-draft.ts";
import { getExpectedOriginPowers, getOriginSkills } from "./origin-effects.ts";
import { racePowers } from "@/features/character-sheet/lib/rules/data/race-powers.ts";
import {
  races as racesById,
  resolveRaceVariant,
  type PosthumousMemory,
  type Race,
  type RaceSelections,
} from "@/features/character-sheet/lib/rules/data/races.ts";
import {
  getRacePowerMissingRequirements,
  validateRacePowerOptions,
} from "./race-powers.ts";
import { skills as skillsById } from "@/features/character-sheet/lib/rules/data/skills.ts";
import { spells as spellsCatalog } from "@/features/character-sheet/lib/rules/data/spells/index.ts";
import { tormentaPowers as tormentaPowersById } from "@/features/character-sheet/lib/rules/data/tormenta-powers.ts";
import { distinctionPowers as distinctionPowersById } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Pré-requisito de um poder ou distinção. Cada um usa só alguns campos; `all`
// e `any` juntam outros requisitos.
export type Requirement = {
  all?: Requirement[];
  any?: Requirement[];
  attribute?: AttributeId;
  minimum?: number;
  attributeMaximum?: AttributeId;
  maximum?: number;
  power?: string;
  powerCategory?: string;
  minPowers?: number;
  minGrantedPowers?: number;
  trainedSkill?: string;
  proficiency?: string;
  minLevel?: number;
  classId?: string;
  minClassLevel?: number;
  classFeature?: string;
  classPath?: { classId: string; paths: string[] };
  spell?: string;
  spellCircle?: number;
  races?: string[];
  notRaces?: string[];
  raceChoice?: { key: string; values: string[] };
  deity?: string;
  hasDeity?: boolean;
  divineStatus?: number;
  divineNature?: string[];
  specialGroup?: string;
  distinction?: string;
  distinctionId?: string;
  distinctionPowers?: number;
};

// O que os pré-requisitos consultam do personagem.
export type RequirementCharacter = {
  raceId?: string | null;
  raceChoices?: RaceSelections;
  level?: number;
  classIds?: string[];
  classLevels?: Record<string, number>;
  classPaths?: Record<string, string | undefined>;
  classFeatures?: string[];
  attributes?: AttributeModifiers | null;
  trainedSkills?: string[];
  proficiencies?: string[];
  maximumSpellCircle?: number;
  knownSpellIds?: string[];
  powers?: string[];
  tormentaPowers?: string[];
  grantedPowers?: string[];
  deity?: string | null;
  divineStatus?: number;
  divineNature?: string | null;
  distinctionIds?: string[];
  specialDevoteeGroup?: string;
};

// Opção com pré-requisitos (poder, magia...).
type SelectableOption = {
  id: string;
  repeatable?: boolean;
  mutuallyExclusiveWith?: string[];
  requirements?: Requirement;
};

// Regra da magia que a fonte de energia sagrada do golem pede.
type SacredSpellRule = { circle: number; type: string };

type OptionCharacter = RequirementCharacter & { selections?: string[] };

function describeMissingRequirement(requirement: Requirement) {
  if (requirement.specialGroup) {
    return `povo ${requirement.specialGroup}`;
  }

  if (requirement.classPath) {
    return `caminho ${requirement.classPath.classId}: ${requirement.classPath.paths.join(" ou ")}`;
  }

  if (requirement.races) {
    return `raça ${requirement.races.join(" ou ")}`;
  }

  if (requirement.notRaces) {
    return `raça diferente de ${requirement.notRaces.join(" ou ")}`;
  }

  if (requirement.raceChoice) {
    return `${requirement.raceChoice.key} ${requirement.raceChoice.values.join(" ou ")}`;
  }

  if (requirement.attributeMaximum) {
    return `${requirement.attributeMaximum} ${requirement.maximum} ou menor`;
  }

  if (requirement.divineStatus) {
    return `status divino ${requirement.divineStatus}`;
  }

  if (requirement.divineNature) {
    return `natureza divina ${requirement.divineNature.join(" ou ")}`;
  }

  if (requirement.distinction) {
    return `distinção ${requirement.distinction}`;
  }

  if (requirement.distinctionPowers) {
    return `${requirement.distinctionPowers} poderes da distinção ${requirement.distinctionId}`;
  }

  if (requirement.minGrantedPowers) {
    return `${requirement.minGrantedPowers} poderes concedidos`;
  }

  if (requirement.hasDeity) {
    return "devoção a uma divindade";
  }

  if (requirement.powerCategory) {
    return `${requirement.minimum} poderes de ${requirement.powerCategory}`;
  }

  if (requirement.spell) {
    return `magia ${requirement.spell}`;
  }

  if (requirement.minLevel) {
    return `nível de personagem ${requirement.minLevel}`;
  }

  if (requirement.minClassLevel) {
    return `nível ${requirement.minClassLevel} na classe ${requirement.classId}`;
  }

  if (requirement.attribute) {
    return `${requirement.attribute} ${requirement.minimum}`;
  }

  if (requirement.power) {
    return `poder ${requirement.power}`;
  }

  if (requirement.trainedSkill) {
    return `treinamento em ${requirement.trainedSkill}`;
  }

  if (requirement.proficiency === "chosen-weapon") {
    return "proficiência com a arma escolhida";
  }

  if (requirement.proficiency) {
    return `proficiência: ${requirement.proficiency}`;
  }

  if (requirement.deity) {
    return `devoção a ${requirement.deity}`;
  }

  if (requirement.classId) {
    return `classe ${requirement.classId}`;
  }

  if (requirement.classFeature) {
    return `habilidade de classe ${requirement.classFeature}`;
  }

  if (requirement.spellCircle) {
    return `capacidade de lançar magias de ${requirement.spellCircle}º círculo`;
  }

  if (requirement.minPowers) {
    return `${requirement.minPowers} poderes da Tormenta`;
  }

  return "outro requisito";
}

// Os campos do personagem podem faltar: `includes` recebe o vazio, não o acha na
// lista, e o requisito fica pendente (daí os `as string`).
function evaluateSingleRequirement(
  requirement: Requirement,
  character: RequirementCharacter,
): string[] {
  if (requirement.all) {
    return requirement.all.flatMap((item) =>
      evaluateSingleRequirement(item, character),
    );
  }

  if (requirement.any) {
    const alternatives = requirement.any.map((item) =>
      evaluateSingleRequirement(item, character),
    );
    return alternatives.some((missing) => missing.length === 0)
      ? []
      : [
          `um dos seguintes requisitos: ${alternatives.map((items) => items.join(", ")).join(" ou ")}`,
        ];
  }

  if (
    requirement.specialGroup &&
    character.specialDevoteeGroup !== requirement.specialGroup
  ) {
    return [describeMissingRequirement(requirement)];
  }

  if (
    requirement.classPath &&
    !requirement.classPath.paths.includes(
      character.classPaths?.[requirement.classPath.classId] as string,
    )
  ) {
    return [describeMissingRequirement(requirement)];
  }

  if (
    requirement.races &&
    !requirement.races.includes(character.raceId as string)
  ) {
    return [describeMissingRequirement(requirement)];
  }

  if (
    requirement.notRaces &&
    requirement.notRaces.includes(character.raceId as string)
  ) {
    return [describeMissingRequirement(requirement)];
  }

  if (
    requirement.raceChoice &&
    !requirement.raceChoice.values.includes(
      character.raceChoices?.[requirement.raceChoice.key] as string,
    )
  ) {
    return [describeMissingRequirement(requirement)];
  }

  if (
    requirement.attributeMaximum &&
    (character.attributes?.[requirement.attributeMaximum] ?? 0) >
      // Vem sempre junto de `attributeMaximum`.
      requirement.maximum!
  ) {
    return [describeMissingRequirement(requirement)];
  }

  if (requirement.minLevel && (character.level || 1) < requirement.minLevel) {
    return [describeMissingRequirement(requirement)];
  }

  if (
    requirement.minClassLevel &&
    (character.classLevels?.[requirement.classId!] || 0) <
      requirement.minClassLevel
  ) {
    return [describeMissingRequirement(requirement)];
  }

  if (
    requirement.attribute &&
    (character.attributes?.[requirement.attribute] || 0) < requirement.minimum!
  ) {
    return [describeMissingRequirement(requirement)];
  }

  if (
    requirement.distinction &&
    !(character.distinctionIds || []).includes(requirement.distinction)
  ) {
    return [describeMissingRequirement(requirement)];
  }

  if ((character.divineStatus || 0) < (requirement.divineStatus || 0)) {
    return [describeMissingRequirement(requirement)];
  }

  if (
    requirement.divineNature &&
    !requirement.divineNature.includes(character.divineNature as string)
  ) {
    return [describeMissingRequirement(requirement)];
  }

  if (requirement.distinctionPowers) {
    const owned = (character.powers || []).filter(
      (powerId) =>
        distinctionPowersById[powerId]?.distinctionId ===
        requirement.distinctionId,
    ).length;
    if (owned < requirement.distinctionPowers) {
      return [describeMissingRequirement(requirement)];
    }
  }

  if (
    requirement.minGrantedPowers &&
    new Set(character.grantedPowers || []).size < requirement.minGrantedPowers
  ) {
    return [describeMissingRequirement(requirement)];
  }

  if (requirement.hasDeity && !character.deity) {
    return [describeMissingRequirement(requirement)];
  }

  if (requirement.powerCategory) {
    const owned = (character.powers || []).filter(
      (powerId) =>
        generalPowersById[powerId]?.category === requirement.powerCategory,
    ).length;
    if (owned < (requirement.minimum || 1)) {
      return [describeMissingRequirement(requirement)];
    }
  }

  if (
    requirement.spell &&
    !(character.knownSpellIds || []).includes(requirement.spell)
  ) {
    return [describeMissingRequirement(requirement)];
  }

  const selectedPowerIds = [
    ...(character.powers || []),
    ...(character.tormentaPowers || []),
    ...(character.grantedPowers || []),
  ];

  if (requirement.power && !selectedPowerIds.includes(requirement.power)) {
    return [describeMissingRequirement(requirement)];
  }

  if (
    requirement.trainedSkill &&
    !(character.trainedSkills || []).includes(requirement.trainedSkill)
  ) {
    return [describeMissingRequirement(requirement)];
  }

  if (requirement.proficiency === "chosen-weapon") {
    const weaponProficiencies = [
      "simple-weapons",
      "stone-axe-weapons",
      "martial-weapons",
      "exotic-weapons",
      "firearms",
    ];
    if (
      !(character.proficiencies || []).some((proficiency) =>
        weaponProficiencies.includes(proficiency),
      )
    ) {
      return [describeMissingRequirement(requirement)];
    }
  } else if (
    requirement.proficiency &&
    !(character.proficiencies || []).includes(requirement.proficiency)
  ) {
    return [describeMissingRequirement(requirement)];
  }

  if (requirement.deity && character.deity !== requirement.deity) {
    return [describeMissingRequirement(requirement)];
  }

  if (
    requirement.classId &&
    ![
      ...(character.classIds || []),
      ...Object.keys(character.classLevels || {}),
    ].includes(requirement.classId)
  ) {
    return [describeMissingRequirement(requirement)];
  }

  if (
    requirement.classFeature &&
    !(character.classFeatures || []).includes(requirement.classFeature)
  ) {
    return [describeMissingRequirement(requirement)];
  }

  if (
    requirement.spellCircle &&
    (character.maximumSpellCircle || 0) < requirement.spellCircle
  ) {
    return [describeMissingRequirement(requirement)];
  }

  if (requirement.minPowers) {
    const tormentaPowerIds = new Set(Object.keys(tormentaPowersById));
    const selectedTormentaPowers = new Set(
      [...(character.powers || []), ...(character.tormentaPowers || [])].filter(
        (powerId) => tormentaPowerIds.has(powerId),
      ),
    );

    if (selectedTormentaPowers.size < requirement.minPowers) {
      return [describeMissingRequirement(requirement)];
    }
  }

  return [];
}

export function evaluateRequirements(
  requirements: Requirement = {},
  character: RequirementCharacter = {},
) {
  const missing = evaluateSingleRequirement(requirements, character);

  return {
    eligible: missing.length === 0,
    missing,
  };
}

export function getAvailableOptions<Option extends SelectableOption>(
  options: readonly Option[],
  character: OptionCharacter,
) {
  const selectedPowerIds = new Set([
    ...(character.powers || []),
    ...(character.grantedPowers || []),
    ...(character.tormentaPowers || []),
    ...(character.selections || []),
  ]);

  return options.filter((option) => {
    const alreadySelected =
      (character.selections || []).includes(option.id) ||
      selectedPowerIds.has(option.id);
    const conflictsWithSelected = (option.mutuallyExclusiveWith || []).some(
      (powerId) => selectedPowerIds.has(powerId),
    );

    return (
      (option.repeatable || !alreadySelected) &&
      !conflictsWithSelected &&
      evaluateRequirements(option.requirements, character).eligible
    );
  });
}

export function hasMutuallyExclusiveSelections(
  selectedIds: readonly string[],
  options: readonly SelectableOption[],
) {
  const selectedIdSet = new Set(selectedIds);
  const optionById = new Map(options.map((option) => [option.id, option]));

  return selectedIds.some((id) =>
    (optionById.get(id)?.mutuallyExclusiveWith || []).some((conflictId) =>
      selectedIdSet.has(conflictId),
    ),
  );
}

type ChoiceInput = {
  options: readonly SelectableOption[];
  selectedIds: string[];
  character: OptionCharacter;
  minimum?: number;
  maximum?: number;
};

export function resolveChoice({
  options,
  selectedIds,
  character,
  minimum = 1,
  maximum = 1,
}: ChoiceInput) {
  if (!Array.isArray(selectedIds)) {
    return { valid: false, errors: ["Selecione opções válidas."] };
  }

  const availableOptions = getAvailableOptions(options, character);
  const optionById = new Map(
    availableOptions.map((option) => [option.id, option]),
  );
  const errors: string[] = [];

  if (selectedIds.length < minimum || selectedIds.length > maximum) {
    errors.push(`Escolha entre ${minimum} e ${maximum} opção(ões).`);
  }

  if (
    selectedIds.some((id, index) => {
      if (selectedIds.indexOf(id) === index) {
        return false;
      }
      return !optionById.get(id)?.repeatable;
    })
  ) {
    errors.push("Não é permitido selecionar a mesma opção mais de uma vez.");
  }

  if (selectedIds.some((id) => !optionById.has(id))) {
    errors.push("Uma ou mais opções não atendem aos requisitos.");
  }

  if (hasMutuallyExclusiveSelections(selectedIds, options)) {
    errors.push("Não é possível escolher poderes mutuamente exclusivos.");
  }

  return {
    valid: errors.length === 0,
    errors,
    selected: errors.length === 0 ? selectedIds : [],
  };
}

// Ofício pode ser treinado várias vezes (cada uma com outra especialização,
// validada à parte); as demais perícias não se repetem.
function hasRepeatedSkills(skillIds: string[]) {
  const others = skillIds.filter((id) => id !== "craft");

  return new Set(others).size !== others.length;
}

type HumanVersatilityInput = {
  selectedSkills?: string[];
  selectedGeneralPower?: string | null;
};

export function resolveHumanVersatility({
  selectedSkills = [],
  selectedGeneralPower = null,
}: HumanVersatilityInput) {
  const errors: string[] = [];

  if (hasRepeatedSkills(selectedSkills)) {
    errors.push("Não é permitido escolher a mesma perícia duas vezes.");
  }

  if (selectedSkills.some((skillId) => !Object.hasOwn(skillsById, skillId))) {
    errors.push("Escolha perícias válidas para a habilidade Versátil.");
  }

  if (selectedGeneralPower) {
    if (!generalPowersById[selectedGeneralPower]) {
      errors.push("Escolha um poder geral válido.");
    }

    if (selectedSkills.length !== 1) {
      errors.push(
        "Ao trocar uma perícia por um poder geral, escolha exatamente uma perícia.",
      );
    }
  } else if (selectedSkills.length !== 2) {
    errors.push("Escolha duas perícias para a habilidade Versátil.");
  }

  return {
    valid: errors.length === 0,
    errors,
    selected:
      errors.length === 0
        ? { skills: selectedSkills, generalPower: selectedGeneralPower }
        : null,
  };
}

type RegionalOriginBenefitsInput = {
  origin: Origin;
  selectedSkills: string[];
  selectedPowers: string[];
  specialSelections: OriginSelections;
};

// Origem regional: o benefício é fixo; o jogador só escolhe as opções extras
// (validadas em `validateOriginChoices`) e as trocas de perícia.
function resolveRegionalOriginBenefits({
  origin,
  selectedSkills,
  selectedPowers,
  specialSelections,
}: RegionalOriginBenefitsInput) {
  const errors: string[] = [];
  const expectedSkills = getOriginSkills(origin.id, specialSelections);
  const expectedPowers = [
    ...getExpectedOriginPowers(origin.id, specialSelections),
    ...([specialSelections.combatPower, specialSelections.tormentaPower].filter(
      Boolean,
    ) as string[]),
  ];
  const sameItems = (left: string[], right: string[]) =>
    left.length === right.length &&
    [...left].sort().join("|") === [...right].sort().join("|");

  if (!sameItems(selectedSkills, expectedSkills)) {
    errors.push(
      "As perícias da origem regional não correspondem ao benefício.",
    );
  }

  if (!sameItems(selectedPowers, expectedPowers)) {
    errors.push("Os poderes da origem regional não correspondem ao benefício.");
  }

  if (
    origin.skills.includes("craft") &&
    origin.specializations?.length &&
    !origin.specializations.includes(
      specialSelections.craftSpecialization as string,
    )
  ) {
    errors.push("A especialização de Ofício da origem está incorreta.");
  }

  return {
    valid: errors.length === 0,
    errors,
    selected:
      errors.length === 0
        ? {
            skills: [...selectedSkills],
            powers: [...selectedPowers],
            specialSelections,
          }
        : null,
  };
}

type OriginBenefits = {
  valid: boolean;
  errors: string[];
  selected?: {
    skills: string[];
    powers: string[];
    specialSelections: OriginSelections;
  } | null;
};

type OriginBenefitsInput = {
  originId: string;
  selectedSkills?: string[];
  selectedPowers?: string[];
  specialSelections?: OriginSelections;
  benefitCount?: number;
};

export function resolveOriginBenefits({
  originId,
  selectedSkills = [],
  selectedPowers = [],
  specialSelections = {},
  benefitCount = 2,
}: OriginBenefitsInput): OriginBenefits {
  const origin = origins.find(({ id }) => id === originId);

  if (!origin) {
    return { valid: false, errors: ["Origem não encontrada."] };
  }

  const errors: string[] = [];
  const specialChoices = origin.specialChoices || [];

  if (origin.regional) {
    return resolveRegionalOriginBenefits({
      origin,
      selectedSkills,
      selectedPowers,
      specialSelections,
    });
  }

  if (originId === "amnesiac") {
    if (
      !Object.hasOwn(skillsById, specialSelections.gameMasterSkill as string)
    ) {
      errors.push(
        "O mestre deve definir uma perícia válida para o personagem amnésico.",
      );
    }

    if (!generalPowersById[specialSelections.gameMasterPower as string]) {
      errors.push(
        "O mestre deve definir um poder geral válido para o personagem amnésico.",
      );
    }

    if (
      selectedSkills.length !== 0 ||
      selectedPowers.length !== 1 ||
      selectedPowers[0] !== "gradual-memories"
    ) {
      errors.push(
        "O amnésico recebe Lembranças Graduais, além das escolhas definidas pelo mestre.",
      );
    }
  } else {
    if (selectedSkills.length + selectedPowers.length !== benefitCount) {
      errors.push(
        benefitCount === 1
          ? "Escolha exatamente um benefício da origem (adolescente)."
          : "Escolha exatamente dois benefícios da origem.",
      );
    }

    if (hasRepeatedSkills(selectedSkills)) {
      errors.push("Não escolha a mesma perícia mais de uma vez.");
    }

    const duplicatedPowers = selectedPowers.filter(
      (powerId, index) =>
        selectedPowers.indexOf(powerId) !== index &&
        !generalPowersById[powerId]?.repeatable &&
        !tormentaPowersById[powerId]?.repeatable,
    );

    if (duplicatedPowers.length > 0) {
      errors.push(
        "Não escolha o mesmo poder mais de uma vez, exceto quando ele for repetível.",
      );
    }

    if (selectedSkills.some((id) => !origin.skills.includes(id))) {
      errors.push(
        "Uma ou mais perícias não fazem parte dos benefícios da origem.",
      );
    }

    if (
      selectedSkills.includes("craft") &&
      origin.specializations?.length &&
      !origin.specializations.includes(
        specialSelections.craftSpecialization as string,
      )
    ) {
      errors.push(
        "Escolha uma especialização de Ofício válida para esta origem.",
      );
    }

    const specialPowerIds = [
      specialSelections.combatPower,
      specialSelections.tormentaPower,
    ].filter(Boolean);
    const allowedPowers = new Set<string | undefined>([
      ...(origin.powers || []),
      ...specialPowerIds,
    ]);

    if (selectedPowers.some((id) => !allowedPowers.has(id))) {
      errors.push(
        "Um ou mais poderes não fazem parte dos benefícios da origem.",
      );
    }

    if (
      specialSelections.combatPower &&
      generalPowersById[specialSelections.combatPower]?.category !== "combat"
    ) {
      errors.push("A escolha especial deve ser um poder de combate válido.");
    }

    if (
      specialSelections.tormentaPower &&
      !tormentaPowersById[specialSelections.tormentaPower]
    ) {
      errors.push("A escolha especial deve ser um poder da Tormenta válido.");
    }

    if (
      specialSelections.combatPower &&
      !specialChoices.includes("one-combat-power")
    ) {
      errors.push("Esta origem não permite escolher um poder de combate.");
    }

    if (
      specialSelections.tormentaPower &&
      !specialChoices.includes("one-tormenta-power")
    ) {
      errors.push("Esta origem não permite escolher um poder da Tormenta.");
    }

    if (
      specialSelections.combatPower &&
      !selectedPowers.includes(specialSelections.combatPower)
    ) {
      errors.push("Inclua o poder de combate escolhido entre os benefícios.");
    }

    if (
      specialSelections.tormentaPower &&
      !selectedPowers.includes(specialSelections.tormentaPower)
    ) {
      errors.push("Inclua o poder da Tormenta escolhido entre os benefícios.");
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    selected:
      errors.length === 0
        ? {
            skills:
              originId === "amnesiac"
                ? // Sem erros, as duas escolhas do mestre foram conferidas acima.
                  [specialSelections.gameMasterSkill!]
                : selectedSkills,
            powers:
              originId === "amnesiac"
                ? [specialSelections.gameMasterPower!, "gradual-memories"]
                : [...selectedPowers],
            specialSelections,
          }
        : null,
  };
}

// Escolhas raciais em que se escolhem exatamente duas opções.
export const SPELL_PAIR_RACE_CHOICES: readonly string[] = Object.freeze([
  "songOfTheSeas",
  "faerieMagic",
]);
export const PAIR_RACE_CHOICES: readonly string[] = Object.freeze([
  ...SPELL_PAIR_RACE_CHOICES,
  "dragonBlessings",
  "flockTalents",
]);
// Escolhas de três opções diferentes (presentes de magia e de caos do duende).
export const TRIPLE_RACE_CHOICES: readonly string[] = Object.freeze([
  "fairyGifts",
]);

export const getRaceChoiceCount = (choiceId: string) =>
  TRIPLE_RACE_CHOICES.includes(choiceId)
    ? 3
    : PAIR_RACE_CHOICES.includes(choiceId)
      ? 2
      : 1;

// Nome da escolha nas mensagens de erro (o padrão é o próprio id).
const RACE_CHOICE_ERROR_NAMES: Readonly<Record<string, string>> = Object.freeze(
  {
    lineage: "a linhagem",
    attributeSet: "o gênero",
    dragonHeritage: "a herança dracônica",
    elementalResistance: "a resistência elemental",
    elementalSource: "a fonte elemental",
    chassis: "o chassi",
    golemSize: "o tamanho do golem",
    energySource: "a fonte de energia",
    heritage: "a herança planar",
    duendeNature: "a natureza do duende",
    duendeSize: "o tamanho do duende",
    animalAttribute: "o atributo da natureza animal",
  },
);

const ENERGY_SOURCE_ERROR_NAMES: Readonly<Record<string, string>> =
  Object.freeze({
    alchemical: "alquímica",
    elemental: "elemental",
    sacred: "sagrada",
    steam: "vapor",
  });

// Alguns chassis de golem desperto não aceitam certas fontes de energia
// (Ameaças de Arton, p. 134).
function validateChassisEnergySource(race: Race, selections: RaceSelections) {
  const chassis = race.variants?.chassis?.[selections.chassis as string];

  if (!chassis?.forbidden) {
    return null;
  }

  const source = selections.energySource || "elemental";
  const forbidden = chassis.forbidden;

  if (forbidden.energySources?.includes(source)) {
    return `O chassi de ${chassis.name} não permite a fonte de energia ${ENERGY_SOURCE_ERROR_NAMES[source]}.`;
  }

  if (
    source === "elemental" &&
    forbidden.elementalSources?.includes(selections.elementalSource as string)
  ) {
    return `O chassi de ${chassis.name} não permite a fonte elemental escolhida.`;
  }

  return null;
}

// Raças como o golem não escolhem origem (`choices.origin.allowed: false`).
export function raceAllowsOrigin(raceId: string) {
  return racesById[raceId]?.choices?.origin?.allowed !== false;
}

// Raças de quem o osteon pode ter sido em vida (Memória Póstuma).
export function isPosthumousMemoryRace(raceId: string) {
  return (
    Object.hasOwn(racesById, raceId) &&
    raceAllowsOrigin(raceId) &&
    !["human", "golem", "mashin", "osteon", "soterrado"].includes(raceId)
  );
}

// Indica se a etapa "Escolhas da raça" tem algo para decidir. Raças sem
// bônus flexíveis, perícias livres nem escolhas próprias (como o anão) não
// precisam dela.
export function raceHasCreationChoices(raceId: string) {
  const race = racesById[raceId];

  if (!race) {
    return true;
  }

  const variant = resolveRaceVariant(raceId, {});

  return (
    ["human", "lefou", "kliren"].includes(raceId) ||
    Boolean(variant?.flexibleBonuses || race.flexibleBonuses) ||
    getRaceBonusSkillCount(raceId, {}) > 0 ||
    Object.keys(race.choices || {}).some(
      (id) => !["versatile", "deformity", "origin"].includes(id),
    )
  );
}

// Perícias treinadas livres da raça. Em raças com
// `traits.bonusTrainedSkillCountReducedBy`, a escolha indicada (por exemplo,
// uma maravilha mecânica do mashin) ocupa o lugar de uma delas.
export function getRaceBonusSkillCount(
  raceId: string,
  selections: RaceSelections = {},
) {
  const traits = racesById[raceId]?.traits;
  const count = traits?.bonusTrainedSkillCount || 0;
  const replacedBy = traits?.bonusTrainedSkillCountReducedBy;

  return replacedBy && selections?.[replacedBy] ? count - 1 : count;
}

// Poderes de raça escolhidos na criação (maravilha mecânica, bênção, talento):
// pré-requisitos e informações extras de cada um.
function validateTierPowers(
  race: Race,
  choiceId: string,
  value: string | string[],
  selections: RaceSelections,
) {
  if (race.tierPowerChoice !== choiceId) {
    return null;
  }

  const ownedIds = Array.isArray(value) ? value : [value];

  for (const powerId of ownedIds) {
    // Quem chama já conferiu os ids na lista da raça.
    const power = racePowers[powerId]!;
    const missing = getRacePowerMissingRequirements(power, {
      ownedIds,
      energySource: selections.energySource,
    });

    if (missing.length > 0) {
      return `Pré-requisitos não atendidos para ${power.name}: ${missing.join(", ")}.`;
    }

    const optionsError = validateRacePowerOptions(
      power,
      selections.powerOptions?.[powerId],
    );
    if (optionsError) {
      return optionsError;
    }
  }

  return null;
}

export function resolveRaceChoices({
  raceId,
  selections = {},
}: {
  raceId: string;
  selections?: RaceSelections;
}) {
  const race = racesById[raceId];

  if (!race) {
    return { valid: false, errors: ["Raça não encontrada."] };
  }

  const errors: string[] = [];
  const selected: RaceSelections = {};

  for (const [choiceId, allowedValues] of Object.entries(race.choices || {})) {
    // Escolhas que dependem de outra (a fonte elemental só vale se a fonte
    // de energia for elemental).
    const condition = race.conditionalChoices?.[choiceId];
    if (
      condition &&
      selections[condition.choice] !== condition.equals &&
      !(condition.orUnset && !selections[condition.choice])
    ) {
      continue;
    }

    if (choiceId === "posthumousMemory") {
      // Vazio cai já no primeiro erro.
      const value = selections[choiceId] as PosthumousMemory;

      if (
        !(allowedValues as readonly string[]).includes(value?.type as string)
      ) {
        errors.push("Escolha uma opção válida para Memória Póstuma.");
        continue;
      }

      if (
        value.type === "trained-skill" &&
        !Object.hasOwn(skillsById, value.id as string)
      ) {
        errors.push("Escolha uma perícia válida para Memória Póstuma.");
        continue;
      }

      if (
        value.type === "general-power" &&
        !generalPowersById[value.id as string]
      ) {
        errors.push("Escolha um poder geral válido para Memória Póstuma.");
        continue;
      }

      if (
        value.type === "humanoid-race-feature" &&
        !isPosthumousMemoryRace(value.raceId as string)
      ) {
        errors.push("Escolha uma raça humanoide válida para Memória Póstuma.");
        continue;
      }

      if (
        value.type === "humanoid-race-feature" &&
        !racesById[value.raceId as string]!.features?.includes(
          value.featureId as string,
        )
      ) {
        errors.push(
          "Escolha uma habilidade racial válida para Memória Póstuma.",
        );
        continue;
      }

      selected[choiceId] = value;
      continue;
    }

    if (Array.isArray(allowedValues)) {
      const value = selections[choiceId];

      // Escolha opcional (maravilha mecânica): vazio significa "nenhuma".
      if (race.optionalChoices?.includes(choiceId) && !value) {
        continue;
      }

      if (TRIPLE_RACE_CHOICES.includes(choiceId)) {
        if (
          !Array.isArray(value) ||
          value.length !== 3 ||
          new Set(value).size !== 3
        ) {
          errors.push("Escolha exatamente três presentes diferentes.");
          continue;
        }

        if (value.some((option) => !allowedValues.includes(option))) {
          errors.push("Um dos presentes não está disponível para o duende.");
          continue;
        }

        const powerError = validateTierPowers(
          race,
          choiceId,
          value,
          selections,
        );
        if (powerError) {
          errors.push(powerError);
          continue;
        }

        selected[choiceId] = value;
        continue;
      }

      if (PAIR_RACE_CHOICES.includes(choiceId)) {
        const noun = SPELL_PAIR_RACE_CHOICES.includes(choiceId)
          ? "magias"
          : "opções";

        if (!Array.isArray(value) || value.length !== 2) {
          errors.push(
            `Escolha exatamente duas ${noun} para a habilidade racial.`,
          );
          continue;
        }

        if (new Set(value).size !== value.length) {
          errors.push(
            noun === "magias"
              ? "As magias escolhidas devem ser diferentes."
              : "As opções escolhidas devem ser diferentes.",
          );
          continue;
        }

        if (value.some((option) => !allowedValues.includes(option))) {
          errors.push(
            noun === "magias"
              ? "Uma das magias não está disponível para esta raça."
              : "Uma das opções não está disponível para esta raça.",
          );
          continue;
        }

        const powerError = validateTierPowers(
          race,
          choiceId,
          value,
          selections,
        );
        if (powerError) {
          errors.push(powerError);
          continue;
        }

        selected[choiceId] = value;
        continue;
      }

      if (!allowedValues.includes(value as string)) {
        errors.push(
          `Escolha uma opção válida para ${
            RACE_CHOICE_ERROR_NAMES[choiceId] || choiceId
          }.`,
        );
        continue;
      }

      const powerError = validateTierPowers(
        race,
        choiceId,
        value as string,
        selections,
      );
      if (powerError) {
        errors.push(powerError);
        continue;
      }

      selected[choiceId] = value;
      continue;
    }

    if (choiceId === "sacredSpell") {
      const sacredSpell = spellsCatalog.find(
        (spell) =>
          spell.id === selections.sacredSpell &&
          spell.circle === (allowedValues as SacredSpellRule).circle &&
          spell.type === (allowedValues as SacredSpellRule).type,
      );

      if (!sacredSpell) {
        errors.push(
          "Escolha uma magia divina de 1º círculo para a Fonte de Energia sagrada.",
        );
        continue;
      }

      selected[choiceId] = selections.sacredSpell;
      continue;
    }

    if (choiceId === "mysticTattoo") {
      const selectedSpell = spellsCatalog.find(
        (spell) => spell.id === selections.mysticTattoo && spell.circle === 1,
      );

      if (!selectedSpell) {
        errors.push(
          "Escolha uma magia válida de 1º círculo para a Tatuagem Mística.",
        );
        continue;
      }

      selected[choiceId] = selections.mysticTattoo;
      continue;
    }

    if (choiceId === "generalPower") {
      if (!generalPowersById[selections.generalPower as string]) {
        errors.push(
          `Escolha um poder geral válido para ${
            race.choices!.generalPower?.label || "o Propósito de Criação"
          }.`,
        );
        continue;
      }

      selected[choiceId] = selections.generalPower;
      continue;
    }
  }

  if (race.variants && errors.length === 0) {
    const chassisError = validateChassisEnergySource(race, selections);

    if (chassisError) {
      errors.push(chassisError);
    }
  }

  if (raceId === "suraggel" && selections.heritage) {
    const heritageErrors = validateSuraggelHeritage(selections);

    if (heritageErrors.length > 0) {
      errors.push(...heritageErrors);
    } else {
      selected.heritageOptions = selections.heritageOptions || {};
    }
  }

  if (raceId === "kliren") {
    const specialization = selections.vanguardCraftSpecialization;

    if (typeof specialization !== "string" || !specialization.trim()) {
      errors.push("Escolha uma especialização de Ofício para Vanguardista.");
    } else {
      selected.vanguardCraftSpecialization = specialization.trim();
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    selected: errors.length === 0 ? selected : null,
    originAllowed: race.choices?.origin?.allowed !== false,
  };
}

type LefouDeformityInput = {
  selectedSkills?: string[];
  selectedTormentaPower?: string | null;
};

export function resolveLefouDeformity({
  selectedSkills = [],
  selectedTormentaPower = null,
}: LefouDeformityInput) {
  const errors: string[] = [];

  if (hasRepeatedSkills(selectedSkills)) {
    errors.push("As perícias escolhidas devem ser diferentes.");
  }

  if (selectedSkills.some((skillId) => !Object.hasOwn(skillsById, skillId))) {
    errors.push("Escolha perícias válidas para a Deformidade.");
  }

  if (selectedTormentaPower) {
    if (!tormentaPowersById[selectedTormentaPower]) {
      errors.push("Escolha um poder da Tormenta válido.");
    }

    if (selectedSkills.length !== 1) {
      errors.push(
        "Ao trocar uma perícia por um poder da Tormenta, escolha exatamente uma perícia.",
      );
    }
  } else if (selectedSkills.length !== 2) {
    errors.push("Escolha duas perícias para a Deformidade.");
  }

  return {
    valid: errors.length === 0,
    errors,
    selected:
      errors.length === 0
        ? { skills: selectedSkills, tormentaPower: selectedTormentaPower }
        : null,
  };
}

type ClassSkillSelectionInput = {
  classId: string;
  selectedSkills?: string[];
  groupSelections?: Record<string, string>;
  intelligenceSkills?: string[];
  intelligence?: number;
};

export function resolveClassSkillSelection({
  classId,
  selectedSkills = [],
  groupSelections = {},
  intelligenceSkills = [],
  intelligence = 0,
}: ClassSkillSelectionInput) {
  const characterClass = classesById[classId];

  if (!characterClass) {
    const errors = ["Classe não encontrada."];

    return {
      valid: false,
      errors,
      issues: [{ field: "class", message: errors[0]! }] as Issue[],
    };
  }

  const { issues, report, getErrors } = createIssues();
  const skillRules = characterClass.trainedSkills;
  const fixedSkills = skillRules.fixed || [];
  const groups = skillRules.chooseGroups || [];
  const expectedClassChoices = skillRules.choose || 0;
  const validClassChoices = new Set(skillRules.chooseFrom || []);
  const selectedGroupSkills = groups
    .map((group, index) => {
      const selected = groupSelections[index];

      if (!selected || !group.includes(selected)) {
        report(
          "classSkillGroups",
          `Escolha uma perícia do grupo obrigatório ${index + 1}.`,
        );
        return null;
      }

      return selected;
    })
    .filter(Boolean) as string[];

  if (selectedSkills.length !== expectedClassChoices) {
    report(
      "classSkills",
      `Escolha ${expectedClassChoices} perícia(s) entre as opções da classe.`,
    );
  }

  if (hasRepeatedSkills(selectedSkills)) {
    report("classSkills", "Não escolha a mesma perícia mais de uma vez.");
  }

  if (selectedSkills.some((id) => !validClassChoices.has(id))) {
    report(
      "classSkills",
      "Uma ou mais perícias não estão disponíveis para esta classe.",
    );
  }

  if (selectedGroupSkills.some((id) => selectedSkills.includes(id))) {
    report(
      "classSkills",
      "Uma perícia escolhida no grupo obrigatório não pode ser repetida.",
    );
  }

  // Ofício pode ser treinado de novo (outra especialização, validada à parte).
  if (selectedSkills.some((id) => id !== "craft" && fixedSkills.includes(id))) {
    report(
      "classSkills",
      "Uma perícia fixa da classe não pode ser escolhida novamente.",
    );
  }

  const expectedIntelligenceSkills = Math.max(0, intelligence);

  if (intelligenceSkills.length !== expectedIntelligenceSkills) {
    report(
      "intelligenceSkills",
      `Inteligência ${intelligence} concede ${expectedIntelligenceSkills} perícia(s) adicional(is).`,
    );
  }

  if (hasRepeatedSkills(intelligenceSkills)) {
    report(
      "intelligenceSkills",
      "As perícias adicionais de Inteligência devem ser diferentes.",
    );
  }

  if (
    intelligenceSkills.some(
      (id) =>
        !Object.hasOwn(skillsById, id) ||
        (id !== "craft" &&
          (fixedSkills.includes(id) ||
            selectedSkills.includes(id) ||
            selectedGroupSkills.includes(id))),
    )
  ) {
    report(
      "intelligenceSkills",
      "Uma perícia adicional de Inteligência não é válida ou já foi escolhida.",
    );
  }

  const errors = getErrors();

  return {
    valid: errors.length === 0,
    errors,
    issues,
    selected:
      errors.length === 0
        ? [
            ...fixedSkills,
            ...selectedGroupSkills,
            ...selectedSkills,
            ...intelligenceSkills,
          ]
        : [],
  };
}

export function deityAllowsClass(deity: Deity, classId: string) {
  return (
    !deity.excludedClasses?.includes(classId) &&
    (deity.allowedClasses === "any" || deity.allowedClasses.includes(classId))
  );
}

// Raças de suplementos trazem a própria lista de deuses maiores (`devotees`:
// "any" ou ids) ou herdam a de outra raça (`devoteesLikeRace`). Quem lista as
// raças de um deus menor é o próprio deus.
export function deityAllowsRace(deity: Deity, race: Race | undefined) {
  if (race?.devotees === "any") {
    return true;
  }

  if (race?.devotees && !deity.minor) {
    return race.devotees.includes(deity.id);
  }

  return (
    deity.allowedRaces === "any" ||
    deity.allowedRaces.includes((race?.devoteesLikeRace || race?.id) as string)
  );
}

export type DeityEligibility =
  | { eligible: true; reason: null; restrictiveClassIds?: string[] }
  | { eligible: false; reason: string; restrictiveClassIds?: string[] };

type DeityChoiceInput = {
  deityId: string;
  raceId?: string | null;
  lineage?: string;
  classIds?: string[];
  gender?: string;
  specialDevoteeGroup?: string;
  lenaClericHasGivenBirth?: boolean;
  openDevotions?: boolean;
};

export function canChooseDeity({
  deityId,
  raceId,
  lineage,
  classIds = [],
  gender,
  specialDevoteeGroup,
  lenaClericHasGivenBirth = false,
  openDevotions = false,
}: DeityChoiceInput): DeityEligibility {
  const deity = deitiesById[deityId];

  if (!deity) {
    return { eligible: false, reason: "Divindade não encontrada." };
  }

  if (
    deity.specialDevoteeGroup &&
    specialDevoteeGroup !== deity.specialDevoteeGroup
  ) {
    return {
      eligible: false,
      reason: "Esta devoção exige pertencer ao povo Duyshidakk.",
    };
  }

  if (deity.restrictions?.gender) {
    if (!["female", "male"].includes(gender as string)) {
      return {
        eligible: false,
        reason: "Informe um gênero permitido para validar esta devoção.",
      };
    }

    const maleException =
      deity.restrictions.gender.includes("paladin-male-exception") &&
      classIds.includes("paladin") &&
      !classIds.includes("cleric");

    if (gender === "male" && !maleException) {
      return {
        eligible: false,
        reason: "Esta divindade não permite devotos homens, exceto paladinos.",
      };
    }

    if (
      deity.restrictions.clericMustHaveGivenBirth &&
      classIds.includes("cleric") &&
      !lenaClericHasGivenBirth
    ) {
      return {
        eligible: false,
        reason:
          "Uma clériga de Lena precisa ter dado à luz ao menos uma vez antes de receber poderes divinos.",
      };
    }
  }

  // Devoções abertas (Heróis de Arton, p. 281): qualquer divindade aceita
  // qualquer devoto, independente de raça ou classe. As exigências de gênero
  // e de povo da própria divindade continuam valendo.
  if (openDevotions) {
    return { eligible: true, reason: null };
  }

  // Druidas e paladinos só podem ser devotos de certos deuses, qualquer que
  // seja a raça (Deuses de Arton, p. 34).
  if (
    ["druid", "paladin"].some(
      (classId) =>
        classIds.includes(classId) && !deityAllowsClass(deity, classId),
    )
  ) {
    return {
      eligible: false,
      reason: "A classe do personagem não permite esta devoção.",
      restrictiveClassIds: classIds.filter((classId) =>
        ["druid", "paladin"].includes(classId),
      ),
    };
  }

  if (
    raceId === "human" ||
    (classIds.length === 1 && ["cleric", "friar"].includes(classIds[0]!))
  ) {
    return { eligible: true, reason: null };
  }

  const lineageAllowed =
    raceId !== "suraggel" ||
    !deity.allowedRaceLineages ||
    deity.allowedRaceLineages.includes(lineage as string);

  if (deityAllowsRace(deity, racesById[raceId as string]) && lineageAllowed) {
    return { eligible: true, reason: null };
  }

  const validClassIds = classIds.filter((classId) =>
    Object.hasOwn(classesById, classId),
  );

  if (validClassIds.length === 0) {
    return {
      eligible: false,
      reason: "A raça ou a classe do personagem não permite esta devoção.",
    };
  }

  const getDeityOptionCount = (classId: string) =>
    classId === "cleric" || classId === "friar"
      ? Object.keys(deitiesById).length
      : Object.values(deitiesById).filter(
          ({ allowedClasses }) =>
            allowedClasses === "any" || allowedClasses.includes(classId),
        ).length;

  const minimumOptions = Math.min(...validClassIds.map(getDeityOptionCount));
  const restrictiveClassIds = validClassIds.filter(
    (classId) => getDeityOptionCount(classId) === minimumOptions,
  );
  const classesAllowed =
    deity.allowedClasses === "any" ||
    restrictiveClassIds.every(
      (classId) =>
        ["cleric", "friar"].includes(classId) ||
        deity.allowedClasses.includes(classId),
    );

  return classesAllowed
    ? { eligible: true, reason: null, restrictiveClassIds }
    : {
        eligible: false,
        reason:
          validClassIds.length > 1
            ? "A devoção não é permitida pela classe com a lista mais restrita de divindades."
            : "A raça ou a classe do personagem não permite esta devoção.",
        restrictiveClassIds,
      };
}

type SpellSelectionInput = {
  selectedSpellIds?: string[];
  type: string;
  maximumCircle: number;
  schools?: string[];
  minimum?: number;
  maximum?: number;
};

export function resolveSpellSelection({
  selectedSpellIds = [],
  type,
  maximumCircle,
  schools = [],
  minimum = 0,
  maximum = Number.POSITIVE_INFINITY,
}: SpellSelectionInput) {
  if (!["arcane", "divine"].includes(type)) {
    return { valid: false, errors: ["Tipo de magia inválido."], selected: [] };
  }

  if (
    !Number.isInteger(maximumCircle) ||
    maximumCircle < 1 ||
    maximumCircle > 5
  ) {
    return {
      valid: false,
      errors: ["O círculo máximo deve estar entre 1 e 5."],
      selected: [],
    };
  }

  const availableSpells = spellsCatalog.filter(
    (spell) =>
      spell.type === type &&
      spell.circle <= maximumCircle &&
      (schools.length === 0 || schools.includes(spell.school)),
  );
  const availableIds = new Set(availableSpells.map(({ id }) => id));
  const errors: string[] = [];

  if (selectedSpellIds.length < minimum || selectedSpellIds.length > maximum) {
    errors.push(`Escolha entre ${minimum} e ${maximum} magia(s).`);
  }

  if (new Set(selectedSpellIds).size !== selectedSpellIds.length) {
    errors.push("Não escolha a mesma magia mais de uma vez.");
  }

  if (selectedSpellIds.some((id) => !availableIds.has(id))) {
    errors.push(
      "Uma ou mais magias não estão disponíveis para esta classe ou círculo.",
    );
  }

  return {
    valid: errors.length === 0,
    errors,
    selected: errors.length === 0 ? selectedSpellIds : [],
  };
}
