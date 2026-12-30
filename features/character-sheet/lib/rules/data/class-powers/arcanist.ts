import type { ClassPowerEntry } from "./index.ts";
import {
  SOURCE_GODS_OF_ARTON,
  type SourceId,
} from "@/features/character-sheet/lib/rules/data/sources.ts";

export const arcanistPowers: ClassPowerEntry[] = [
  {
    id: "arcane-battle",
    name: "Arcano de Batalha",
    requirements: [],
    effect: { spellDamageAttribute: "key-attribute" },
    effectDescription: "Soma o atributo-chave às rolagens de dano das magias.",
  },
  {
    id: "attribute-increase",
    name: "Aumento de Atributo",
    requirements: [],
    repeatable: true,
    effect: { attributeBonus: 1, limit: "once-per-tier" },
    effectDescription:
      "Aumenta um atributo em 1. O mesmo atributo só pode receber este aumento uma vez por patamar: Iniciante (1º ao 4º nível), Veterano (5º ao 10º), Campeão (11º ao 16º) e Lenda (17º ao 20º).",
  },
  {
    id: "witch-cauldron",
    name: "Caldeirão do Bruxo",
    requirements: ["path:witch", "trained:craft-alchemist"],
    effect: { grantsPower: "preparar-pocao", maximumSpellCircle: 5 },
    effectDescription:
      "Permite fabricar poções como Preparar Poção; com ambos os poderes, alcança magias de até 5º círculo.",
  },
  {
    id: "magical-knowledge",
    name: "Conhecimento Mágico",
    requirements: [],
    repeatable: true,
    effect: { additionalKnownSpells: 2 },
    effectDescription:
      "Aprende duas magias de qualquer círculo que possa lançar; pode ser escolhido várias vezes.",
  },
  {
    id: "improved-counterspell",
    name: "Contramágica Aprimorada",
    requirements: ["power:dissipar-magia"],
    effect: { counterspellAction: "reaction", frequency: "once-per-round" },
    effectDescription:
      "Permite fazer uma contramágica como reação, uma vez por rodada.",
  },
  {
    id: "mysterious-aura",
    name: "Envolto em Mistério",
    requirements: [],
    effect: {
      skillBonuses: { deception: 5, intimidation: 5 },
      targetRestriction: "not-trained-in-knowledge-or-mysticism",
    },
    effectDescription:
      "Concede +5 em Enganação e Intimidação contra pessoas não treinadas em Conhecimento ou Misticismo.",
  },
  {
    id: "arcane-scribe",
    name: "Escriba Arcano",
    requirements: ["path:wizard", "trained:craft-scribe"],
    effect: {
      learnSpellFromScroll: true,
      daysPerManaPoint: 1,
      pricePerManaPoint: 250,
    },
    effectDescription:
      "Permite aprender magias copiando pergaminhos e grimórios, ao custo de um dia e T$ 250 por PM da magia.",
  },
  {
    id: "school-specialist",
    name: "Especialista em Escola",
    requirements: ["path:witch-or-wizard"],
    effect: { selectedSchoolSaveDc: 2 },
    effectDescription:
      "Escolhe uma escola e aumenta em +2 a CD para resistir às magias dela.",
  },
  {
    id: "familiar",
    name: "Familiar",
    requirements: [],
    effect: { grantsFamiliar: true },
    effectDescription:
      "Concede um familiar mágico com benefício escolhido entre as espécies disponíveis.",
  },
  {
    id: "mana-flow",
    name: "Fluxo de Mana",
    requirements: ["class-level:10"],
    effect: { simultaneousSustainedEffects: 2, sustainAction: "free" },
    effectDescription:
      "Permite manter dois efeitos sustentados simultaneamente com uma ação livre, pagando cada custo.",
  },
  {
    id: "vital-focus",
    name: "Foco Vital",
    requirements: ["path:witch"],
    effect: { lethalDamageRedirectedToFocus: true, minimumHitPoints: 1 },
    effectDescription:
      "Enquanto segura o foco, pode transferir para ele o dano que o reduziria a 0 PV ou menos; o foco pode ser destruído.",
  },
  {
    id: "arcane-strengthening",
    name: "Fortalecimento Arcano",
    requirements: ["class-level:5"],
    effect: { spellSaveDc: 1, spellSaveDcAtCircle4: 2 },
    effectDescription:
      "Aumenta em +1 a CD das magias; quando puder lançar magias de 4º círculo, o bônus passa a +2.",
  },
  {
    id: "improved-heritage",
    name: "Herança Aprimorada",
    requirements: ["path:sorcerer", "class-level:6"],
    effect: { bloodlineTier: "improved" },
    effectDescription: "Concede a herança aprimorada da linhagem sobrenatural.",
  },
  {
    id: "superior-heritage",
    name: "Herança Superior",
    requirements: ["power:improved-heritage", "class-level:11"],
    effect: { bloodlineTier: "superior" },
    effectDescription: "Concede a herança superior da linhagem sobrenatural.",
  },
  {
    id: "potent-magic",
    name: "Magia Pungente",
    requirements: [],
    effect: { spellSaveDcBonus: 2, manaCost: 1 },
    effectDescription:
      "Ao lançar uma magia, pode gastar 1 PM para aumentar em +2 a CD para resistir a ela.",
  },
  {
    id: "school-master",
    name: "Mestre em Escola",
    requirements: ["power:school-specialist", "class-level:8"],
    effect: { selectedSchoolManaCost: -1 },
    effectDescription:
      "Reduz em 1 PM o custo das magias da escola escolhida em Especialista em Escola.",
  },
  {
    id: "magical-power",
    name: "Poder Mágico",
    requirements: [],
    repeatable: true,
    effect: { manaPerArcanistLevel: 1 },
    effectDescription:
      "Concede +1 PM por nível de arcanista, retroativo e crescente com novos níveis.",
  },
  {
    id: "arcane-ray",
    name: "Raio Arcano",
    requirements: [],
    effect: {
      action: "standard",
      range: "short",
      damage: "1d8 essence",
      damagePerCircleAboveFirst: "1d8",
      save: "reflex-half",
      countsAsSpell: true,
    },
    effectDescription:
      "Dispara energia de essência em alcance curto; o dano cresce em 1d8 por círculo acima do primeiro e pode ser reduzido à metade por Reflexos.",
  },
  {
    id: "elemental-ray",
    name: "Raio Elemental",
    requirements: ["power:arcane-ray"],
    effect: {
      manaCost: 1,
      damageTypes: ["acid", "electricity", "fire", "cold", "darkness"],
      failedSaveConditions: true,
    },
    effectDescription:
      "Permite alterar o dano do Raio Arcano para um tipo elemental ou trevas e aplicar a condição correspondente se o alvo falhar em Reflexos.",
  },
  {
    id: "powerful-ray",
    name: "Raio Poderoso",
    requirements: ["power:arcane-ray"],
    effect: { damageDie: "d12", range: "medium" },
    effectDescription:
      "Aumenta os dados do Raio Arcano para d12 e seu alcance para médio.",
  },
  {
    id: "wizard-ink",
    name: "Tinta do Mago",
    requirements: ["path:wizard", "trained:craft-scribe"],
    effect: {
      grantsPower: "escrever-pergaminho",
      scrollCraftingCostMultiplier: 0.5,
    },
    effectDescription:
      "Permite fabricar pergaminhos como Escrever Pergaminho; se possuir ambos, reduz o custo de fabricação pela metade.",
  },
];

export type ArcanistFamiliar = {
  name: string;
  effect: {
    spellSaveDc?: { fortitude?: number; reflexes?: number; will?: number };
    touchSpellRange?: string;
    manaCost?: number;
    rerollBest?: string[];
    cannotBeSurprised?: boolean;
    cannotBeFlatFooted?: boolean;
    darkvision?: boolean;
    stealthBonus?: number;
    blindsight?: string;
    keyAttributeReplacesConstitutionForFortitude?: boolean;
    keyAttributeAddsToMaximumHitPoints?: boolean;
  };
};

export const arcanistFamiliarOptions: Readonly<
  Record<string, ArcanistFamiliar>
> = Object.freeze({
  butterfly: { name: "Borboleta", effect: { spellSaveDc: { will: 1 } } },
  snake: { name: "Cobra", effect: { spellSaveDc: { fortitude: 1 } } },
  owl: { name: "Coruja", effect: { touchSpellRange: "short", manaCost: 1 } },
  raven: {
    name: "Corvo",
    effect: { rerollBest: ["mysticism", "will"], manaCost: 1 },
  },
  falcon: {
    name: "Falcão",
    effect: { cannotBeSurprised: true, cannotBeFlatFooted: true },
  },
  cat: { name: "Gato", effect: { darkvision: true, stealthBonus: 2 } },
  lizard: { name: "Lagarto", effect: { spellSaveDc: { reflexes: 1 } } },
  bat: { name: "Morcego", effect: { blindsight: "short" } },
  rat: {
    name: "Rato",
    effect: { keyAttributeReplacesConstitutionForFortitude: true },
  },
  toad: { name: "Sapo", effect: { keyAttributeAddsToMaximumHitPoints: true } },
});

type BloodlineEffects = Record<string, string | number | boolean | string[]>;

export type SorcererBloodline = {
  name: string;
  source?: SourceId;
  sourcePage?: number;
  damageTypes?: string[];
  basic: BloodlineEffects;
  improved: BloodlineEffects;
  superior: BloodlineEffects;
};

export const sorcererBloodlines: Readonly<Record<string, SorcererBloodline>> =
  Object.freeze({
    draconic: {
      name: "Dracônica",
      damageTypes: ["acid", "electricity", "fire", "cold"],
      basic: {
        initialHitPointsCharisma: true,
        damageResistance: 5,
      },
      improved: {
        spellManaCostReduction: 1,
        damageBonusPerDie: 1,
      },
      superior: {
        initialHitPointsCharismaMultiplier: 2,
        damageImmunity: true,
        temporaryManaOnSpellKill: "spell-circle",
      },
    },
    fey: {
      name: "Feérica",
      basic: {
        trainedSkill: "deception",
        spellCircle: 1,
        spellSchools: ["enchantment", "illusion"],
        spellTypes: ["arcane", "divine"],
      },
      improved: {
        spellSaveDcBonus: 2,
        spellManaCostReduction: 1,
        spellSchools: ["enchantment", "illusion"],
      },
      superior: {
        charismaBonus: 2,
        failedSpellSaveCondition: "broken",
        spellSchools: ["enchantment", "illusion"],
      },
    },
    blessed: {
      name: "Abençoada",
      source: SOURCE_GODS_OF_ARTON,
      sourcePage: 33,
      basic: {
        spellCircle: 1,
        spellTypes: ["divine"],
        maximumDivineCircle: 1,
        grantedPowerAtClassLevel: 2,
      },
      improved: {
        divineSpellManaCostReduction: 1,
        maximumDivineCircle: 3,
      },
      superior: {
        wisdomBonus: 1,
        dailySwappableDivineSpells: true,
        maximumDivineCircle: 5,
      },
    },
    red: {
      name: "Rubra",
      basic: {
        tormentaPowerBonus: 1,
        alternativeAttributeLoss: true,
      },
      improved: {
        spellManaCostReduction: 1,
        spellsPerTormentaPower: true,
        countsAsTormentaPower: true,
        excludedFromCharismaLoss: true,
      },
      superior: {
        manaPerTormentaPower: 4,
        countsAsTormentaPower: true,
        excludedFromCharismaLoss: true,
      },
    },
  });
