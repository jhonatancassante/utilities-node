import {
  getPowerDescription,
  SIZE_LABELS,
} from "@/features/character-sheet/lib/sheet-view.ts";
import type {
  buildSheetView,
  SheetCharacter,
} from "@/features/character-sheet/lib/sheet-view.ts";
import { getPowerName, signed } from "@/features/character-sheet/lib/labels.ts";
import {
  calculateAttack,
  getAttackModes,
  isAdaptable,
  type AttackInput,
  type AttackWeapon,
} from "@/features/character-sheet/lib/rules/attacks.ts";
import {
  attributes,
  type AttributeId,
} from "@/features/character-sheet/lib/rules/data/attributes.ts";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.ts";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.ts";
import {
  catalystRules,
  spellRules,
  type SpellEffect,
  type SpellRule,
  type SpellSituation,
} from "@/features/character-sheet/lib/rules/data/spell-effects.ts";
import { tormentaPowers } from "@/features/character-sheet/lib/rules/data/tormenta-powers.ts";
import { getTrainingBonus } from "@/features/character-sheet/lib/rules/calculations.ts";
import type { AttackEffect } from "@/features/character-sheet/lib/rules/data/attack-effects.ts";
import { parseDiceFormula } from "@/features/character-sheet/lib/rules/dice.ts";
import { ageAllowsOrigin } from "@/features/character-sheet/lib/rules/age.ts";
import type { RestContext } from "@/features/character-sheet/lib/rules/rest.ts";
import { getItemUseSlot } from "@/features/character-sheet/lib/rules/equipment-use.ts";
import { armors } from "@/features/character-sheet/lib/rules/data/armors.ts";
import { getClassLevelFeatures } from "@/features/character-sheet/lib/rules/data/class-progressions.ts";
import {
  getRaceFeatureDetails,
  resolveRaceVariant,
} from "@/features/character-sheet/lib/rules/data/races.ts";
import {
  calculateSpellManaCost,
  validateSpellCasting,
  validateSpellEnhancements,
} from "@/features/character-sheet/lib/rules/spellcasting.ts";
import { getDruidWildShapeForm } from "@/features/character-sheet/lib/rules/class-powers.ts";
import { spellcastingRules } from "@/features/character-sheet/lib/rules/data/spellcasting.ts";
import {
  spells,
  type Spell,
  type SpellEnhancement,
} from "@/features/character-sheet/lib/rules/data/spells/index.ts";
import {
  weapons,
  type Weapon,
} from "@/features/character-sheet/lib/rules/data/weapons.ts";
import { getInventoryItemName } from "@/features/character-sheet/lib/rules/inventory-catalog.ts";
import { getOriginWeaponBonuses } from "@/features/character-sheet/lib/rules/origin-effects.ts";

// "19-20/x3", como nas tabelas de armas.
export const describeCritical = ({
  threat,
  multiplier,
}: {
  threat: number;
  multiplier: number;
}) => `${threat < 20 ? `${threat}-20` : "20"}/x${multiplier}`;

// "+2 no ataque, +5 no dano, 2 PM", para a opção na tela.
export function describeAttackOption({
  effect,
  mana,
  sustained,
}: {
  effect: AttackEffect;
  mana: number;
  sustained?: boolean;
}) {
  const { attack, damage, dice, steps, threat, defense } = effect;

  return [
    attack && `${signed(attack)} no ataque`,
    damage && `${signed(damage)} no dano`,
    dice && `+${dice} de dano`,
    steps && `dado de dano ${steps} ${steps > 1 ? "passos" : "passo"} maior`,
    threat && `${signed(threat)} na margem de ameaça`,
    defense && `${signed(defense)} na Defesa`,
    ...describeBonuses(effect.skills, SKILL_GROUPS),
    ...describeBonuses(effect.attributes, {}),
    effect.temporaryHitPoints && `PV temporários: ${effect.temporaryHitPoints}`,
    effect.temporaryMana && `PM temporários: ${effect.temporaryMana}`,
    effect.turnHitPoints && `${effect.turnHitPoints} PV por turno`,
    effect.turnTemporaryHitPoints &&
      `${effect.turnTemporaryHitPoints} PV temporários por turno`,
    effect.note,
    mana && `${mana} PM${sustained ? " ao ligar e 1 PM por turno" : ""}`,
  ]
    .filter(Boolean)
    .join(", ");
}

const ATTRIBUTE_LABELS: Readonly<Record<AttributeId, string>> =
  attributes.labels;
const SKILL_GROUPS: Readonly<Record<string, string>> = {
  all: "todas as perícias",
  nonAttack: "perícias, menos testes de ataque",
  ...Object.fromEntries(
    Object.entries(ATTRIBUTE_LABELS).map(([id, name]) => [
      id,
      `perícias de ${name}`,
    ]),
  ),
};

// "+2 em Fortitude, Reflexos e Vontade".
function describeBonuses(
  bonuses: Readonly<Record<string, number | undefined>> = {},
  names: Readonly<Record<string, string>>,
) {
  const byValue = Map.groupBy(
    Object.entries(bonuses).filter(([, value]) => value),
    ([, value]) => value!,
  );

  return [...byValue].map(
    ([value, entries]) =>
      `${signed(value)} em ${new Intl.ListFormat("pt-BR").format(
        entries.map(
          ([id]) =>
            names[id] ||
            skills[id]?.name ||
            ATTRIBUTE_LABELS[id as AttributeId],
        ),
      )}`,
  );
}

type SheetView = ReturnType<typeof buildSheetView>;

// O que as rolagens e as contas de mesa precisam saber do personagem pronto.
export function buildTableContext(character: SheetCharacter, sheet: SheetView) {
  const { draft, view, validation, progressionSummary } = character;
  const powerChoices = progressionSummary?.powerChoices || [];
  const classLevels = progressionSummary?.classLevels || {
    [draft.classId]: 1,
  };
  const features =
    progressionSummary?.classFeaturesByLevel?.flatMap(
      (level) => level.features,
    ) || getClassLevelFeatures(draft.classId, 1).features;
  const powerIds = [
    ...new Set([...view.selectedPowerIds, ...powerChoices.map(({ id }) => id)]),
  ];
  const optionsOf = (
    powerId: string,
    key: "weaponId" | "schoolId" | "focusSpellId",
  ) =>
    powerChoices
      .filter(({ id }) => id === powerId)
      .map(({ options }) => options?.[key] || "")
      .filter(Boolean);
  const raceFeatures = draft.raceId
    ? getRaceFeatureDetails(draft.raceId, draft.raceSelections || {}).map(
        ({ id }) => id,
      )
    : [];
  const featureChoices = [
    draft.classFeatureChoices || {},
    ...(progressionSummary?.levels || []).map(
      (level) => level.featureChoices || {},
    ),
  ];
  const duelSchool = featureChoices.findLast(
    (choices) => choices.duelSchool,
  )?.duelSchool;
  const equipment = draft.equipment;
  const itemsInUse = (equipment?.items || []).filter(({ inUse }) => inUse);
  const spellIds = sheet.spells.flatMap((group) =>
    group.spells.map(({ id }) => id),
  );
  const skillScores = Object.fromEntries(
    view.summarySkillRows.map(({ id, score }) => [id, score]),
  );

  return {
    attributes: view.summaryAttributes || {},
    characterLevel: sheet.level,
    classLevels,
    classChoices: progressionSummary?.classChoices || {
      [draft.classId]: draft.classChoices,
    },
    features,
    powerIds,
    // Tudo o que pode mexer numa rolagem: poderes e habilidades da classe e da
    // raça.
    abilities: [
      ...powerIds,
      ...features,
      ...raceFeatures,
      ...(duelSchool ? [`duel-school:${String(duelSchool)}`] : []),
      `energy:${draft.pantheonEnergy || deities[draft.deityId]?.energy || "none"}`,
    ],
    specialistSkillIds: featureChoices.flatMap(
      ({ specialistSkillIds }) => specialistSkillIds || [],
    ),
    grantedPowerCount: draft.deityPowers?.length || 0,
    tormentaPowerCount: powerIds.filter((id) => tormentaPowers[id]).length,
    // Maior círculo que alguma classe do personagem lança; 0 se nenhuma.
    highestCircle: Math.max(
      0,
      ...Object.entries(classLevels).flatMap(([classId, level]) =>
        Object.entries(spellcastingRules[classId]?.circleLevels || {})
          .filter(([, required]) => level >= required)
          .map(([circle]) => Number(circle)),
      ),
    ),
    // Magias que aparecem em mais de uma fonte.
    repeatedSpellIds: spellIds.filter(
      (id, index) => spellIds.indexOf(id) !== index,
    ),
    // Forma escolhida no poder; a primeira que aparece é a Ágil.
    wildShapeFormId:
      powerChoices
        .filter(({ id }) => id === "wild-shape")
        .flatMap(({ options }) => options?.formId || [])[0] || "agile",
    hasCraftTools: (equipment?.items || []).some(
      ({ id }) => id === "craft-tools",
    ),
    rest: {
      level: Object.values(classLevels).reduce((sum, level) => sum + level, 0),
      // A origem também conta: algumas mudam o descanso.
      abilities: [
        ...powerIds,
        ...features,
        ...raceFeatures,
        ...(ageAllowsOrigin(draft.ageBracket) ? [draft.originId] : []),
      ],
      deityId: draft.deityId,
      ageComplications: draft.ageComplications,
      itemIds: (equipment?.items || []).flatMap(
        ({ id, enchantmentIds = [] }) => [id, ...enchantmentIds],
      ),
    } satisfies RestContext,
    // Cura que passa do total vira PV temporários: sempre em Transbordar Cura; no
    // conceito Morte, do Exegeta de Akzath, só nas curas dele.
    healingOverflow: powerIds.includes("transbordar-cura")
      ? ("always" as const)
      : powerChoices.some(({ options }) => options?.conceptId === "death")
        ? ("sometimes" as const)
        : null,
    schoolsOf: (powerId: string) => optionsOf(powerId, "schoolId"),
    focusSpellsOf: (powerId: string) => optionsOf(powerId, "focusSpellId"),
    skillScores,
    skillAttributes: Object.fromEntries(
      view.summarySkillRows.map(({ id, attribute }) => [id, attribute]),
    ),
    size:
      (progressionSummary?.stats ?? validation.derivedStats)?.size || "medium",
    raceId: draft.raceId,
    raceSelections: draft.raceSelections,
    equipment,
    // Mãos ocupadas com outras coisas que não armas.
    busyHands:
      (equipment?.shieldId ? 1 : 0) +
      itemsInUse.reduce((hands, entry) => {
        const slot = entry.type === "weapon" ? null : getItemUseSlot(entry);

        return hands + (slot?.slot === "held" ? slot.hands : 0);
      }, 0),
    weaponsInUse: itemsInUse.filter(({ type }) => type === "weapon"),
    equipmentLoad: view.summaryEquipmentLoad,
    weaponContext: sheet.weaponContext,
    focusedWeapons: optionsOf("foco-em-arma", "weaponId"),
    specializedWeapons: optionsOf("weapon-specialization", "weaponId"),
    archerLevel: Math.max(
      0,
      ...powerChoices
        .filter(({ id }) => id === "archer")
        .map(({ classId }) => classLevels[classId!] || 0),
    ),
  };
}

export type TableContext = ReturnType<typeof buildTableContext>;

// Um ataque da ficha: a arma e tudo que `calculateAttack` precisa, menos o que
// se escolhe na hora.
export type SheetAttack = {
  id: string;
  name: string;
  adaptable: boolean;
  modes: ReturnType<typeof getAttackModes>;
  input: Omit<AttackInput, "mode" | "active">;
};

const NATURAL_WEAPON_NAMES: Readonly<Record<string, string>> = {
  horns: "Chifres",
  bite: "Mordida",
};

// Dano do ataque desarmado: a tabela de Briga do lutador, Estilo Desarmado ou o
// 1d3 de qualquer pessoa.
function getUnarmedDamage({ features, powerIds }: TableContext) {
  if (
    ["ideal-body", "king-of-the-street-2d10"].some((id) =>
      features.includes(id),
    )
  ) {
    return "2d10";
  }

  const brawl = features.findLast((id) => id.startsWith("brawl-"));

  return (
    brawl?.replace("brawl-", "") ??
    (powerIds.includes("estilo-desarmado") ? "1d6" : "1d3")
  );
}

export function buildAttacks(context: TableContext): SheetAttack[] {
  const { skillScores, weaponContext, equipment, equipmentLoad } = context;
  const base = {
    scores: { fight: skillScores.fight || 0, aim: skillScores.aim || 0 },
    fightAttribute: context.skillAttributes.fight as AttributeId | undefined,
    attributes: context.attributes,
    size: context.size,
    powerIds: context.abilities,
    classLevels: context.classLevels,
    highestCircle: context.highestCircle,
    tormentaPowers: context.tormentaPowerCount,
    shield: Boolean(equipment?.shieldId),
    heavyArmor: Boolean(equipmentLoad?.wearingHeavyArmor),
    armored: Boolean(equipment?.armorId),
    archerLevel: context.archerLevel,
    focusedWeapons: context.focusedWeapons,
    specializedWeapons: context.specializedWeapons,
    dwarf: context.raceId === "dwarf",
    unarmedBonus: weaponContext.originEffects?.unarmedDamage || 0,
  };
  // Quem luta melhor com a outra mão vazia não segura a arma com as duas.
  const prefersOneHand = [
    "estilo-de-uma-arma",
    "ataque-preciso",
    "duel-school:classic",
  ].some((id) => context.abilities.includes(id));
  const toAttack = (
    id: string,
    name: string,
    weapon: AttackWeapon,
    extra: Partial<AttackInput> = {},
  ): SheetAttack => ({
    id,
    name,
    adaptable: isAdaptable(weapon),
    modes: getAttackModes(weapon),
    input: { ...base, weapon, ...extra },
  });

  const carried = (equipment?.items || []).flatMap((entry, index) => {
    const weapon =
      entry.type === "weapon"
        ? weapons.find(({ id }) => id === entry.id)
        : undefined;

    if (!weapon) {
      return [];
    }

    // A outra mão está livre se não segura escudo, item nem outra arma em uso.
    const freeHand =
      context.busyHands === 0 &&
      context.weaponsInUse.every((other) => other === entry);
    const baseWeapon = weapon.baseId
      ? weapons.find(({ id }) => id === weapon.baseId)
      : undefined;

    return [
      toAttack(
        `item-${index}`,
        getInventoryItemName(entry) || weapon.name,
        { ...weapon, baseName: baseWeapon?.name },
        {
          freeHand,
          twoHanded:
            weapon.size === "two-handed" ||
            (freeHand && !prefersOneHand && isAdaptable(weapon)),
          proficient: !equipmentLoad?.unproficientWeaponIds?.includes(
            weapon.id,
          ),
          materialId: entry.materialId,
          enchantmentIds: entry.enchantmentIds || [],
          stoneAxe: weaponContext.stoneAxeWeapons.includes(
            weapon.baseId ?? weapon.id,
          ),
          origin: getOriginWeaponBonuses(weaponContext.originEffects, weapon, {
            ...weaponContext,
            equipment,
            wearingHeavyArmor: Boolean(equipmentLoad?.wearingHeavyArmor),
          }),
        },
      ),
    ];
  });

  const shield = armors.find(({ id }) => id === equipment?.shieldId);
  const naturalWeapon = context.raceId
    ? resolveRaceVariant(context.raceId, context.raceSelections)?.traits
        ?.naturalWeapon
    : undefined;

  return [
    ...carried,
    ...(shield?.shieldAttack
      ? [
          toAttack("shield", `${shield.name} (ataque)`, {
            name: shield.name,
            group: "melee",
            size: "one-handed",
            damage: shield.shieldAttack.damage,
            critical: shield.shieldAttack.critical,
          }),
        ]
      : []),
    ...(naturalWeapon
      ? [
          toAttack(
            "natural",
            NATURAL_WEAPON_NAMES[naturalWeapon.id] || "Arma natural",
            {
              name: NATURAL_WEAPON_NAMES[naturalWeapon.id] || "Arma natural",
              group: "melee",
              size: "light",
              natural: true,
              damage: naturalWeapon.damage,
              critical: naturalWeapon.critical,
            },
          ),
        ]
      : []),
    toAttack("unarmed", "Ataque desarmado", {
      name: "Ataque desarmado",
      group: "melee",
      size: "light",
      natural: true,
      unarmed: true,
      damage: getUnarmedDamage(context),
    } satisfies AttackWeapon & Partial<Weapon>),
  ];
}

// Habilidades que duram a cena, ou que valem sozinhas, e servem a algum ataque do
// personagem. O ataque desarmado existe sempre, então as que só mexem na Defesa ou
// em perícias também entram.
export function getLastingEffects(
  attacks: readonly SheetAttack[],
  active: readonly string[],
) {
  const options = attacks.flatMap(({ input, modes }) =>
    modes.flatMap(
      (mode) => calculateAttack({ ...input, mode, active }).options,
    ),
  );

  return options.filter(
    ({ id, lasts, automatic }, index) =>
      (lasts || automatic) &&
      options.findIndex((other) => other.id === id) === index,
  );
}

type LastingEffect = ReturnType<typeof getLastingEffects>[number];

// O personagem com os atributos que os efeitos aumentam.
export function raiseAttributes(
  context: TableContext,
  effects: readonly LastingEffect[],
): TableContext {
  const raise = (attribute: string | undefined) =>
    effects.reduce(
      (sum, { effect }) =>
        sum + (effect.attributes?.[attribute as AttributeId] || 0),
      0,
    );

  return {
    ...context,
    attributes: Object.fromEntries(
      Object.entries(context.attributes).map(([id, value]) => [
        id,
        (value || 0) + raise(id),
      ]),
    ),
    skillScores: Object.fromEntries(
      Object.entries(context.skillScores).map(([id, score]) => [
        id,
        score == null ? score : score + raise(context.skillAttributes[id]),
      ]),
    ),
  };
}

// O que cada efeito soma num teste de perícia.
export function getSkillEffects(
  context: TableContext,
  effects: readonly LastingEffect[],
  skillId: string,
) {
  const keys = [
    skillId,
    context.skillAttributes[skillId],
    "all",
    ...(skillId === "fight" || skillId === "aim" ? [] : ["nonAttack"]),
  ];

  return effects
    .map(({ label, effect }) => ({
      label,
      value: keys.reduce((sum, key) => sum + (effect.skills?.[key!] || 0), 0),
    }))
    .filter(({ value }) => value !== 0);
}

// O que o jogador pode ligar num teste de perícia, com o custo.
export type TestBoost = {
  id: string;
  label: string;
  mana: number;
  value: number;
  dice?: string;
};

export function getTestBoosts(
  { abilities, attributes, specialistSkillIds, characterLevel }: TableContext,
  skillId: string,
): TestBoost[] {
  const has = (id: string) => abilities.includes(id);
  // Luta e Pontaria são testes de ataque, onde quase nada disso vale.
  const attacking = skillId === "fight" || skillId === "aim";
  const intelligence = Math.max(0, attributes.intelligence || 0);
  const charisma = Math.max(0, attributes.charisma || 0);
  const boosts: (TestBoost & { when: boolean })[] = [
    {
      id: "expertise",
      label: "Especialista",
      mana: 1,
      value: getTrainingBonus(characterLevel),
      when: !attacking && specialistSkillIds.includes(skillId),
    },
    {
      id: "audacity",
      label: "Audácia",
      mana: 2,
      value: charisma,
      when: !attacking && has("audacity"),
    },
    {
      id: "ingenuity",
      label: "Engenhosidade",
      mana: 2,
      value: intelligence,
      when: !attacking && has("ingenuity"),
    },
    {
      id: "erudition",
      label: "Erudição",
      mana: intelligence,
      value: 2 * intelligence,
      when: !attacking && has("erudition"),
    },
    {
      id: "charm",
      label: "Charme",
      mana: charisma,
      value: 2 * charisma,
      when: !attacking && has("charm"),
    },
    {
      id: "right-person-for-the-job",
      label: "A Pessoa Certa para o Trabalho",
      mana: 5,
      value: 10,
      when: !attacking && has("right-person-for-the-job"),
    },
    {
      id: "vangloria",
      label: "Vanglória",
      mana: 1,
      value: 0,
      dice: "1d6",
      when: !attacking && has("vangloria"),
    },
    {
      id: "dom-da-profecia",
      label: "Dom da Profecia",
      mana: 2,
      value: 2,
      when: has("dom-da-profecia"),
    },
    {
      id: "conviccao-ambiciosa",
      label: "Em desvantagem no combate",
      mana: 0,
      value: 2,
      when: has("conviccao-ambiciosa"),
    },
  ];

  return boosts.filter(({ when, value, dice }) => when && (value > 0 || dice));
}

// Características que um aprimoramento "muda". Duas mudanças na mesma nunca se
// acumulam (p. 170).
const SPELL_CHARACTERISTICS: Readonly<Record<string, RegExp>> = {
  alcance: /\balcance\b/,
  alvo: /\balvos?\b/,
  área: /\bárea\b/,
  duração: /\bduração\b/,
  execução: /\bexecução\b/,
  resistência: /\bresistência\b/,
  efeito: /\befeito\b/,
  dano: /\bdano\b/,
};

// "4d6 de dano", "2d8+2 PV" ou, se a magia não causa nada disso, o primeiro
// dado dela. "1d4 rodadas" é duração, não entra.
const ROLL = String.raw`\d+d\d+(?:\+\d+)?`;
const DAMAGE_OR_HEALING = new RegExp(
  String.raw`(?<![+\d])(${ROLL}) (?:(?:pontos )?de dano|PV)`,
);
const ANY_ROLL = new RegExp(String.raw`(?<![+\d])(${ROLL})(?!\d| rodadas| ×)`);
// "4d8 de luz (ou 4d12 se forem mortos-vivos)".
const AGAINST_UNDEAD = new RegExp(
  String.raw`\bou (${ROLL}),? se forem mortos-vivos`,
);
// "4d6 de dano de corte e 4d6 de dano de frio": os dois ao mesmo tempo.
const SIMULTANEOUS = new RegExp(
  String.raw`^ (?:pontos )?de dano(?: (?:de )?[\p{L}]+)?(?: e|,) (${ROLL}) (?:pontos )?de dano`,
  "u",
);

function readDice(text: string, first = DAMAGE_OR_HEALING): string | null {
  const match = first.exec(text);

  if (!match) {
    return null;
  }

  const dice = [match[1]!];
  let rest = text.slice(match.index + match[1]!.length);
  let next = SIMULTANEOUS.exec(rest);

  while (next) {
    dice.push(next[1]!);
    rest = rest.slice(next[0].lastIndexOf(next[1]!) + next[1]!.length);
    next = SIMULTANEOUS.exec(rest);
  }

  return dice.join("+");
}

// Todas as rolagens do texto: uma magia pode ter um efeito para cada situação
// (mortos-vivos, atravessar a muralha). Sem dano nem cura, valem os outros dados.
function getSpellRolls(description: string) {
  const rolls = new Map<string, string>();
  const collect = (first: RegExp) => {
    let text = description;
    let dice = readDice(text, first);

    while (dice) {
      const start = first.exec(text)!.index;

      if (!rolls.has(dice)) {
        // "4d6 de dano de fogo às criaturas na área", para escolher na tela.
        rolls.set(
          dice,
          text
            .slice(start)
            .split(/[.;:()]/)[0]!
            .trim(),
        );
      }
      // Os dados somados são sempre as próximas rolagens do texto.
      for (const { length } of dice.match(/\d+d\d+/g)!) {
        text = text.slice(text.search(/\d+d\d+/) + length);
      }
      dice = readDice(text, first);
    }
  };

  collect(DAMAGE_OR_HEALING);
  if (!rolls.size) {
    collect(ANY_ROLL);
  }

  const undead = AGAINST_UNDEAD.exec(description)?.[1];

  if (undead) {
    rolls.set(undead, `${undead} contra mortos-vivos`);
  }

  return Array.from(rolls, ([dice, label]) => ({ dice, label }));
}

type SpellOption = {
  id: string;
  label: string;
  description: string;
  mana: number;
  trick: boolean;
  minimumCircle: number;
  repeatable: boolean;
  changes: string[];
  // Dados que cada uso soma ao dano ou à cura; "same" é mais um dado igual.
  extraDice: string | null;
  // Dados que substituem os da magia; `null` quando não mudam.
  newDice: string | null;
  // Dados do efeito que o aprimoramento cria numa magia que não tinha nenhum.
  ownDice: string | null;
  // Lados que os dados da magia passam a ter.
  newSides: number | null;
  // Aumento da CD.
  difficulty: number;
};

export function parseSpellEnhancement(
  { cost, description }: SpellEnhancement,
  index: number,
): SpellOption {
  const firstSentence = description.split(/\. |\.$/)[0]!;
  const changesSomething = firstSentence.startsWith("Muda");
  const replacesEffect =
    changesSomething ||
    /^(?:Substitui|Em vez de)|ataque de \d|Em vez d(?:o|os) (?:efeitos? )?norma(?:l|is)/.test(
      description,
    );
  const changes = changesSomething
    ? Object.keys(SPELL_CHARACTERISTICS).filter((key) =>
        SPELL_CHARACTERISTICS[key]!.test(firstSentence),
      )
    : [];

  const repeatable =
    // "Aumenta o dano em" se acumula; "Aumenta a duração para" é um valor só.
    (/^(?:Se [^,]+, a|A)umenta/.test(firstSentence) &&
      (/\bem (?:uma?|dois|cinco|[+–]?\d)/.test(firstSentence) ||
        !/\bpara (?!abrir)/.test(firstSentence))) ||
    /aprimoramento pode ser escolhido novamente/.test(description);
  const trick = cost === "Truque";
  const added =
    /número de/.test(firstSentence) && !/acrescentando/.test(firstSentence)
      ? []
      : // "e em 1d6 o dano causado pelas chamas" é das rodadas seguintes.
        (firstSentence
          .replace(/ e (?:em \+?\d+d\d+ o dano causado p|o dano mínimo).*/, "")
          .match(new RegExp(ROLL, "g")) ?? []);

  return {
    id: `enhancement-${index}`,
    label: cost,
    description,
    mana: Number(/\+(\d+) PM/.exec(cost)?.[1] ?? 0),
    trick,
    minimumCircle: Number(/Requer (\d)º círculo/.exec(description)?.[1] ?? 1),
    repeatable,
    changes,
    extraDice: !repeatable
      ? null
      : /dado do mesmo tipo/.test(firstSentence)
        ? "same"
        : [...added, ...(firstSentence.endsWith(" cada") ? added : [])].join(
            "+",
          ) || null,
    // O truque troca o efeito da magia; os outros só quando dizem.
    newDice: trick
      ? (readDice(description) ?? "")
      : (/^Muda o dano para (\d+d\d+)/.exec(description)?.[1] ??
        (replacesEffect
          ? (readDice(description) ??
            /ataque de (\d+d\d+\+\d+)/.exec(description)?.[1] ??
            null)
          : null)),
    ownDice: repeatable ? null : readDice(description),
    newSides: changesSomething
      ? Number(/dados? de dano para d(\d+)/.exec(description)?.[1] ?? 0) || null
      : null,
    difficulty: 0,
  };
}

// Poderes que funcionam como aprimoramento de qualquer magia: custo em PM e o
// que mudam.
const POWER_ENHANCEMENTS: readonly {
  power: string;
  mana: number;
  changes?: string[];
  difficulty?: number;
  // Quando o poder tem mais de uma opção.
  detail?: string;
}[] = [
  { power: "potent-magic", mana: 1, difficulty: 2 },
  { power: "magia-acelerada", mana: 4, changes: ["execução"] },
  { power: "magia-ampliada", mana: 2 },
  { power: "magia-discreta", mana: 2 },
  {
    power: "magia-suspensa",
    mana: 0,
    changes: ["execução"],
    difficulty: 1,
    detail: "ação completa",
  },
  {
    power: "magia-suspensa",
    mana: 0,
    changes: ["execução"],
    difficulty: 2,
    detail: "2 rodadas",
  },
  {
    power: "magia-suspensa",
    mana: 0,
    changes: ["execução"],
    difficulty: 5,
    detail: "3 rodadas",
  },
  { power: "explosao-fulgente", mana: 1 },
  { power: "genese-elemental", mana: 3 },
  { power: "magia-dividida", mana: 2 },
  { power: "miasma-toxico", mana: 1 },
  { power: "prisao-gelida", mana: 1 },
  { power: "trovao-retumbante", mana: 1 },
];

// Tipos de dano da linhagem dracônica, como as magias os escrevem.
const BLOODLINE_DAMAGE: Readonly<Record<string, string>> = {
  acid: "ácido",
  electricity: "eletricidade",
  fire: "fogo",
  cold: "frio",
};

// Tudo o que a janela de lançar uma magia precisa: quem lança, até quanto pode
// gastar, a CD, os aprimoramentos e o que muda por itens e poderes.
export function buildSpellCasting(
  context: TableContext,
  {
    spellId,
    groupId,
    attribute: grantedAttribute,
  }: { spellId: string; groupId: string; attribute?: AttributeId | null },
) {
  const { attributes, characterLevel, classLevels, classChoices, powerIds } =
    context;
  const rules = spellcastingRules[groupId];
  const classPath = classChoices[groupId]?.magicPath;
  const found = spells.filter(({ id }) => id === spellId);
  const spell: Spell | undefined =
    found.find(({ type }) => type === rules?.type) ?? found[0];

  if (!spell) {
    return null;
  }

  const attribute = rules
    ? rules.attributeByPath?.[classPath as string] || rules.attribute || null
    : grantedAttribute || null;
  const attributeValue = attribute ? attributes[attribute] || 0 : 0;
  const highestCircle = Math.max(spell.circle, context.highestCircle);
  const powerOptions: SpellOption[] = POWER_ENHANCEMENTS.filter(({ power }) =>
    powerIds.includes(power),
  ).map(({ power, mana, changes = [], difficulty = 0, detail }) => ({
    id: detail ? `${power}-${difficulty}` : power,
    label: `${getPowerName(power)}${detail ? ` (${detail})` : ""}: +${mana} PM`,
    description: getPowerDescription(power),
    mana,
    trick: false,
    minimumCircle: 1,
    repeatable: false,
    changes,
    extraDice: null,
    newDice: null,
    ownDice: null,
    newSides: null,
    difficulty,
  }));
  const bloodline = classChoices.arcanist;
  const items = context.equipment?.items || [];
  const situation: SpellSituation = {
    id: spell.id,
    type: spell.type,
    school: spell.school,
    range: spell.range,
    classId: rules ? groupId : undefined,
    classPath,
    damages: /\d+d\d+(?:\+\d+)? (?:pontos )?de dano/.test(spell.description),
    heals: /\d+d\d+(?:\+\d+)? PV/.test(spell.description),
    resistance: spell.resistance || "",
    damageTypes: Array.from(
      spell.description.matchAll(/dano de (\p{L}+)/gu),
      ([, type]) => type!,
    ),
    attributeValue,
    highestCircle,
    tormentaPowers: context.tormentaPowerCount,
    grantedPowers: context.grantedPowerCount,
    bloodlineId: bloodline?.bloodlineId,
    bloodlineDamage:
      BLOODLINE_DAMAGE[bloodline?.bloodlineChoices?.damageType as string],
    learnedTwice: context.repeatedSpellIds.includes(spell.id),
    has: (id) => context.abilities.includes(id),
    uses: (itemId) =>
      items.some(
        (entry) =>
          entry.id === itemId && (entry.inUse || !getItemUseSlot(entry)),
      ),
    schoolsOf: context.schoolsOf,
    focusSpellsOf: context.focusSpellsOf,
  };
  const resolve = (rule: SpellRule) => ({
    id: rule.id,
    label: rule.label,
    choice: rule.choice,
    esoteric: rule.esoteric,
    effect:
      typeof rule.effect === "function" ? rule.effect(situation) : rule.effect,
  });
  const rulesInUse = spellRules
    .filter(({ applies }) => applies(situation))
    .map(resolve);
  // Uma magia só recebe o benefício de um esotérico (p. 160).
  const esoteric = rulesInUse.find((rule) => rule.esoteric);

  return {
    spell,
    isClassSpell: Boolean(rules),
    classId: situation.classId,
    classPath,
    casterLevel: rules ? classLevels[groupId] || 1 : characterLevel,
    attribute,
    attributeValue,
    // Sem atributo definido pelo livro não há CD a mostrar.
    resistanceDifficulty: attribute
      ? 10 + Math.floor(characterLevel / 2) + attributeValue
      : null,
    highestCircle,
    options: [
      ...spell.enhancements.map(parseSpellEnhancement),
      ...powerOptions,
    ],
    modifiers: rulesInUse.filter((rule) => !rule.esoteric || rule === esoteric),
    // Basta ter o catalisador; pegá-lo na hora faz parte de lançar.
    catalysts: catalystRules
      .filter(({ applies }) => applies(situation))
      .map(resolve),
    canCastRitual: powerIds.includes("celebrar-ritual"),
    mysticism: context.skillScores.mysticism ?? null,
    will: context.skillScores.will ?? null,
    // Usurpar sofre a penalidade de armadura, que Enganação não tem.
    usurpBonus:
      context.skillScores.deception == null
        ? null
        : context.skillScores.deception -
          (context.equipmentLoad?.armorPenalty || 0),
    armorCategory: context.equipmentLoad?.wearingArmor
      ? context.equipmentLoad.wearingHeavyArmor
        ? "heavy"
        : "light"
      : "none",
    rolls: getSpellRolls(spell.description),
  };
}

export type SpellCasting = NonNullable<ReturnType<typeof buildSpellCasting>>;

export type SpellChoices = {
  // Quantas vezes cada aprimoramento foi usado, pelo id dele.
  counts: Record<string, number>;
  // Regras que o jogador mudou do normal, ligando ou desligando.
  toggled: Record<string, boolean>;
  catalystId: string;
  // Qual das rolagens da magia fazer.
  roll: number;
  ritual: boolean;
  // Só importa para o Bruxo.
  hasFocus: boolean;
  concentration: "none" | "damage" | "difficult" | "terrible";
  damage: number;
};

export const isModifierOn = (
  { id, choice }: SpellCasting["modifiers"][number],
  { toggled }: Pick<SpellChoices, "toggled">,
) => toggled[id] ?? choice !== "off";

const DIE_STEPS = [4, 6, 8, 10, 12];

// Custo, limite, CD, dados e testes da magia com o que foi escolhido na janela.
export function summarizeSpell(casting: SpellCasting, choices: SpellChoices) {
  const used = casting.options.filter(({ id }) => choices.counts[id]);
  const isTrick = used.some(({ trick }) => trick);
  const catalyst = casting.catalysts.find(
    ({ id }) => id === choices.catalystId,
  );
  const applied = [
    ...casting.modifiers.filter((rule) => isModifierOn(rule, choices)),
    ...(catalyst ? [catalyst] : []),
  ];
  const effects = applied.map(({ effect }) => effect);
  const total = (
    key:
      | "difficulty"
      | "limit"
      | "enhancementMana"
      | "bonus"
      | "perDie"
      | "sameDice"
      | "steps",
  ) => effects.reduce((sum, effect) => sum + (effect[key] || 0), 0);
  // O truque substitui a magia: não soma custo nem aceita outro aprimoramento.
  const enhancements = used.filter(({ trick }) => !trick);
  const costs = enhancements.flatMap(({ id, mana }) =>
    Array.from({ length: choices.counts[id]! }, () => mana),
  );
  const reductions = (stacks: boolean) =>
    effects
      .filter((effect) => Boolean(effect.stacks) === stacks)
      .map(({ reduction = 0 }) => reduction);
  const fullCost = isTrick
    ? 0
    : calculateSpellManaCost({
        circle: casting.spell.circle,
        enhancementCosts: costs,
        reductions: reductions(false),
        cumulativeReductions: reductions(true),
        halved: effects.some(({ halved }) => halved),
      });
  // Os PM que só servem para aprimoramentos não saem do personagem.
  const mana =
    fullCost -
    Math.min(
      total("enhancementMana"),
      Math.max(0, fullCost - 1),
      costs.reduce((sum, cost) => sum + cost, 0),
    );
  const result = validateSpellCasting({
    circle: casting.spell.circle,
    isTrick,
    manaSpent: fullCost,
    casterLevel: casting.casterLevel,
    manaLimitBonus: total("limit"),
    spellSource: casting.isClassSpell ? "class" : "granted",
    spellType: casting.spell.type,
    classId: casting.classId,
    classPath: casting.classPath,
    armorCategory: casting.armorCategory,
    discreetMagic: Boolean(choices.counts["magia-discreta"]),
    hasRequiredFocus: choices.hasFocus,
    isRitual: choices.ritual,
    canCastRitual: casting.canCastRitual,
    concentration: {
      type: choices.concentration,
      damage: choices.damage,
    },
  });
  const base =
    used.findLast(({ newDice }) => newDice !== null)?.newDice ??
    casting.rolls[choices.roll]?.dice ??
    used.findLast(({ ownDice }) => ownDice)?.ownDice ??
    "";
  const newSides = used.findLast((option) => option.newSides)?.newSides;
  const sidesOf = (formula: string) => /d(\d+)/.exec(formula)?.[1];
  // "+1d8, ou +1d12 contra mortos-vivos": entra só o dado igual ao da rolagem.
  const pickExtra = (extra: string) => {
    const added = extra.split("+");
    const sides = new Set(added.map(sidesOf).filter(Boolean));

    return sides.size > 1
      ? added.filter((term) => sidesOf(term) === sidesOf(base)).join("+")
      : extra;
  };
  const sameDie = base ? `1d${newSides ?? sidesOf(base)}` : null;
  const terms = base
    ? [
        newSides ? base.replace(/d\d+/g, `d${newSides}`) : base,
        ...enhancements.flatMap(({ id, extraDice }) =>
          Array.from({ length: choices.counts[id]! }, () =>
            extraDice === "same" ? sameDie : extraDice && pickExtra(extraDice),
          ),
        ),
        ...Array.from({ length: total("sameDice") }, () => sameDie),
      ].filter(Boolean)
    : [];
  const spellDice = terms
    .join("+")
    // Os dados que sobem de categoria param no d12.
    .replace(/d(\d+)/g, (_, sides: string) => {
      const step = DIE_STEPS.indexOf(Number(sides));

      return `d${step < 0 ? sides : DIE_STEPS[Math.min(DIE_STEPS.length - 1, step + total("steps"))]}`;
    });
  const diceCount = Array.from(spellDice.matchAll(/(\d+)d/g)).reduce(
    (sum, [, count]) => sum + Number(count),
    0,
  );
  const flat = base ? total("bonus") + total("perDie") * diceCount : 0;

  return {
    ...result,
    mana,
    applied,
    difficulty:
      casting.resistanceDifficulty === null
        ? null
        : casting.resistanceDifficulty +
          total("difficulty") +
          enhancements.reduce((sum, { difficulty }) => sum + difficulty, 0),
    // Usurpar: Enganação contra 15 + o custo em PM (Heróis de Arton).
    usurpCheckDifficulty: casting.classId === "usurper" ? 15 + mana : null,
    errors: [
      ...result.errors,
      ...validateSpellEnhancements({ enhancements, isTrick }).errors,
    ],
    dice: base
      ? addUpDice(
          [
            spellDice,
            ...effects.map(({ dice }) => dice),
            flat ? String(flat) : null,
          ]
            .filter(Boolean)
            .join("+"),
        )
      : "",
  };
}

// Os testes que o conjurador faz para lançar; sem nenhum, a magia só acontece.
export function getSpellTests(
  casting: SpellCasting,
  summary: ReturnType<typeof summarizeSpell>,
) {
  return [
    {
      skill: "Enganação",
      reason: "para usurpar a magia",
      bonus: casting.usurpBonus,
      difficulty: summary.usurpCheckDifficulty,
    },
    {
      skill: "Misticismo",
      reason: "por causa da armadura",
      bonus: casting.mysticism,
      difficulty: summary.armorCheckDifficulty,
    },
    {
      skill: "Misticismo",
      reason: "por estar sem o foco",
      bonus: casting.mysticism,
      difficulty: summary.focusCheckDifficulty,
    },
    {
      skill: "Vontade",
      reason: "para manter a concentração",
      bonus: casting.will,
      difficulty: summary.concentrationCheckDifficulty,
    },
  ].flatMap(({ difficulty, ...test }) =>
    difficulty === null ? [] : [{ ...test, difficulty }],
  );
}

// "–1 PM, +2 na CD", para a tela.
export function describeSpellEffect(effect: SpellEffect) {
  const {
    difficulty,
    limit,
    reduction,
    halved,
    enhancementMana,
    bonus,
    perDie,
    dice,
    sameDice,
    steps,
  } = effect;

  return [
    reduction && `–${reduction} PM`,
    halved && "metade do custo",
    enhancementMana && `${enhancementMana} PM de graça em aprimoramentos`,
    limit && `+${limit} no limite de PM`,
    difficulty && `${signed(difficulty)} na CD`,
    bonus && `${signed(bonus)} no dano`,
    perDie && `+${perDie} por dado`,
    dice && `+${dice}`,
    sameDice && `+${sameDice} dado do mesmo tipo`,
    steps && `dados ${steps} passo maiores`,
  ]
    .filter(Boolean)
    .join(", ");
}

// "6d6+1d6+1d6+3" vira "8d6+3".
function addUpDice(formula: string) {
  const counts = new Map<number, number>();
  let bonus = 0;

  for (const term of parseDiceFormula(formula) || []) {
    if (term.count > 0) {
      counts.set(term.sides, (counts.get(term.sides) || 0) + term.count);
    }
    bonus += term.bonus;
  }

  return [
    ...Array.from(counts, ([sides, count]) => `${count}d${sides}`),
    ...(bonus ? [String(bonus)] : []),
  ].join("+");
}

const WILD_SHAPE_TIERS = [
  { id: "basic", name: "Básica", powerId: "wild-shape", level: 2, mana: 3 },
  {
    id: "improved",
    name: "Aprimorada",
    powerId: "improved-wild-shape",
    level: 6,
    mana: 6,
  },
  {
    id: "superior",
    name: "Superior",
    powerId: "superior-wild-shape",
    level: 12,
    mana: 10,
  },
] as const;

export type WildShapeTierId = (typeof WILD_SHAPE_TIERS)[number]["id"];

// Patamares de Forma Selvagem que o personagem já aprendeu.
export const getWildShapeTiers = ({ powerIds }: TableContext) =>
  WILD_SHAPE_TIERS.filter(({ powerId }) => powerIds.includes(powerId));

// Os bônus da forma e o ataque com a arma natural dela, se houver.
export function buildWildShape(
  context: TableContext,
  choice: { formId: string; tier: WildShapeTierId; movementType?: string },
) {
  const { rules } = getDruidWildShapeForm({
    ...choice,
    // Quem tem o poder já cumpriu o nível de druida exigido.
    classLevel: WILD_SHAPE_TIERS.find(({ id }) => id === choice.tier)!.level,
  });
  const attributes = {
    ...context.attributes,
    strength: (context.attributes.strength || 0) + (rules.strength || 0),
    dexterity: (context.attributes.dexterity || 0) + (rules.dexterity || 0),
  };
  const fightAttribute = context.skillAttributes.fight as
    AttributeId | undefined;
  // Só Força e Destreza mudam; Luta acompanha o atributo dela.
  const fightChange =
    fightAttribute === "strength" || fightAttribute === "dexterity"
      ? rules[fightAttribute] || 0
      : 0;
  const attack: SheetAttack | null = rules.damage
    ? {
        id: "wild-shape",
        name: "Arma natural da forma",
        adaptable: false,
        modes: ["melee"],
        input: {
          weapon: {
            name: "Arma natural",
            group: "melee",
            size: "light",
            natural: true,
            damage: rules.damage,
            critical: rules.threatRange ? String(rules.threatRange) : null,
          },
          scores: {
            fight: (context.skillScores.fight || 0) + fightChange,
            aim: context.skillScores.aim || 0,
          },
          fightAttribute,
          attributes,
          // O dano da forma já conta o tamanho dela.
          size: "medium",
          powerIds: context.abilities,
          classLevels: context.classLevels,
          tormentaPowers: context.tormentaPowerCount,
          unarmedBonus: context.weaponContext.originEffects?.unarmedDamage || 0,
        },
      }
    : null;

  return { rules, attributes, attack };
}

const MOVEMENT_LABELS: Readonly<Record<string, string>> = {
  land: "Deslocamento terrestre",
  climb: "Deslocamento de escalada",
  swim: "Deslocamento de natação",
  flight: "Deslocamento de voo",
};

export const getMovementLabel = (id: string) => MOVEMENT_LABELS[id] ?? id;

// Os bônus da forma, prontos para a tela.
export function describeWildShape({
  rules,
  attributes,
}: ReturnType<typeof buildWildShape>) {
  const facts: [label: string, value: string][] = [];
  const add = (label: string, value: number | undefined, suffix = "") => {
    if (value) {
      facts.push([label, `${signed(value)}${suffix}`]);
    }
  };

  add("Força", rules.strength, ` (fica ${signed(attributes.strength)})`);
  add("Destreza", rules.dexterity, ` (fica ${signed(attributes.dexterity)})`);
  add("Defesa", rules.defense);
  if (rules.damageReduction) {
    facts.push(["Redução de dano", String(rules.damageReduction)]);
  }
  if (rules.naturalWeapons && rules.damage) {
    facts.push([
      rules.naturalWeapons > 1
        ? `${rules.naturalWeapons} armas naturais`
        : "Arma natural",
      `${rules.damage}, crítico ${describeCritical({ threat: rules.threatRange ?? 20, multiplier: 2 })}`,
    ]);
  }
  add("Deslocamento", rules.movementBonus, " m");
  if (rules.selectedMovement) {
    const { type, value } = rules.selectedMovement;

    facts.push([getMovementLabel(type), `${value} m`]);
  }
  if (rules.flight) {
    facts.push([getMovementLabel("flight"), `${rules.flight} m`]);
  }
  if (rules.size) {
    facts.push(["Tamanho", SIZE_LABELS[rules.size] ?? rules.size]);
  }
  add("Furtividade", rules.stealthBonus ?? rules.stealthPenalty);
  add("Testes de manobra", rules.maneuverBonus ?? rules.maneuverPenalty);
  add("Enganação para passar por animal", 10);

  return facts;
}
