import type { AttributeModifiers } from "@/features/character-sheet/lib/rules/data/attributes.ts";
import type {
  Race,
  RaceTraits,
} from "@/features/character-sheet/lib/rules/data/races.ts";
import {
  SOURCE_THREATS_OF_ARTON,
  type SourceId,
} from "@/features/character-sheet/lib/rules/data/sources.ts";

type GolemChassis = {
  id: string;
  name: string;
  attributeModifiers: AttributeModifiers;
  flexibleBonuses?: { count: number };
  traits: RaceTraits;
  forbidden?: { energySources?: string[]; elementalSources?: string[] };
  description: string;
};

type GolemSize = {
  id: "small" | "medium" | "large";
  name: string;
  attributeModifiers: AttributeModifiers;
};

export type GolemVariants = {
  source: SourceId;
  sourcePage: number;
  baseAttributeModifiers: AttributeModifiers;
  chassisTraitKeys: readonly (keyof RaceTraits)[];
  chassis: Readonly<Record<string, GolemChassis>>;
  size: Readonly<Record<string, GolemSize>>;
};

// Golens despertos (Ameaças de Arton, pp. 134–135): chassi, fonte de energia
// e tamanho do golem. O golem do Livro Base é o golem de ferro médio com fonte
// elemental; sem nenhuma destas escolhas ele continua exatamente assim.
//
// Chassi: modificadores de atributo cumulativos com o golem base (Força +1,
// Carisma –1) e com o tamanho. `traits` substituem os traços do chassi de ferro
// (deslocamento, Defesa, penalidade de armadura, redução de dano etc.).
// `forbidden` lista as fontes de energia que o chassi não permite.

const IGNORES_PENALTIES = {
  movement: 6,
  ignoresArmorAndLoadMovementPenalty: true,
};

export const GOLEM_SOURCE_PAGE = 134;

export const golemBaseAttributeModifiers = Object.freeze({
  strength: 1,
  charisma: -1,
});

export const golemChassis: Readonly<Record<string, GolemChassis>> =
  Object.freeze({
    barro: {
      id: "barro",
      name: "Barro",
      attributeModifiers: { constitution: 2 },
      traits: { ignoresDifficultTerrain: true, passesTightSpaces: true },
      description:
        "Constituição +2. Seu deslocamento não é afetado por terreno difícil e você passa automaticamente em testes de Acrobacia para passar por espaços apertados. Se ficar mais de um dia sem contato com água, não recupera PM com descanso até voltar para a água.",
    },
    bronze: {
      id: "bronze",
      name: "Bronze",
      attributeModifiers: {},
      flexibleBonuses: { count: 2 },
      traits: {
        ignoresArmorAndLoadMovementPenalty: true,
        armorCountsAsWornItem: true,
        normalArmorDonning: true,
      },
      description:
        "+1 em dois atributos. Seu deslocamento não é reduzido por armaduras pesadas ou excesso de carga. Sua armadura não é acoplada ao corpo: você pode removê-la e colocá-la no tempo normal, mas ela conta em seu limite de itens vestidos.",
    },
    carne: {
      id: "carne",
      name: "Carne",
      attributeModifiers: { constitution: 2, strength: 1, charisma: -1 },
      traits: {
        ...IGNORES_PENALTIES,
        immunities: ["polymorph", "darkness"],
        slowedByMagicalFireAndCold: true,
      },
      forbidden: {
        energySources: ["steam"],
        elementalSources: ["water", "fire"],
      },
      description:
        "Constituição +2, Força +1, Carisma –1. Seu deslocamento é 6 m, mas não é reduzido por armadura ou excesso de carga. Você é imune a metamorfose e trevas, mas não pode escolher elemental (água ou fogo) ou vapor como fonte de energia, e dano mágico de fogo e frio o deixa lento por 1d4 rodadas.",
    },
    espelhos: {
      id: "espelhos",
      name: "Espelhos",
      attributeModifiers: { charisma: 2, wisdom: 1, constitution: -1 },
      traits: { copiesClassAbilities: true },
      description:
        "Carisma +2, Sabedoria +1, Constituição –1. Quando uma criatura em alcance curto usa uma habilidade de classe que você possa ver, você pode gastar 1 PM para copiá-la. Até o fim do seu próximo turno, pode usá-la como habilidade de raça (usando seu Carisma, se ela usar um atributo). Se copiar outra habilidade, perde a anterior.",
    },
    ferro: {
      id: "ferro",
      name: "Ferro",
      attributeModifiers: { strength: 1, constitution: 1 },
      traits: { ...IGNORES_PENALTIES, defenseBonus: 2, armorPenalty: -2 },
      description:
        "Força +1, Constituição +1. Seu deslocamento é 6 m, mas não é reduzido por armadura ou excesso de carga. Você recebe +2 na Defesa, mas possui penalidade de armadura –2.",
    },
    "gelo-eterno": {
      id: "gelo-eterno",
      name: "Gelo Eterno",
      attributeModifiers: { constitution: 2 },
      traits: {
        ...IGNORES_PENALTIES,
        immunities: ["cold"],
        damageReduction: { fire: 10 },
      },
      forbidden: { energySources: ["steam"], elementalSources: ["fire"] },
      description:
        "Constituição +2. Seu deslocamento é 6 m, mas não é reduzido por armadura ou excesso de carga. Você é imune a frio e tem redução de fogo 10, mas não pode escolher elemental (fogo) ou vapor como fonte de energia.",
    },
    pedra: {
      id: "pedra",
      name: "Pedra",
      attributeModifiers: { constitution: 2 },
      traits: {
        ...IGNORES_PENALTIES,
        cannotRun: true,
        damageReduction: { slashing: 5, fire: 5, piercing: 5 },
      },
      description:
        "Constituição +2. Você não pode correr e seu deslocamento é 6 m, mas não é reduzido por armadura ou excesso de carga. Você tem redução de corte, fogo e perfuração 5.",
    },
    sucata: {
      id: "sucata",
      name: "Sucata",
      attributeModifiers: { strength: 1, constitution: 1 },
      traits: { ...IGNORES_PENALTIES, prolongedCareRecoveryPerLevel: 2 },
      description:
        "Força +1, Constituição +1. Seu deslocamento é 6 m, mas não é reduzido por armadura ou excesso de carga. Quando recebe cuidados prolongados com Ofício (artesão), sua recuperação de PV aumenta em +2 por nível nesse dia (em vez de +1).",
    },
  });

// Traços do golem base que pertencem ao chassi (e por isso são trocados).
export const golemChassisTraitKeys: readonly (keyof RaceTraits)[] =
  Object.freeze([
    "movement",
    "ignoresArmorAndLoadMovementPenalty",
    "defenseBonus",
    "armorPenalty",
    "armorDonningTimeHours",
  ]);

export const golemSizes: Readonly<Record<string, GolemSize>> = Object.freeze({
  small: { id: "small", name: "Pequeno", attributeModifiers: { dexterity: 1 } },
  medium: { id: "medium", name: "Médio", attributeModifiers: {} },
  large: { id: "large", name: "Grande", attributeModifiers: { dexterity: -1 } },
});

export const golemEnergySources = Object.freeze([
  "alchemical",
  "elemental",
  "sacred",
  "steam",
]);

// Acrescenta ao golem do Livro Base as escolhas dos golens despertos.
export function extendGolemRace(baseGolem: Race): Race {
  return {
    ...baseGolem,
    optionalChoices: ["chassis", "golemSize", "energySource"],
    conditionalChoices: {
      elementalSource: {
        choice: "energySource",
        equals: "elemental",
        orUnset: true,
      },
      sacredSpell: { choice: "energySource", equals: "sacred" },
    },
    choices: {
      chassis: Object.keys(golemChassis),
      golemSize: Object.keys(golemSizes),
      energySource: [...golemEnergySources],
      elementalSource: baseGolem.choices!.elementalSource,
      sacredSpell: { circle: 1, type: "divine", attribute: "wisdom" },
      origin: baseGolem.choices!.origin,
      generalPower: baseGolem.choices!.generalPower,
    },
    variants: {
      source: SOURCE_THREATS_OF_ARTON,
      sourcePage: GOLEM_SOURCE_PAGE,
      baseAttributeModifiers: golemBaseAttributeModifiers,
      chassisTraitKeys: golemChassisTraitKeys,
      chassis: golemChassis,
      size: golemSizes,
    },
  };
}
