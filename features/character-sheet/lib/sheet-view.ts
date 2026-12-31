import {
  trainerBreathEnergies,
  trainerCompanionSizes,
  trainerCompanionTricks,
  trainerCompanionTypes,
  trainerManeuvers,
  trainerMascots,
  trainerMovementModes,
  trainerNaturalWeaponTypes,
} from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/trainer.ts";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.ts";
import {
  PARTNER_LEVEL_LABELS,
  PARTNER_LEVELS,
  partners as partnerCatalog,
} from "@/features/character-sheet/lib/rules/data/partners.ts";
import {
  collectTrainerBuild,
  getTrainerCompanionSheet,
} from "@/features/character-sheet/lib/rules/trainer.ts";
import { ecclesiasticalAuthorityByDeity } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/ecclesiastical-authority.ts";
import { getFundamentalistDogma } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/fundamentalist-dogmas.ts";
import {
  BROAD_DEVOTION_NAMES,
  getBroadDevotion,
  type BroadDevotion,
} from "@/features/character-sheet/lib/rules/devotion.ts";
import type {
  CreationCharacter,
  CreationView,
} from "@/features/character-sheet/lib/creation-view.ts";
import type {
  DraftEquipment,
  EquipmentEntry,
  OriginSelections,
} from "@/features/character-sheet/lib/rules/creation-draft.ts";
import type {
  AttributeId,
  AttributeModifiers,
} from "@/features/character-sheet/lib/rules/data/attributes.ts";
import type { EquipmentItem } from "@/features/character-sheet/lib/rules/data/items.ts";
import type { Spell } from "@/features/character-sheet/lib/rules/data/spells/index.ts";
import { spellsByName } from "@/features/character-sheet/lib/spell-options.ts";
import {
  getInventoryItemName,
  inventoryOptions,
} from "@/features/character-sheet/lib/rules/inventory-catalog.ts";
import {
  getFeatureLabel,
  getPowerName,
  getRaceChoiceValueLabel,
  getSkillName,
} from "@/features/character-sheet/lib/labels.ts";
import { classFeatureDescriptions } from "@/features/character-sheet/lib/rules/data/class-feature-descriptions.ts";
import { classPowers } from "@/features/character-sheet/lib/rules/data/class-powers/index.ts";
import { generalPowers } from "@/features/character-sheet/lib/rules/data/general-powers.ts";
import { grantedPowers } from "@/features/character-sheet/lib/rules/data/granted-powers.ts";
import { originPowers } from "@/features/character-sheet/lib/rules/data/origin-powers.ts";
import { racePowers } from "@/features/character-sheet/lib/rules/data/race-powers.ts";
import {
  describeFamiliarEffect,
  getCreationRacePowerIds,
  parseClassPowerRef,
} from "@/features/character-sheet/lib/rules/race-powers.ts";
import {
  getRaceFeatureDetails,
  type RaceSelections,
} from "@/features/character-sheet/lib/rules/data/races.ts";
import {
  ageAllowsOrigin,
  getAgeEffects,
  getAgeFeatureEntries,
} from "@/features/character-sheet/lib/rules/age.ts";
import type { Movement } from "@/features/character-sheet/lib/rules/calculations.ts";
import { getSuraggelHeritageEffects } from "@/features/character-sheet/lib/rules/suraggel-heritage.ts";
import { tormentaPowers } from "@/features/character-sheet/lib/rules/data/tormenta-powers.ts";
import {
  divineGifts,
  divineStatusDescriptions,
  maxDivineGifts,
} from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/divine-gifts.ts";
import {
  distinctionPowers,
  distinctions,
} from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";
import { getEffectiveDistinctionIds } from "@/features/character-sheet/lib/rules/distinctions.ts";
import {
  akzathInnerConcepts,
  akzathOuterConcepts,
} from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/exegete-of-akzath.ts";
import { getClassLevelFeatures } from "@/features/character-sheet/lib/rules/data/class-progressions.ts";
import {
  armors,
  type Armor,
} from "@/features/character-sheet/lib/rules/data/armors.ts";
import type { EquipmentLoad } from "@/features/character-sheet/lib/rules/equipment.ts";
import type { PartnerEntry } from "@/features/character-sheet/lib/rules/partners.ts";
import { getEnchantment } from "@/features/character-sheet/lib/rules/enchantments.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";
import {
  stoneAxeWeaponIds,
  type Weapon,
} from "@/features/character-sheet/lib/rules/data/weapons.ts";
import { ATTRIBUTE_LABELS } from "@/features/character-sheet/lib/rules/constants.ts";
import {
  getGrantedSpellDifficulty,
  getGrantedSpells,
} from "@/features/character-sheet/lib/rules/granted-spells.ts";
import {
  describeOriginChoices,
  getOriginDefenseTraits,
  combineOriginEffects,
  getGrantedPowerEffects,
  getOriginEffects,
  getOriginWeaponBonuses,
  type EffectTotals,
} from "@/features/character-sheet/lib/rules/origin-effects.ts";
import {
  WEAPON_PROFICIENCY_PENALTY,
  collectProficiencies,
  withCommonProficiencies,
  type Proficiencies,
} from "@/features/character-sheet/lib/rules/proficiency.ts";
import {
  characterLevels,
  type PowerChoice,
  type PowerChoiceOptions,
} from "@/features/character-sheet/lib/rules/progression.ts";

// O personagem como `useCharacterDraft` o entrega à ficha e ao PDF.
export type SheetCharacter = CreationCharacter & {
  view: CreationView;
  initialMoney?: number | null;
  originMoneyBonus?: number;
};

// Poder, habilidade ou benefício, com nome e texto prontos.
export type SheetEntry = { id: string; name: string; description: string };

type SheetPowerChoice = Pick<PowerChoice, "id" | "options"> & {
  type?: string;
  classId?: string;
};

type Devotion = {
  deityId: string;
  broadDevotion?: BroadDevotion | null;
  classId?: string;
  fundamentalist?: boolean;
  fundamentalistDogmaKind?: string;
};

type PartnerCard = SheetEntry & {
  level: string;
  badge: string;
  details: string[];
};

type SpellGroup = {
  classId: string;
  className: string;
  label?: string;
  spells: {
    id: string;
    name: string;
    circle: number;
    description: string;
    // Só nas magias concedidas; `null` quando o livro não define o atributo.
    attribute?: AttributeId | null;
  }[];
};

type GrantedSpellContext = {
  granted?: ReturnType<typeof getGrantedSpells>;
  attributes?: AttributeModifiers;
  level?: number;
};

// O que a ficha mostra do cálculo de carga e equipamento.
type SheetEquipmentLoad = Partial<Omit<EquipmentLoad, "combatEffects">> & {
  combatEffects?: Partial<EquipmentLoad["combatEffects"]>;
};

type EntryDescription = {
  details: string[];
  description: string;
  spaces: number | null;
};

type SheetEquipmentEntry = EntryDescription & {
  id: string;
  name: string;
  quantity: number;
  worn: boolean;
};

type EquipmentListOptions = {
  originEffects?: EffectTotals | null;
  classProficiencies?: string[];
  alreadyProficient?: Proficiencies | null;
  stoneAxeWeapons?: string[];
};

type WeaponContext = Required<EquipmentListOptions> & {
  equipment?: Partial<DraftEquipment>;
  unproficientWeaponIds: string[];
  wearingHeavyArmor: boolean;
};

// Dados prontos para a ficha final (abas Defesa, Poderes, Magias e
// Equipamento). Só monta e formata o que o motor de regras já calculou.

export const SIZE_LABELS: Readonly<Record<string, string>> = Object.freeze({
  tiny: "Minúsculo",
  small: "Pequeno",
  medium: "Médio",
  large: "Grande",
  huge: "Enorme",
  colossal: "Colossal",
});

// Descrição de um poder, seja ele geral, da Tormenta, concedido, de origem ou
// de classe. Devolve texto vazio quando o catálogo não traz descrição.
export function getPowerDescription(id: string, classId?: string) {
  return (
    generalPowers[id]?.description ||
    tormentaPowers[id]?.description ||
    distinctionPowers[id]?.description ||
    divineGifts[id]?.description ||
    grantedPowers[id]?.description ||
    originPowers[id]?.description ||
    (classId &&
      classPowers[classId]?.find((power) => power.id === id)?.description) ||
    Object.values(classPowers)
      .flat()
      .find((power) => power.id === id)?.description ||
    ""
  );
}

export function getClassFeatureDescription(classId: string, featureId: string) {
  return (
    classFeatureDescriptions[`${classId}:${featureId}`]?.description ||
    classFeatureDescriptions[featureId]?.description ||
    ""
  );
}

// Nome de um poder de raça com as escolhas extras (perícia, magia, opção).
// Magias escolhidas em Foco em Magia e em Especialização em Magia.
function getFocusSpellNames(
  powerId: string,
  powerChoices: readonly SheetPowerChoice[],
) {
  const names = powerChoices
    .filter(({ id }) => id === powerId)
    .flatMap(
      ({ options }) =>
        spellsByName.find(({ id }) => id === options?.focusSpellId)?.name || [],
    );

  return names.length ? `Escolhida: ${names.join(", ")}.` : "";
}

function formatRacePowerName(id: string, options: PowerChoiceOptions = {}) {
  const power = racePowers[id];
  const details = (power?.options || [])
    .map(({ key, kind, labels }) => {
      // Cada opção de um poder de raça guarda um id só.
      const value = options?.[key] as string | undefined;

      if (!value) {
        return "";
      }

      if (kind === "classPower") {
        const ref = parseClassPowerRef(value);

        return ref ? `${classes[ref.classId]!.name}: ${ref.power.name}` : "";
      }

      if (kind === "skill") {
        return getSkillName(value);
      }

      return labels?.[value] ?? getRaceChoiceValueLabel(value);
    })
    .filter(Boolean);

  return details.length > 0
    ? `${power?.name || id} (${details.join(", ")})`
    : power?.name || id;
}

// Descrição de um poder de raça, com o poder emprestado (Diferentão) ou o
// que o motor aplica do familiar (Ex-Familiar).
function describeRacePower(id: string, options: PowerChoiceOptions = {}) {
  const power = racePowers[id];
  const extra: string[] = [];

  if (id === "diferentao") {
    const ref = parseClassPowerRef(options?.powerRef);

    if (ref) {
      extra.push(
        `Poder escolhido: ${ref.power.name}. ${ref.power.effectDescription || ref.power.description || ""}`.trim(),
      );
    }
  }

  if (id === "ex-familiar" && options?.familiarId) {
    extra.push(describeFamiliarEffect(options.familiarId));
  }

  return [power?.description || "", ...extra].filter(Boolean).join(" ");
}

// Poderes e habilidades da ficha, agrupados em racial, classe e "poderes e
// benefícios" (gerais, da Tormenta, de origem, divindade e concedidos).
// Devoção ampla e fundamentalismo (Deuses de Arton) como entradas da ficha.
function describeDevotion({
  deityId,
  broadDevotion,
  classId,
  fundamentalist,
  fundamentalistDogmaKind,
}: Devotion) {
  const entries: SheetEntry[] = [];

  if (broadDevotion) {
    entries.push({
      id: "devotion-broad",
      name: `Devoção ampla: ${BROAD_DEVOTION_NAMES[broadDevotion]}`,
      description:
        "Não recebe poderes concedidos e, em compensação, ganha +2 PM por patamar.",
    });
  }

  if (fundamentalist) {
    const kind =
      (
        {
          paladin: "paladin",
          druid: "druid",
          cleric: "priest",
          friar: "priest",
        } as Record<string, string>
      )[classId!] || fundamentalistDogmaKind;
    const dogma = getFundamentalistDogma({
      deityId,
      kind,
      broad: broadDevotion,
    });

    entries.push({
      id: "devotion-fundamentalist",
      name: "Fundamentalista",
      description: [
        "Segue dogmas rígidos, além das Obrigações & Restrições, em troca de um poder extra. Só pode usar a arma preferida da divindade.",
        dogma ? `Dogma: ${dogma}` : "",
      ]
        .filter(Boolean)
        .join(" "),
    });
  }

  return entries;
}

// Parceiros e montarias escolhidos: entram na lista de poderes com o texto do
// poder escolhido (os de nível inferior valem de forma cumulativa).
// Parceiros e montarias para a ficha: nome, nível do parceiro, detalhes de uso
// e o resumo dos benefícios de cada nível já alcançado.
export function buildPartnerGroups(partners: PartnerEntry[] | undefined) {
  const groups: { partners: PartnerCard[]; mounts: PartnerCard[] } = {
    partners: [],
    mounts: [],
  };

  (Array.isArray(partners) ? partners : []).forEach((entry, position) => {
    const partner = partnerCatalog[entry?.id];

    if (!partner || !PARTNER_LEVELS.includes(entry.level!)) {
      return;
    }

    const upTo = PARTNER_LEVELS.slice(
      0,
      PARTNER_LEVELS.indexOf(entry.level!) + 1,
    );
    const details = [
      partner.kind === "mount"
        ? entry.mounted
          ? "Montado: os bônus numéricos valem na ficha."
          : "Desmontado: os bônus numéricos não valem na ficha."
        : "",
      entry.skills?.length
        ? `Perícias: ${entry.skills.map((id) => skills[id]?.name || id).join(", ")}.`
        : "",
      entry.fromOrigin ? "Concedido pela origem; não evolui." : "",
      entry.fromGrant ? "Concedido por um poder ou habilidade." : "",
      entry.outsideLimit ? "Não conta no limite de parceiros." : "",
    ].filter(Boolean);

    groups[partner.kind === "mount" ? "mounts" : "partners"].push({
      id: `partner-${entry.fromGrant || entry.fromOrigin || "escolha"}-${partner.id}-${position}`,
      name: partner.name,
      level: entry.level!,
      badge: PARTNER_LEVEL_LABELS[entry.level!]!,
      details,
      description: [
        partner.description,
        ...upTo.map(
          (level) => `${PARTNER_LEVEL_LABELS[level]}: ${partner.levels[level]}`,
        ),
      ]
        .filter(Boolean)
        .join(" "),
    });
  });

  return groups;
}

export function buildPowerGroups({
  raceId,
  raceSelections,
  classId,
  classFeaturesByLevel,
  selectedPowerIds = [],
  powerChoices = [],
  originId = null,
  originSelections = {},
  devotion = null,
  distinctionIds = [],
  divineStatus = 0,
  ageEntries = [],
}: {
  raceId?: string;
  raceSelections?: RaceSelections;
  classId: string;
  classFeaturesByLevel?: readonly { classId: string; features: string[] }[];
  selectedPowerIds?: string[];
  powerChoices?: readonly SheetPowerChoice[];
  originId?: string | null;
  originSelections?: OriginSelections;
  devotion?: Devotion | null;
  distinctionIds?: string[];
  divineStatus?: number;
  ageEntries?: SheetEntry[];
}) {
  const racial = raceId
    ? getRaceFeatureDetails(raceId, raceSelections || {}).map(
        ({ id, name, description }) => ({
          id: `race-${id}`,
          name,
          description: description || "",
        }),
      )
    : [];

  // Poderes de raça (criação e níveis), com as informações extras escolhidas.
  const racePowerEntries = [
    ...getCreationRacePowerIds(raceId!, raceSelections || {}).map((id) => ({
      id,
      options: raceSelections?.powerOptions?.[id],
    })),
    ...powerChoices.filter(({ type }) => type === "race"),
  ].map(({ id, options }, index) => ({
    id: `race-power-${id}-${index}`,
    name: formatRacePowerName(id, options),
    description: describeRacePower(id, options),
  }));

  const seenFeatures = new Set<string>();
  const classEntries: SheetEntry[] = [];

  for (const { classId: levelClassId, features } of classFeaturesByLevel ||
    []) {
    for (const featureId of features) {
      const key = `${levelClassId}:${featureId}`;

      if (!seenFeatures.has(key)) {
        seenFeatures.add(key);
        classEntries.push({
          id: `class-${key}`,
          name: getFeatureLabel(featureId),
          description: getClassFeatureDescription(levelClassId, featureId),
        });
      }
    }
  }

  const counts = new Map<string, number>();
  const choices = new Map<string, SheetPowerChoice>();

  for (const id of selectedPowerIds) {
    counts.set(id, (counts.get(id) || 0) + 1);
  }

  // Poderes de distinção aparecem um a um (os do Exegeta têm o conceito
  // escolhido), precedidos pela Marca de cada distinção conquistada.
  const distinctionEntries = [
    ...distinctionIds
      .filter((id) => distinctions[id])
      .map((id) => ({
        id: `distinction-mark-${id}`,
        name: `${distinctions[id]!.mark.name} (${distinctions[id]!.name})`,
        description: distinctions[id]!.mark.description,
      })),
    ...powerChoices
      .filter(({ type }) => type === "distinction")
      .map((choice, index) => {
        const concept = [...akzathOuterConcepts, ...akzathInnerConcepts].find(
          ([conceptId]) => conceptId === choice.options?.conceptId,
        );
        // A evolução só aceita poderes do catálogo.
        const base = distinctionPowers[choice.id]!;

        return {
          id: `distinction-power-${choice.id}-${index}`,
          name: concept ? `${base.name} (${concept[1]})` : base.name,
          description: concept
            ? concept[concept.length - 1]!
            : base.description,
        };
      }),
  ];

  for (const choice of powerChoices.filter(
    ({ type }) => type !== "race" && type !== "distinction",
  )) {
    // "Truque Mágico" (classe) e "Truque de Mágica" (origem) têm o mesmo id.
    const key =
      choice.type === "class" && originPowers[choice.id]
        ? `class-${choice.id}`
        : choice.id;

    counts.set(key, (counts.get(key) || 0) + 1);
    choices.set(key, choice);
  }

  const powers: SheetEntry[] = [];

  for (const [key, count] of counts.entries()) {
    const choice = choices.get(key);
    const id = choice?.id ?? key;
    const owner = choice?.classId || classId;
    const classPower =
      originPowers[id] && choice?.type !== "class"
        ? undefined
        : classPowers[owner]?.find((power) => power.id === id);
    const name = classPower?.name ?? getPowerName(id);
    const choiceLines =
      id === originId
        ? describeOriginChoices(originId, originSelections, {
            attributes: ATTRIBUTE_LABELS,
          })
        : [];
    const entry = {
      id: `power-${key}`,
      name: count > 1 ? `${name} (${count}x)` : name,
      description: [
        classPower?.description || getPowerDescription(id, owner),
        ...choiceLines,
        getFocusSpellNames(id, powerChoices),
        id === "ecclesiastical-authority" && devotion?.deityId
          ? `Variante de Deuses de Arton: ${ecclesiasticalAuthorityByDeity[devotion.deityId] || ""}`
          : "",
      ]
        .filter(Boolean)
        .join(" "),
    };

    (classPower ? classEntries : powers).push(entry);
  }

  powers.push(...distinctionEntries);
  powers.push(...ageEntries);

  if (divineStatus > 0) {
    powers.push({
      id: "divine-status",
      name: `Deus menor (status divino ${divineStatus})`,
      description: `${divineStatusDescriptions[divineStatus]} É devoto de si mesmo e pode ter até ${maxDivineGifts(divineStatus)} dádivas. Benefícios de dádivas contam como bônus de estruturas e não se acumulam com bases, domínios ou negócios.`,
    });
  }

  if (devotion) {
    powers.push(...describeDevotion(devotion));
  }

  // Futura Lenda: o poder de classe escolhido na origem.
  const originClassPower = originSelections.classPower
    ? parseClassPowerRef(originSelections.classPower)
    : null;

  if (originId && originClassPower) {
    classEntries.push({
      id: `origin-class-power-${originClassPower.powerId}`,
      name: originClassPower.power.name,
      description:
        originClassPower.power.effectDescription ||
        originClassPower.power.description ||
        "",
    });
  }

  return {
    racial: [...racial, ...racePowerEntries],
    classFeatures: classEntries,
    powers,
  };
}

// Magias arcanas e divinas compartilham o id: vale a primeira da lista.
const SPELLS_BY_ID = new Map<string, Spell>();
for (const spell of spellsByName) {
  if (!SPELLS_BY_ID.has(spell.id)) {
    SPELLS_BY_ID.set(spell.id, spell);
  }
}
const ARMORS_BY_ID = new Map(armors.map((armor) => [armor.id, armor]));

// 1 quadrado equivale a 1,5 m.
export function metersToSquares(meters: number) {
  return Math.round((meters / 1.5) * 10) / 10;
}

function movementRow(label: string, meters: number) {
  return { label, meters, squares: metersToSquares(meters) };
}

export function buildMovementRows(movement: Movement | null | undefined) {
  if (!movement) {
    return [];
  }

  const rows = [movementRow("Terrestre", movement.land)];

  if (movement.climbing) {
    rows.push(movementRow("Escalada", movement.climbing));
  }

  if (movement.swimming) {
    rows.push(movementRow("Natação", movement.swimming));
  }

  if (movement.flight) {
    rows.push(movementRow("Voo", movement.flight.movement));
  }

  return rows;
}

export function buildDefenseBreakdown({
  defense,
  equipmentLoad,
}: {
  defense?: number | null;
  equipmentLoad?: SheetEquipmentLoad | null;
}) {
  if (defense === undefined || defense === null) {
    return null;
  }

  const armor = equipmentLoad?.armorDefense || 0;
  const shield = equipmentLoad?.shieldDefense || 0;

  return {
    total: defense,
    base: 10,
    armor,
    shield,
    // Atributos, habilidades e itens que somam à Defesa.
    other: defense - 10 - armor - shield,
    armorPenalty: equipmentLoad?.armorPenalty || 0,
  };
}

// Magias concedidas pela raça e pela origem, em grupos próprios (não contam no
// limite de magias da classe). Mostram o atributo-chave e a CD quando definidos.
function buildGrantedSpellGroups(
  granted: GrantedSpellContext["granted"] = [],
  { attributes, level }: Omit<GrantedSpellContext, "granted"> = {},
) {
  const groups = new Map<string, SpellGroup>();

  for (const entry of granted) {
    const key = `granted-${entry.source}-${entry.sourceName}`;
    const attribute = entry.attribute;
    const difficulty = getGrantedSpellDifficulty(attribute, attributes, level);
    const details = [
      attribute
        ? `Atributo-chave: ${ATTRIBUTE_LABELS[attribute] || attribute}${difficulty === null ? "" : ` (CD ${difficulty})`}.`
        : "Atributo-chave não definido pelo livro; use o da sua conjuração.",
      ...entry.notes,
    ].join(" ");
    const group: SpellGroup = groups.get(key) || {
      classId: key,
      className: entry.sourceName,
      label: `Magias concedidas (${entry.sourceName})`,
      spells: [],
    };

    group.spells.push({
      id: entry.spellId,
      name: entry.name,
      circle: entry.circle,
      attribute: attribute ?? null,
      description: [details, entry.description].filter(Boolean).join(" "),
    });
    groups.set(key, group);
  }

  return [...groups.values()];
}

export function buildKnownSpells(
  knownSpellsByClass: Record<string, string[]> = {},
  grantedContext?: GrantedSpellContext,
): SpellGroup[] {
  const classGroups = buildClassSpellGroups(knownSpellsByClass);

  return grantedContext
    ? [
        ...classGroups,
        ...buildGrantedSpellGroups(grantedContext.granted, grantedContext),
      ]
    : classGroups;
}

function buildClassSpellGroups(
  knownSpellsByClass: Record<string, string[]> = {},
): SpellGroup[] {
  return Object.entries(knownSpellsByClass).flatMap(([classId, ids]) => {
    const spells = (ids || [])
      .map((id) => SPELLS_BY_ID.get(id)!)
      .filter(Boolean)
      .map((spell) => ({
        id: spell.id,
        name: spell.name,
        circle: spell.circle,
        description: spell.description || "",
      }))
      .sort(
        (a, b) => a.circle - b.circle || a.name.localeCompare(b.name, "pt-BR"),
      );

    return spells.length > 0
      ? [{ classId, className: classes[classId]?.name || classId, spells }]
      : [];
  });
}

const RANGE_LABELS: Readonly<Record<string, string>> = Object.freeze({
  short: "curto",
  medium: "médio",
  long: "longo",
  special: "especial",
});

const DAMAGE_TYPE_LABELS: Readonly<Record<string, string>> = Object.freeze({
  slashing: "corte",
  piercing: "perfuração",
  bludgeoning: "impacto",
  "slashing/piercing": "corte/perfuração",
  "bludgeoning/piercing": "impacto/perfuração",
  acid: "ácido",
});

const plural = (count: number, one: string, many: string) =>
  count === 1 ? one : many;

export const spacesLabel = (spaces?: number | null) =>
  Number.isFinite(spaces)
    ? `${String(spaces).replace(".", ",")} ${plural(spaces!, "espaço", "espaços")}`
    : "";

function weaponDetails(weapon: Weapon) {
  return [
    weapon.attackBonus && `Ataque +${weapon.attackBonus}`,
    weapon.damage && `Dano ${weapon.damage}`,
    weapon.damageBonus && `Dano +${weapon.damageBonus}`,
    weapon.critical && `Crítico ${weapon.critical}`,
    weapon.range && `Alcance ${RANGE_LABELS[weapon.range] || weapon.range}`,
    DAMAGE_TYPE_LABELS[weapon.damageType!],
    spacesLabel(weapon.spaces),
  ].filter(Boolean) as string[];
}

function armorDetails(armor: Armor) {
  return [
    Number.isFinite(armor.defenseBonus) && `Defesa +${armor.defenseBonus}`,
    armor.armorPenalty > 0 && `Penalidade de armadura ${armor.armorPenalty}`,
    spacesLabel(armor.spaces),
  ].filter(Boolean) as string[];
}

// Dano, defesa, espaços e texto de um item, do catálogo ou personalizado.
export function describeEquipmentEntry(
  entry: EquipmentEntry,
): EntryDescription {
  if (entry.type === "custom") {
    return {
      details: Number.isFinite(entry.value) ? [`Valor T$ ${entry.value}`] : [],
      description: entry.description || "",
      spaces: Number.isFinite(entry.spaces) ? entry.spaces! : null,
    };
  }

  const catalogItem = inventoryOptions.find(
    (item) => item.type === entry.type && item.id === entry.id,
  );

  if (!catalogItem) {
    return { details: [], description: "", spaces: null };
  }

  const spaces = Number.isFinite(catalogItem.spaces)
    ? catalogItem.spaces!
    : null;

  // O `type`, igual ao da linha, diz de que catálogo o item veio.
  if (entry.type === "weapon") {
    return {
      details: weaponDetails(catalogItem as Weapon),
      description:
        (catalogItem as Weapon).effect ||
        (catalogItem as Weapon).description ||
        "",
      spaces,
    };
  }

  if (entry.type === "armor") {
    return {
      details: armorDetails(catalogItem as Armor),
      description: (catalogItem as Armor).effect || "",
      spaces,
    };
  }

  return {
    details: [spacesLabel(catalogItem.spaces)].filter(Boolean),
    description: (catalogItem as EquipmentItem).effect || "",
    spaces,
  };
}

const GROUP_LABELS: Readonly<Record<string, string>> = Object.freeze({
  weapon: "Armas",
  armor: "Armaduras e escudos",
  item: "Itens",
  ammunition: "Munição",
  custom: "Outros itens",
});

// Encantos da peça: nome e texto de cada um (os efeitos de ficha já entram
// nos cálculos; o restante é só consulta).
function describeEnchantments(ids: string[] | undefined) {
  const lines = (ids || [])
    .map((id) => getEnchantment(id)!)
    .filter(Boolean)
    .map(({ name, description }) => `${name}: ${description}`);

  return lines.length ? `Encantos — ${lines.join(" ")}` : "";
}

function withEnchantments(description: EntryDescription, ids: string[]) {
  const text = describeEnchantments(ids);

  return text
    ? {
        ...description,
        description: [description.description, text].filter(Boolean).join(" "),
      }
    : description;
}

// Bônus de arma vindos da origem (proficiência, dano, ataque, ameaça).
function annotateWeaponWithOrigin(
  description: EntryDescription,
  entry: EquipmentEntry,
  context: WeaponContext,
) {
  if (entry.type !== "weapon") {
    return description;
  }

  const weapon = inventoryOptions.find(
    (item) => item.type === "weapon" && item.id === entry.id,
  ) as Weapon | undefined;
  const lines = [
    ...(context.unproficientWeaponIds?.includes(entry.id)
      ? [
          `Sem proficiência: ${WEAPON_PROFICIENCY_PENALTY} nos testes de ataque.`,
        ]
      : []),
    ...(context.stoneAxeWeapons.includes(weapon?.baseId ?? entry.id)
      ? ["Machado de Pedra: +1 no teste de ataque e no dano."]
      : []),
    ...(context.originEffects
      ? getOriginWeaponBonuses(context.originEffects, weapon, context).lines
      : []),
  ];

  return lines.length === 0
    ? description
    : {
        ...description,
        description: [description.description, ...lines]
          .filter(Boolean)
          .join(" "),
      };
}

export function buildEquipmentList(
  equipment: Partial<DraftEquipment> | undefined,
  equipmentLoad: SheetEquipmentLoad | null | undefined,
  {
    originEffects = null,
    classProficiencies = [],
    alreadyProficient = null,
    stoneAxeWeapons = [],
  }: EquipmentListOptions = {},
) {
  const armor = ARMORS_BY_ID.get(equipment?.armorId as string);
  const shield = ARMORS_BY_ID.get(equipment?.shieldId as string);
  const groups = new Map<string, SheetEquipmentEntry[]>();
  const add = (type: string, entry: SheetEquipmentEntry) => {
    if (!groups.has(type)) {
      groups.set(type, []);
    }
    groups.get(type)!.push(entry);
  };

  const wornIds = [equipment?.armorId, equipment?.shieldId].filter(Boolean);
  const inventory = equipment?.items || [];

  // Armadura e escudo em uso também costumam estar no inventário: só entram
  // à parte quando não estiverem lá.
  for (const worn of [armor, shield].filter(Boolean) as Armor[]) {
    if (
      !inventory.some((entry) => entry.type === "armor" && entry.id === worn.id)
    ) {
      add("armor", {
        id: `worn-${worn.id}`,
        name: worn.name,
        quantity: 1,
        worn: true,
        details: armorDetails(worn),
        description: [
          worn.effect,
          describeEnchantments(
            worn === armor
              ? equipment?.armorEnchantmentIds
              : equipment?.shieldEnchantmentIds,
          ),
        ]
          .filter(Boolean)
          .join(" "),
        spaces: Number.isFinite(worn.spaces) ? worn.spaces : null,
      });
    }
  }

  // Item personalizado sem nome não passa da importação nem da tela.
  inventory.forEach((entry, index) => {
    add(entry.type in GROUP_LABELS ? entry.type : "item", {
      id: `item-${index}`,
      name: getInventoryItemName(entry)!,
      quantity: entry.quantity ?? 1,
      worn: entry.type === "armor" && wornIds.includes(entry.id),
      ...withEnchantments(
        annotateWeaponWithOrigin(describeEquipmentEntry(entry), entry, {
          originEffects,
          equipment,
          classProficiencies,
          alreadyProficient,
          stoneAxeWeapons,
          unproficientWeaponIds: equipmentLoad?.unproficientWeaponIds || [],
          wearingHeavyArmor: Boolean(equipmentLoad?.wearingHeavyArmor),
        }),
        [
          ...(entry.enchantmentIds || []),
          ...(entry.type === "armor" && entry.id === armor?.id
            ? equipment?.armorEnchantmentIds || []
            : []),
          ...(entry.type === "armor" && entry.id === shield?.id
            ? equipment?.shieldEnchantmentIds || []
            : []),
        ],
      ),
    });
  });

  return {
    armorName: armor?.name || "",
    shieldName: shield?.name || "",
    items: (equipment?.items || []).map((entry) => ({
      name: getInventoryItemName(entry)!,
      quantity: entry.quantity ?? 1,
    })),
    groups: Object.keys(GROUP_LABELS)
      .filter((type) => groups.has(type))
      .map((type) => ({
        id: type,
        label: GROUP_LABELS[type]!,
        entries: groups.get(type)!,
      })),
    carriedSpaces: equipmentLoad?.carriedSpaces ?? null,
    carryingCapacity: equipmentLoad?.carryingCapacity ?? null,
    overloaded: Boolean(equipmentLoad?.overloaded),
  };
}

const RESISTANCE_LABELS: Readonly<Record<string, string>> = Object.freeze({
  all: "todos os testes de resistência",
  mental: "efeitos mentais",
  fear: "medo",
  spirits: "espíritos",
  magic: "magia",
  divineMagic: "magia divina",
  poison: "veneno",
  tormenta: "efeitos da Tormenta",
  traps: "armadilhas",
  movement: "efeitos de movimento",
});

const REDUCTION_LABELS: Readonly<Record<string, string>> = Object.freeze({
  cold: "frio",
  darkness: "trevas",
  fire: "fogo",
  acid: "ácido",
  cut: "corte",
  electricity: "eletricidade",
});

// Resistências e reduções de dano (equipamento e origem) para a aba Defesa.
export function buildDefenseTraits({
  equipmentLoad,
  originEffects,
}: {
  equipmentLoad?: SheetEquipmentLoad | null;
  originEffects: EffectTotals | null;
}) {
  const combat = equipmentLoad?.combatEffects || {};
  const origin = getOriginDefenseTraits(originEffects, {
    wearingHeavyArmor: Boolean(equipmentLoad?.wearingHeavyArmor),
  });
  const lines: string[] = [];
  const resistances: Record<string, number> = { ...origin.resistances };

  if (combat.magicResistance) {
    resistances.magic = (resistances.magic || 0) + combat.magicResistance;
  }

  for (const [target, bonus] of Object.entries(resistances)) {
    lines.push(
      `Resistência a ${RESISTANCE_LABELS[target] || target} +${bonus}.`,
    );
  }

  const reduction = (combat.damageReduction || 0) + origin.damageReduction;

  if (reduction) {
    lines.push(`Redução de dano ${reduction}.`);
  }

  const byType: Record<string, number> = { ...origin.damageReductionByType };

  for (const [type, amount] of Object.entries(
    combat.damageReductionByType || {},
  )) {
    byType[type] = (byType[type] || 0) + amount;
  }

  for (const [type, amount] of Object.entries(byType)) {
    lines.push(`Redução de ${REDUCTION_LABELS[type] || type} ${amount}.`);
  }

  // Armadura ou escudo sem proficiência.
  lines.push(
    ...(equipmentLoad?.useWarnings || []).filter((line) =>
      line.includes("penalidade de armadura"),
    ),
  );

  for (const immunity of originEffects?.immunities || []) {
    lines.push(`Imunidade a ${immunity} (poder concedido).`);
  }

  if (originEffects?.darkvisionFromPower) {
    lines.push("Visão no escuro (poder concedido).");
  }

  if (originEffects?.grantsDarkvision) {
    lines.push("Visão no escuro (origem).");
  }

  if (originEffects?.unarmedDamage) {
    lines.push(
      `+${originEffects.unarmedDamage} em rolagens de dano com armas naturais e ataques desarmados.`,
    );
  }

  if (
    originEffects?.whenNoHeavyArmor?.weaponDamage &&
    !equipmentLoad?.wearingHeavyArmor
  ) {
    lines.push(
      `+${originEffects.whenNoHeavyArmor.weaponDamage} em rolagens de dano com armas (sem armadura pesada).`,
    );
  }

  return lines;
}

// Experiência necessária para alcançar o nível (tabela do livro, p. 35).
export function getLevelExperience(level: number) {
  return characterLevels.find((entry) => entry.level === level)?.experience;
}

// Dinheiro do personagem: o saldo inicial somado ao que a origem concedeu.
// Devolve `null` quando nada foi definido ainda.
export function getCharacterMoney({
  initialMoney,
  originMoneyBonus,
}: Pick<SheetCharacter, "initialMoney" | "originMoneyBonus"> = {}) {
  const hasInitial = typeof initialMoney === "number";
  const bonus = Number(originMoneyBonus) || 0;

  return hasInitial || bonus > 0
    ? (hasInitial ? initialMoney : 0) + bonus
    : null;
}

// No 1º nível o dinheiro inicial vem de uma rolagem de 4d6. Sem ela (por
// exemplo, ao cancelar uma subida de nível), a ficha oferece a rolagem.
export function needsInitialMoneyRoll({
  progressionSummary,
  initialMoneyState,
}: {
  progressionSummary?: { characterLevel?: number } | null;
  initialMoneyState?: { value: number | null } | null;
} = {}) {
  return (
    (progressionSummary?.characterLevel ?? 1) === 1 &&
    typeof initialMoneyState?.value !== "number"
  );
}

const COMPANION_SIZE_LABELS: Record<string, string> = {
  ...Object.fromEntries(
    Object.values(trainerCompanionSizes).map(({ id, name }) => [id, name]),
  ),
  huge: "Enorme",
};

function describeTrickOption(
  trick: { option?: string | null },
  option: string | undefined,
) {
  if (!option) {
    return "";
  }
  if (trick.option === "movementMode") {
    return trainerMovementModes[option] || option;
  }
  if (trick.option === "maneuver") {
    return trainerManeuvers[option] || option;
  }
  if (trick.option === "energy") {
    return trainerBreathEnergies[option] || option;
  }
  if (trick.option === "spell") {
    return spellsByName.find(({ id }) => id === option)?.name || option;
  }
  if (trick.option === "attributes") {
    const [major, minor] = option.split("|") as [AttributeId, AttributeId];
    if (!major || !minor) {
      return "";
    }
    return `+2 ${ATTRIBUTE_LABELS[major]}, +1 ${ATTRIBUTE_LABELS[minor]}`;
  }
  return option;
}

// Melhores amigos e mascotes do Treinador (Heróis de Arton, pp. 16–21).
function buildTrainerCompanions({
  draft,
  progressionSummary,
  validation,
}: Pick<CreationCharacter, "draft" | "progressionSummary" | "validation">) {
  const trainerLevel =
    progressionSummary?.classLevels?.trainer ??
    (draft.classId === "trainer" ? 1 : 0);

  if (!trainerLevel) {
    return { companions: [], mascots: [] };
  }

  const build =
    progressionSummary?.trainerBuild ??
    collectTrainerBuild([
      { classId: "trainer", featureChoices: draft.classFeatureChoices || {} },
    ]);
  const attributes =
    progressionSummary?.effectiveAttributes ?? validation.attributes ?? {};
  const characterLevel = Math.max(
    trainerLevel,
    Object.values(progressionSummary?.classLevels || {}).reduce(
      (total, level) => total + level,
      0,
    ),
  );

  const companions = build.companions
    .filter(
      ({ definition }) =>
        trainerCompanionTypes[definition.type!] && definition.size,
    )
    .map((companion, index) => {
      const sheet = getTrainerCompanionSheet(companion, {
        trainerLevel,
        characterLevel,
        trainerCharisma: attributes.charisma || 0,
        training: build.training,
      });
      const signedValue = (value: number) =>
        value >= 0 ? `+${value}` : `${value}`;
      const weapon = sheet.naturalWeapons;

      return {
        id: `companion-${index}`,
        title: `Melhor amigo${build.companions.length > 1 ? ` ${index + 1}` : ""}: ${
          trainerCompanionTypes[sheet.type!]!.name
        } ${COMPANION_SIZE_LABELS[sheet.size!]}`,
        lines: [
          `PV ${sheet.hitPoints} · Defesa ${sheet.defense}${
            sheet.damageReduction ? ` · RD ${sheet.damageReduction}` : ""
          } · Deslocamento ${sheet.movement.walk} m`,
          `Atributos: ${Object.entries(sheet.attributes)
            .map(
              ([id, value]) =>
                `${ATTRIBUTE_LABELS[id as AttributeId]} ${signedValue(value)}`,
            )
            .join(", ")}`,
          weapon.count > 0
            ? `Ataque: ${weapon.count} arma(s) natural(is), 1d8${
                weapon.damageSteps ? ` (+${weapon.damageSteps} passo)` : ""
              }, ${trainerNaturalWeaponTypes[companion.definition.weaponType!]?.toLowerCase() || "—"}, ataque ${signedValue(weapon.attackBonus)}, margem de ameaça ${20 - weapon.threatMargin}`
            : "Sem arma natural (Anatomia Humanoide)",
          `Perícias: ${Object.entries(sheet.skills)
            .filter(([, skill]) => skill.trained)
            .map(
              ([id, skill]) =>
                `${getSkillName(id)} ${signedValue(skill.bonus)}`,
            )
            .join(", ")}`,
        ],
        tricks: companion.grants.flatMap(({ trickId, option }, trickIndex) => {
          const trick = trainerCompanionTricks[trickId!];

          // O truque fica vazio enquanto a pessoa ainda preenche o nível.
          if (!trick) {
            return [];
          }

          const detail = describeTrickOption(trick, option);

          return [
            {
              id: `${trickId}-${trickIndex}`,
              name: detail ? `${trick.name} (${detail})` : trick.name,
              description: trick.description,
            },
          ];
        }),
      };
    });

  return {
    companions,
    mascots: build.mascots
      .filter((id) => trainerMascots[id!])
      .map((id) => ({
        id,
        name: trainerMascots[id!]!.name,
        description: trainerMascots[id!]!.description,
      })),
  };
}

// Magias que a raça, a origem, os deuses e as distinções dão ao personagem.
export const getSheetGrantedSpells = (
  draft: SheetCharacter["draft"],
  progression?: {
    powerChoices?: SheetPowerChoice[];
    classLevels?: Record<string, number>;
  } | null,
) =>
  getGrantedSpells({
    raceId: draft.raceId,
    raceChoices: draft.raceSelections,
    originId: draft.originId,
    originSelections: draft.originSpecialSelections,
    deityPowerIds: draft.deityPowers,
    distinctionPowerIds: (progression?.powerChoices || [])
      .filter(({ type }) => type === "distinction")
      .map(({ id }) => id),
    classLevels: progression?.classLevels || {
      [draft.classId]: 1,
    },
    racePowerChoices: [
      ...getCreationRacePowerIds(draft.raceId, draft.raceSelections).map(
        (id) => ({
          id,
          options: draft.raceSelections?.powerOptions?.[id],
        }),
      ),
      ...(progression?.powerChoices || []).filter(
        ({ type }) => type === "race",
      ),
    ],
  });

export function buildSheetView(character: SheetCharacter) {
  const { draft, validation, progressionSummary, view, selectedRace } =
    character;
  const stats = progressionSummary?.stats ?? validation.derivedStats;
  const equipmentLoad = view.summaryEquipmentLoad;

  const characterLevel = Math.max(
    1,
    Object.values(progressionSummary?.classLevels || {}).reduce(
      (total, level) => total + level,
      0,
    ),
  );
  const originEffects = combineOriginEffects(
    combineOriginEffects(
      combineOriginEffects(
        getOriginEffects(
          ageAllowsOrigin(draft.ageBracket) ? draft.originId : null,
          draft.originSpecialSelections,
          { raceId: draft.raceId },
        ),
        getGrantedPowerEffects(
          [
            ...(draft.deityId ? draft.deityPowers || [] : []),
            ...(progressionSummary?.bloodlineGrantedPowerIds || []),
          ],
          {
            level: characterLevel,
            // Nulo com atributos inválidos, até a evolução mandar o resumo.
            attributes:
              progressionSummary?.effectiveAttributes ??
              validation.attributes ??
              {},
          },
        ),
      ),
      getSuraggelHeritageEffects(draft.raceId, draft.raceSelections, {
        level: characterLevel,
      }),
    ),
    getAgeEffects(draft, { level: characterLevel }),
  );
  // Só a primeira classe concede as proficiências iniciais.
  const proficiencies = withCommonProficiencies(
    progressionSummary?.proficiencies?.length
      ? progressionSummary.proficiencies
      : classes[draft.classId]?.proficiencies,
  );

  const alreadyProficient = collectProficiencies({
    base: proficiencies,
    raceId: draft.raceId,
    raceChoices: draft.raceSelections,
  });
  const weaponContext = {
    originEffects,
    classProficiencies: proficiencies,
    alreadyProficient,
    stoneAxeWeapons:
      draft.classId === "stone-axe" ||
      progressionSummary?.classLevels?.["stone-axe"]
        ? [...stoneAxeWeaponIds, ...proficiencies]
        : [],
  };

  return {
    trainer: buildTrainerCompanions({ draft, progressionSummary, validation }),
    partnerGroups: buildPartnerGroups(progressionSummary?.partnerEntries),
    proficiencies,
    name: draft.name.trim() || "Personagem sem nome",
    imageUrl: draft.imageUrl,
    subtitle: `${selectedRace?.name || "Raça"} · ${view.summaryClassLabel}`,
    level: view.summaryLevel,
    experience: Math.max(
      draft.experience,
      getLevelExperience(view.summaryLevel) ?? 0,
    ),
    money: getCharacterMoney(character),
    size: SIZE_LABELS[stats?.size as string] || "—",
    movement: buildMovementRows(stats?.movement),
    defense: buildDefenseBreakdown({
      defense: view.summaryDefense,
      equipmentLoad,
    }),
    powerGroups: buildPowerGroups({
      raceId: draft.raceId,
      raceSelections: draft.raceSelections,
      classId: draft.classId,
      classFeaturesByLevel:
        // Sem a evolução, `undefined > 0` é falso.
        (progressionSummary?.classFeaturesByLevel?.length as number) > 0
          ? progressionSummary!.classFeaturesByLevel
          : [
              {
                classId: draft.classId,
                features: getClassLevelFeatures(draft.classId, 1).features,
              },
            ],
      selectedPowerIds: [
        ...view.selectedPowerIds,
        ...(progressionSummary?.bloodlineGrantedPowerIds || []),
      ],
      powerChoices: progressionSummary?.powerChoices,
      distinctionIds: progressionSummary?.levels?.some(
        ({ distinctionId }) => distinctionId,
      )
        ? getEffectiveDistinctionIds(progressionSummary.levels)
        : draft.distinctionIds || [],
      divineStatus: draft.divineStatus || 0,
      originId: ageAllowsOrigin(draft.ageBracket) ? draft.originId : null,
      originSelections: draft.originSpecialSelections,
      ageEntries: getAgeFeatureEntries(draft),
      devotion: {
        deityId: draft.deityId,
        broadDevotion: getBroadDevotion(draft),
        classId: draft.classId,
        fundamentalist: draft.fundamentalist,
        fundamentalistDogmaKind: draft.fundamentalistDogmaKind,
      },
    }),
    spells: buildKnownSpells(draft.knownSpellsByClass, {
      granted: getSheetGrantedSpells(draft, progressionSummary),
      attributes:
        progressionSummary?.effectiveAttributes ?? validation.attributes ?? {},
      level: view.summaryLevel,
    }),
    defenseTraits: buildDefenseTraits({ equipmentLoad, originEffects }),
    equipment: buildEquipmentList(
      draft.equipment,
      equipmentLoad,
      weaponContext,
    ),
    weaponContext,
  };
}
