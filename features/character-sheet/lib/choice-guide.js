import {
  CRAFT_SPECIALIZATION_LABELS,
  getClassName,
  getPowerName,
  getProficiencyLabel,
  getRaceChoiceValueLabel,
  getSkillName,
} from "@/features/character-sheet/lib/labels.js";
import {
  getPowerDescription,
  SIZE_LABELS,
} from "@/features/character-sheet/lib/sheet-view.js";
import {
  deityAllowsClass,
  deityAllowsRace,
} from "@/features/character-sheet/lib/rules/choices.js";
import {
  ARCANIST_PATH_LABELS,
  ATTRIBUTE_IDS,
  ATTRIBUTE_LABELS,
} from "@/features/character-sheet/lib/rules/constants.js";
import { deityProfiles } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/deity-profiles.js";
import { DIVINE_NATURES } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/minor-deities.js";
import {
  arcanistPathDescriptions,
  classDescriptions,
  deityDescriptions,
  originDescriptions,
  raceDescriptions,
  raceDrawbacks,
} from "@/features/character-sheet/lib/rules/data/choice-descriptions.js";
import { getClassLevelFeatures } from "@/features/character-sheet/lib/rules/data/class-progressions.js";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.js";
import { origins } from "@/features/character-sheet/lib/rules/data/origins.js";
import { racesWithFeatureDetails } from "@/features/character-sheet/lib/rules/data/races.js";
import { weapons } from "@/features/character-sheet/lib/rules/data/weapons.js";
import { collectProficiencies } from "@/features/character-sheet/lib/rules/proficiency.js";
import { characterLevels } from "@/features/character-sheet/lib/rules/progression.js";

// Guia mostrado enquanto a pessoa escolhe raça, classe, origem e divindade.
// Todos têm o mesmo formato: `summary` (uma linha, para a lista),
// `description`, `facts` ([rótulo, valor]) e `groups` de { name, description }.

const DEFAULT_MOVEMENT = 9;

const listFormat = new Intl.ListFormat("pt-BR", { type: "conjunction" });
const orFormat = new Intl.ListFormat("pt-BR", { type: "disjunction" });
const skillNames = (ids) => ids.map(getSkillName);
const withValue = (facts) => facts.filter(([, value]) => value);

const describePower = (id) => ({
  name: getPowerName(id),
  description: getPowerDescription(id),
});

function formatModifiers(modifiers) {
  return Object.entries(modifiers)
    .map(
      ([id, value]) =>
        `${ATTRIBUTE_LABELS[id]} ${value > 0 ? "+" : "–"}${Math.abs(value)}`,
    )
    .join(", ");
}

function formatFlexibleBonuses({
  count,
  allowSingleDouble,
  allowedAttributes,
}) {
  const excluded = ATTRIBUTE_IDS.filter(
    (id) => !allowedAttributes.includes(id),
  ).map((id) => ATTRIBUTE_LABELS[id]);

  return [
    count === 1 ? "+1 em um atributo" : `+1 em ${count} atributos`,
    allowSingleDouble ? " ou +2 em um só" : "",
    " à escolha",
    excluded.length ? ` (exceto ${listFormat.format(excluded)})` : "",
  ].join("");
}

function describeRaceAttributes({
  attributeModifiers,
  flexibleBonuses,
  alternativeAttributeSets = {},
  variants,
  choices,
}) {
  return [
    formatModifiers(attributeModifiers),
    flexibleBonuses && formatFlexibleBonuses(flexibleBonuses),
    Object.entries(alternativeAttributeSets)
      .map(
        ([id, modifiers]) =>
          `${getRaceChoiceValueLabel(id)}: ${formatModifiers(modifiers)}`,
      )
      .join("; "),
    variants && "pode mudar com o chassi",
    choices?.duendeSize && "a natureza e o tamanho também mudam atributos",
  ]
    .filter(Boolean)
    .join("; ");
}

export function getRaceGuide(raceId) {
  const race = racesWithFeatureDetails[raceId];
  const { size = "medium", movement = DEFAULT_MOVEMENT } = race.traits || {};
  const sizeChoice = race.choices?.golemSize || race.choices?.duendeSize;
  const attributes = describeRaceAttributes(race);
  const penalties = Object.entries(race.attributeModifiers).filter(
    ([, value]) => value < 0,
  );

  return {
    summary: attributes,
    description: raceDescriptions[raceId],
    facts: [
      ["Atributos", attributes],
      [
        "Tamanho",
        sizeChoice
          ? `${orFormat.format(sizeChoice.map((id) => SIZE_LABELS[id]))}, à sua escolha`
          : SIZE_LABELS[size],
      ],
      [
        "Deslocamento",
        race.choices?.duendeSize
          ? "6 m ou 9 m, conforme o tamanho"
          : `${movement} m`,
      ],
    ],
    groups: [
      {
        label: "Habilidades e vantagens",
        entries: race.featureDetails.filter(
          ({ id }) => raceDrawbacks[id] !== true,
        ),
      },
      {
        label: "Desvantagens",
        empty: "Nenhuma: esta raça não perde atributos nem tem restrições.",
        entries: [
          ...penalties.map((penalty) => ({
            name: formatModifiers(Object.fromEntries([penalty])),
            description: "Penalidade no atributo.",
          })),
          ...race.featureDetails
            .filter(({ id }) => raceDrawbacks[id])
            .map(({ id, name, description }) => ({
              name,
              description:
                raceDrawbacks[id] === true ? description : raceDrawbacks[id],
            })),
        ],
      },
    ],
  };
}

export function getClassGuide(classId) {
  const {
    baseClassId,
    hitPoints,
    mana,
    firstLevelManaBonus,
    trainedSkills,
    proficiencies,
    proficiencyLabel,
  } = classes[classId];
  const manaAttributes = (
    mana.attributeChoice || [mana.attribute || firstLevelManaBonus?.attribute]
  )
    .filter(Boolean)
    .map((id) => ATTRIBUTE_LABELS[id]);
  const laterFeatures = characterLevels.slice(1).flatMap(({ level }) =>
    getClassLevelFeatures(classId, level).featureDetails.map((feature) => ({
      ...feature,
      badge: `${level}º nível`,
    })),
  );

  return {
    summary: `${hitPoints.initial} PV (+${hitPoints.perLevel} por nível), ${mana.perLevel} PM por nível`,
    description: classDescriptions[classId],
    facts: withValue([
      ["Variante de", baseClassId && getClassName(baseClassId)],
      [
        "Pontos de vida",
        `${hitPoints.initial} + Constituição no 1º nível e ${hitPoints.perLevel} + Constituição a cada nível seguinte`,
      ],
      [
        "Pontos de mana",
        `${mana.perLevel} por nível${manaAttributes.length ? `, mais ${orFormat.format(manaAttributes)}` : ""}`,
      ],
      [
        "Perícias treinadas",
        listFormat.format([
          ...skillNames(trainedSkills.fixed),
          ...(trainedSkills.chooseGroups || []).map((group) =>
            orFormat.format(skillNames(group)),
          ),
        ]),
      ],
      [
        "Perícias à escolha",
        `${trainedSkills.choose} entre ${listFormat.format(skillNames(trainedSkills.chooseFrom))}`,
      ],
      [
        "Proficiências",
        proficiencyLabel ||
          listFormat.format(
            [...collectProficiencies({ base: proficiencies }).categories].map(
              getProficiencyLabel,
            ),
          ),
      ],
    ]),
    groups: [
      {
        label: "Habilidades do 1º nível",
        entries: getClassLevelFeatures(classId, 1).featureDetails,
      },
      {
        label: "Caminhos do Arcanista",
        entries:
          classId === "arcanist"
            ? Object.entries(ARCANIST_PATH_LABELS).map(([id, name]) => ({
                name,
                description: arcanistPathDescriptions[id],
              }))
            : [],
      },
      {
        label: "O que vem nos próximos níveis",
        collapsed: true,
        entries: laterFeatures,
      },
    ],
  };
}

const ORIGIN_SPECIAL_BENEFITS = {
  "one-combat-power": "Um poder de combate à sua escolha",
  "one-tormenta-power": "Um poder da Tormenta à sua escolha",
};

function formatOriginItem(entry) {
  if (typeof entry === "string") {
    return entry;
  }

  const { item, chooseOne, quantity, dice } = entry;

  return [
    quantity && `${quantity}×`,
    item || orFormat.format(chooseOne.map(formatOriginItem)),
    dice && `(${dice})`,
  ]
    .filter(Boolean)
    .join(" ");
}

export function getOriginGuide(originId) {
  const origin = origins.find(({ id }) => id === originId);
  const { specializations = [] } = origin;
  const skillList = listFormat.format(
    origin.skills.map((id) =>
      id === "craft" && specializations.length === 1
        ? `${getSkillName(id)} (${CRAFT_SPECIALIZATION_LABELS[specializations[0]]})`
        : getSkillName(id),
    ),
  );
  const description = originDescriptions[originId];

  if (origin.regional) {
    return {
      summary: skillList,
      description,
      facts: withValue([
        ["Região", listFormat.format(origin.regions)],
        ["Perícias treinadas", skillList],
        ["Itens", origin.items.map(formatOriginItem).join("; ")],
      ]),
      groups: [
        { label: "Benefício", entries: [{ description: origin.benefit }] },
      ],
    };
  }

  const isAmnesiac = originId === "amnesiac";

  return {
    summary: isAmnesiac ? "Benefícios definidos pelo mestre" : skillList,
    description,
    facts: withValue([
      [
        "Como funciona",
        isAmnesiac
          ? "O mestre define uma perícia e um poder; Lembranças Graduais vem de graça"
          : "Escolha dois benefícios entre as perícias e os poderes abaixo (só um, se for adolescente)",
      ],
      ["Perícias", skillList],
    ]),
    groups: [
      {
        label: "Poderes",
        entries: [
          ...origin.powers.map(describePower),
          ...(origin.specialChoices || [])
            .filter((id) => ORIGIN_SPECIAL_BENEFITS[id])
            .map((id) => ({ name: ORIGIN_SPECIAL_BENEFITS[id] })),
        ],
      },
    ],
  };
}

const ENERGY_LABELS = {
  positive: "Positiva",
  negative: "Negativa",
  any: "Positiva ou negativa",
};

function describeDevoteeRaces(deity) {
  const names = Object.values(racesWithFeatureDetails)
    .filter((race) => race.id === "human" || deityAllowsRace(deity, race))
    .map(({ id, name }) =>
      id === "suraggel" && deity.allowedRaceLineages
        ? `${name} (${deity.allowedRaceLineages.map(getRaceChoiceValueLabel).join(", ")})`
        : name,
    )
    .sort((a, b) => a.localeCompare(b, "pt-BR"));

  return listFormat.format(names);
}

function describeDevoteeClasses(deity) {
  if (deity.allowedClasses === "any") {
    return deity.excludedClasses
      ? `Todas, exceto ${listFormat.format(deity.excludedClasses.map(getClassName))}`
      : "Todas";
  }

  // Clérigo e Frade podem seguir qualquer divindade.
  return listFormat.format(
    Object.values(classes)
      .filter(
        ({ id, baseClassId }) =>
          !baseClassId &&
          (["cleric", "friar"].includes(id) || deityAllowsClass(deity, id)),
      )
      .map(({ name }) => name)
      .sort((a, b) => a.localeCompare(b, "pt-BR")),
  );
}

export function getDeityGuide(deityId) {
  const deity = deities[deityId];
  const profile = deityProfiles[deityId];
  const title = profile?.title || deity.title;

  return {
    summary: title,
    description: deityDescriptions[deityId] || deity.beliefs,
    facts: withValue([
      ["Título", title],
      [
        "Deus menor",
        deity.minor &&
          `${DIVINE_NATURES[deity.nature]}, status divino ${deity.divineStatus}`,
      ],
      [
        "Quantos poderes",
        deity.minor
          ? "Um; clérigos, druidas e frades recebem, no lugar do segundo, 1 PM por status divino (+1), limitado ao nível"
          : "Um; clérigos, druidas, frades e paladinos escolhem dois",
      ],
      ["Energia canalizada", ENERGY_LABELS[deity.energy]],
      [
        "Arma preferida",
        deity.favoredWeaponLabel ||
          weapons.find(({ id }) => id === deity.favoredWeapon)?.name ||
          deity.favoredWeaponNote ||
          "Nenhuma",
      ],
    ]),
    groups: [
      {
        label: "Obrigações e restrições",
        entries: [{ description: deity.obligationsAndRestrictions }],
      },
      {
        label: "Poderes concedidos",
        entries: deity.grantedPowers.map(describePower),
      },
      {
        label: "Devotos, símbolo e outros nomes",
        collapsed: true,
        entries: withValue([
          ["Raças devotas", describeDevoteeRaces(deity)],
          ["Classes devotas", describeDevoteeClasses(deity)],
          ["Outros nomes", profile?.otherNames.join("; ")],
          ["Áreas de influência", profile?.influence.join(", ")],
          ["Símbolo sagrado", profile?.holySymbol || deity.holySymbol],
          ["Cores", profile?.colors.join(", ")],
          ["Lema", profile && `“${profile.motto}”`],
        ]).map(([name, value]) => ({ name, description: value })),
      },
    ],
  };
}
