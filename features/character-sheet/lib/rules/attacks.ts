import { CHARACTER_TIERS } from "@/features/character-sheet/lib/rules/constants.ts";
import { getCharacterTier } from "@/features/character-sheet/lib/rules/progression-validation.ts";
import type {
  AttributeId,
  AttributeModifiers,
} from "@/features/character-sheet/lib/rules/data/attributes.ts";
import {
  activeAttackRules,
  isAgileByPower,
  passiveAttackRules,
  type ActiveAttackRule,
  type AttackRule,
  type AttackSituation,
} from "@/features/character-sheet/lib/rules/data/attack-effects.ts";
import type { Weapon } from "@/features/character-sheet/lib/rules/data/weapons.ts";
import { ATTRIBUTE_LABELS } from "@/features/character-sheet/lib/rules/constants.ts";
import { collectEnchantmentEffects } from "@/features/character-sheet/lib/rules/enchantments.ts";
import { shiftDamageStep } from "@/features/character-sheet/lib/rules/equipment-use.ts";
import { WEAPON_PROFICIENCY_PENALTY } from "@/features/character-sheet/lib/rules/proficiency.ts";

// Parcela de um ataque ou dano, para a ficha mostrar de onde vem o total.
export type RollPart = { label: string; value: number };

export type AttackMode = "melee" | "ranged";

export type AttackWeapon = Pick<Weapon, "name" | "group" | "size"> &
  Partial<Weapon> & {
    // Ataque desarmado e armas naturais não são itens empunhados.
    natural?: boolean;
    unarmed?: boolean;
    // Nome da arma comum sobre a qual a mágica foi feita.
    baseName?: string;
  };

export type AttackInput = {
  weapon: AttackWeapon;
  mode: AttackMode;
  // Bônus de Luta e de Pontaria já somados pela ficha.
  scores: { fight: number; aim: number };
  fightAttribute?: AttributeId;
  attributes: AttributeModifiers;
  size?: string;
  proficient?: boolean;
  materialId?: string;
  enchantmentIds?: string[];
  // Poderes e habilidades de classe e de raça.
  powerIds?: readonly string[];
  // Nível na classe que deu o poder Arqueiro; é o limite do bônus.
  archerLevel?: number;
  // Nomes escritos em Foco em Arma e em Especialização em Arma.
  focusedWeapons?: readonly string[];
  specializedWeapons?: readonly string[];
  dwarf?: boolean;
  stoneAxe?: boolean;
  origin?: { attack: number; damage: number; threat: number };
  unarmedBonus?: number;
  classLevels?: Readonly<Record<string, number>>;
  highestCircle?: number;
  tormentaPowers?: number;
  shield?: boolean;
  heavyArmor?: boolean;
  armored?: boolean;
  // Não segura mais nada além da arma.
  freeHand?: boolean;
  twoHanded?: boolean;
  // PM a gastar em Ataque Especial; sem isto, o máximo do nível.
  specialAttackMana?: number;
  // Habilidades ligadas pelo jogador (`activeAttackRules`).
  active?: readonly string[];
};

// Passos de dano pelo tamanho de quem usa a arma (p. 106).
const SIZE_DAMAGE_STEPS: Readonly<Record<string, number>> = {
  tiny: -1,
  large: 1,
  huge: 1,
  colossal: 2,
};

// "rage-3" vale 3 para o prefixo "rage-"; fica o maior de todos.
const getRank = (powerIds: readonly string[], prefix: string) =>
  Math.max(
    0,
    ...powerIds.map((id) =>
      id.startsWith(prefix) ? parseInt(id.slice(prefix.length), 10) || 0 : 0,
    ),
  );

const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

// Formas de atacar com a arma: as de arremesso também servem de perto, e as
// corpo a corpo que se arremessam também servem de longe.
export function getAttackModes(weapon: AttackWeapon): AttackMode[] {
  if (weapon.group === "melee") {
    return weapon.thrown ? ["melee", "ranged"] : ["melee"];
  }

  return weapon.meleeAttackPenalty ? ["ranged", "melee"] : ["ranged"];
}

// Arma de uma mão que muda de dano quando usada com as duas ("1d8/1d10").
export const isAdaptable = (weapon: AttackWeapon) =>
  Boolean(
    weapon.abilities?.includes("Adaptável") && weapon.damage?.includes("/"),
  );

// "19/x3" em margem e multiplicador; sem um deles, vale 20 e x2.
export function parseCritical(critical?: string | null) {
  const threat = /(?:^|\/)(\d+)/.exec(critical || "")?.[1];
  const multiplier = /x(\d+)/.exec(critical || "")?.[1];

  return { threat: Number(threat ?? 20), multiplier: Number(multiplier ?? 2) };
}

const hasSource = (powerIds: readonly string[], source?: string) =>
  !source ||
  (source.endsWith("-")
    ? getRank(powerIds, source) > 0
    : powerIds.includes(source));

// Teste de ataque, dano e crítico de uma arma com tudo o que vale sempre e com
// as habilidades ligadas em `active`. As que o jogador pode ligar com esta arma
// voltam em `options`, com o efeito e o custo já calculados.
export function calculateAttack({
  weapon,
  mode,
  scores,
  fightAttribute = "strength",
  attributes,
  size = "medium",
  proficient = true,
  materialId,
  enchantmentIds = [],
  powerIds = [],
  archerLevel = 0,
  focusedWeapons = [],
  specializedWeapons = [],
  dwarf = false,
  stoneAxe = false,
  origin = { attack: 0, damage: 0, threat: 0 },
  unarmedBonus = 0,
  classLevels = {},
  highestCircle = 0,
  tormentaPowers = 0,
  shield = false,
  heavyArmor = false,
  armored = false,
  freeHand = false,
  twoHanded = weapon.size === "two-handed",
  specialAttackMana,
  active = [],
}: AttackInput) {
  const has = (id: string) => powerIds.includes(id);
  const melee = mode === "melee";
  const strength = attributes.strength || 0;
  const dexterity = attributes.dexterity || 0;
  const enchantments = collectEnchantmentEffects(enchantmentIds);
  const firing = !melee && !weapon.thrown;
  const weaponName = normalize(`${weapon.name} ${weapon.baseName || ""}`);
  const agile =
    weapon.size === "light" ||
    Boolean(weapon.abilities?.includes("Ágil")) ||
    isAgileByPower(weaponName, has);
  const finesse =
    has("acuidade-com-arma") &&
    (melee ? agile || Boolean(weapon.thrown) : Boolean(weapon.thrown));
  const isChosen = (names: readonly string[]) =>
    names.some((name) => name && weaponName.includes(normalize(name)));

  const attackParts: RollPart[] = [
    melee
      ? { label: "Luta", value: scores.fight }
      : { label: "Pontaria", value: scores.aim },
  ];
  const damageParts: RollPart[] = [];
  const add = (parts: RollPart[], label: string, value: number) => {
    if (value) {
      parts.push({ label, value });
    }
  };

  const firearm = weapon.proficiency === "firearms";
  // Inventor com Armeiro ou Balística, e a Tradição de Ayrelynn.
  const armorer = melee && !weapon.natural && has("armorer");
  const ballistics = firing && has("ballistics");
  const ayrelynn = firearm && has("tradicao-de-ayrelynn");
  // Atributos que podem entrar no lugar do normal: só trocam quando ajudam.
  const swap = (
    parts: RollPart[],
    current: number,
    options: readonly (false | undefined | AttributeId)[],
    original: string,
  ) => {
    const best = options
      .filter((id): id is AttributeId => Boolean(id))
      .sort((a, b) => (attributes[b] || 0) - (attributes[a] || 0))[0];

    if (best) {
      add(
        parts,
        `${ATTRIBUTE_LABELS[best]} no lugar ${original}`,
        Math.max(0, (attributes[best] || 0) - current),
      );
    }
  };

  if (melee) {
    swap(
      attackParts,
      attributes[fightAttribute] || 0,
      [
        (finesse || weapon.alternateAttackAttribute === "dexterity") &&
          "dexterity",
        armorer && "intelligence",
      ],
      "da Força",
    );
  } else {
    swap(
      attackParts,
      dexterity,
      [
        ballistics && "intelligence",
        ayrelynn && "wisdom",
        weapon.thrown && has("arremesso-potente") && "strength",
      ],
      "da Destreza",
    );
  }
  add(
    attackParts,
    "Sem proficiência",
    proficient ? 0 : WEAPON_PROFICIENCY_PENALTY,
  );
  add(
    attackParts,
    "Arma de arremesso usada de perto",
    melee ? weapon.meleeAttackPenalty || 0 : 0,
  );
  add(
    attackParts,
    "Arma desbalanceada",
    weapon.abilities?.includes("Desbalanceada") ? -2 : 0,
  );
  // Bônus de encantos não se acumulam: vale o maior.
  add(
    attackParts,
    "Arma mágica",
    Math.max(weapon.attackBonus || 0, enchantments.attackBonus),
  );
  add(
    attackParts,
    "Anão com machados, martelos, marretas e picaretas",
    dwarf && /machad|martel|marret|picaret/.test(weaponName) ? 2 : 0,
  );
  add(attackParts, "Machado de Pedra", stoneAxe ? 1 : 0);
  add(attackParts, "Origem e poderes concedidos", origin.attack);
  add(
    attackParts,
    "Foco em Arma",
    has("foco-em-arma") && isChosen(focusedWeapons) ? 2 : 0,
  );
  add(
    attackParts,
    "Estilo de Arma Longa",
    has("estilo-de-arma-longa") && weapon.abilities?.includes("Alongada")
      ? 2
      : 0,
  );
  add(
    attackParts,
    "Estilo de Arremesso com Saque Rápido",
    !melee && weapon.thrown && has("estilo-de-arremesso") && has("saque-rapido")
      ? 2
      : 0,
  );

  const oneHandFree = melee && freeHand && !twoHanded && !weapon.natural;

  add(
    attackParts,
    "Estilo de Uma Arma",
    oneHandFree && has("estilo-de-uma-arma") ? 2 : 0,
  );

  if (!firing || weapon.usesStrengthForDamage) {
    add(damageParts, "Força", strength);
  }
  if (!firing) {
    swap(
      damageParts,
      strength,
      [finesse && "dexterity", armorer && "intelligence"],
      "da Força",
    );
  }
  if (firing && has("estilo-de-disparo")) {
    add(
      damageParts,
      "Estilo de Disparo",
      Math.max(
        dexterity,
        ballistics ? attributes.intelligence || 0 : dexterity,
        ayrelynn ? attributes.wisdom || 0 : dexterity,
      ),
    );
  }
  add(
    damageParts,
    "Arma mágica",
    Math.max(weapon.damageBonus || 0, enchantments.damageBonus),
  );
  add(damageParts, "Gelo eterno (frio)", materialId === "eternal-ice" ? 2 : 0);
  add(damageParts, "Machado de Pedra", stoneAxe ? 1 : 0);
  add(damageParts, "Origem e poderes concedidos", origin.damage);
  add(
    damageParts,
    "Bônus em ataques desarmados e naturais",
    weapon.natural ? unarmedBonus : 0,
  );
  add(
    damageParts,
    "Especialização em Arma",
    has("weapon-specialization") && isChosen(specializedWeapons) ? 2 : 0,
  );
  add(
    damageParts,
    "Estilo de Arremesso",
    !melee && weapon.thrown && has("estilo-de-arremesso") ? 2 : 0,
  );
  add(
    damageParts,
    "Estilo de Duas Mãos",
    melee && twoHanded && weapon.size !== "light" && has("estilo-de-duas-maos")
      ? 5
      : 0,
  );
  add(damageParts, "Pistoleiro", firearm && has("gunfighter") ? 2 : 0);
  add(
    damageParts,
    "Arqueiro",
    !melee && has("archer")
      ? Math.max(0, Math.min(attributes.wisdom || 0, archerLevel))
      : 0,
  );

  const [oneHandDamage, twoHandDamage] = (weapon.damage || "").split("/");
  const baseDamage =
    (twoHanded && isAdaptable(weapon) ? twoHandDamage : oneHandDamage) || null;
  const maxSpecialAttackMana = getRank(powerIds, "special-attack-") / 4;
  const situation: AttackSituation = {
    name: weaponName,
    melee,
    thrown: !melee && Boolean(weapon.thrown),
    firing,
    natural: Boolean(weapon.natural),
    unarmed: Boolean(weapon.unarmed),
    agile,
    twoHanded,
    oneHandFree,
    firearm,
    magic: Boolean(weapon.magic) || enchantmentIds.length > 0,
    shield,
    heavyArmor,
    armored,
    damageType: weapon.damageType || "",
    characterTier:
      CHARACTER_TIERS.indexOf(
        getCharacterTier(
          Object.values(classLevels).reduce((sum, level) => sum + level, 0),
        ),
      ) + 1,
    dieSides: Number(/d(\d+)/.exec(baseDamage || "")?.[1] ?? 0),
    attributes,
    classLevels,
    highestCircle,
    tormentaPowers,
    specialAttackMana: Math.min(
      specialAttackMana ?? maxSpecialAttackMana,
      maxSpecialAttackMana,
    ),
    rank: (prefix) => getRank(powerIds, prefix),
    diceOf: (prefix) =>
      powerIds.findLast((id) => id.startsWith(prefix))?.slice(prefix.length),
    count: (prefix) => powerIds.filter((id) => id.startsWith(prefix)).length,
    has,
    isActive: (id) => active.includes(id),
  };
  const resolve = ({ effect }: AttackRule) =>
    typeof effect === "function" ? effect(situation) : effect;
  const isAvailable = ({ source, applies }: AttackRule) =>
    hasSource(powerIds, source) && (!applies || applies(situation));
  const options = activeAttackRules.filter(isAvailable);
  const effects = [
    ...passiveAttackRules.filter(isAvailable),
    ...options.filter(({ id }) => active.includes(id)),
  ].map((rule) => ({ label: rule.label, effect: resolve(rule) }));
  const total = (key: "steps" | "threat" | "multiplier") =>
    effects.reduce((sum, { effect }) => sum + (effect[key] || 0), 0);

  for (const { label, effect } of effects) {
    add(attackParts, label, effect.attack || 0);
    add(damageParts, label, effect.damage || 0);
  }

  const damageSteps =
    (SIZE_DAMAGE_STEPS[size] || 0) +
    (materialId === "adamant" ? 1 : 0) +
    total("steps");
  const critical = parseCritical(weapon.critical);
  const precise = oneHandFree && has("ataque-preciso");
  // Ameaçadora dobra a margem antes dos efeitos que a aumentam.
  const threatRange =
    (21 - critical.threat) * (enchantmentIds.includes("ameacadora") ? 2 : 1) +
    (materialId === "mithral" ? 1 : 0) +
    origin.threat +
    (precise ? 2 : 0) +
    total("threat");
  const sum = (parts: RollPart[]) =>
    parts.reduce((total, { value }) => total + value, 0);

  return {
    attack: sum(attackParts),
    attackParts,
    // `null`: a arma não causa dano (rede, por exemplo).
    damage: baseDamage
      ? damageSteps
        ? (shiftDamageStep(baseDamage, damageSteps) ?? baseDamage)
        : baseDamage
      : null,
    damageBonus: sum(damageParts),
    damageParts,
    // Dados que o crítico não multiplica.
    extraDamage: [
      materialId === "red-matter" && "1d6",
      ...effects.map(({ effect }) => effect.dice),
    ]
      .filter(Boolean)
      .join("+"),
    threat: 21 - threatRange,
    multiplier: critical.multiplier + (precise ? 1 : 0) + total("multiplier"),
    maxSpecialAttackMana,
    options: options.map((rule) => ({
      id: rule.id,
      label: rule.label,
      mana: resolveMana(rule, situation),
      lasts: Boolean(rule.lasts),
      automatic: Boolean(rule.automatic),
      sustained: Boolean(rule.sustained),
      oneTurn: Boolean(rule.oneTurn),
      effect: resolve(rule),
    })),
  };
}

function resolveMana(
  { mana = 0 }: ActiveAttackRule,
  situation: AttackSituation,
) {
  return typeof mana === "function" ? mana(situation) : mana;
}

// Dano no crítico: só os dados da arma são multiplicados (p. 230).
export function multiplyDamage(damage: string, multiplier: number) {
  return damage.replace(
    /^(\d+)d/,
    (_, count: string) => `${Number(count) * multiplier}d`,
  );
}

// O 20 natural sempre acerta, o 1 sempre erra, e o crítico depende da margem.
export function describeAttackDie(die: number, threat: number) {
  if (die === 1) {
    return "miss" as const;
  }

  return die >= threat ? ("critical" as const) : null;
}
