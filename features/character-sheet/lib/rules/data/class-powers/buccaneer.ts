import type { ClassPowerEntry } from "./index.ts";

export const buccaneerPowers: ClassPowerEntry[] = [
  {
    id: "gambler",
    name: "Apostador",
    requirements: ["trained:gambling"],
    effect: { downtimeGambling: true },
    effectDescription:
      "Permite apostar em jogos de azar durante um dia, com ganhos e perdas definidos por apostas e CDs crescentes.",
  },
  {
    id: "abuse-the-weak",
    name: "Abusar dos Fracos",
    requirements: ["power:sea-scourge"],
    effect: { damageStepAgainstFear: 1 },
    effectDescription:
      "Aumenta em um passo o dano contra criaturas sob condição de medo.",
  },
  {
    id: "friends-at-port",
    name: "Amigos no Porto",
    requirements: ["attribute:charisma:1", "class-level:6"],
    effect: { portCommunityContact: true, partnerDurationDays: 1 },
    effectDescription:
      "Ao chegar em uma comunidade portuária, você pode fazer um teste de Carisma (CD 10). Se passar, encontra um amigo a quem pode pedir um favor ou que o ajuda como parceiro veterano de um tipo à sua escolha por um dia.",
  },
  {
    id: "parry",
    name: "Aparar",
    requirements: ["power:fencer"],
    effect: {
      oncePerRound: true,
      manaCost: 1,
      attackCheckBonus: "class-level",
      weaponRestriction: "light-or-agile-melee",
    },
    effectDescription:
      "Uma vez por rodada, gasta 1 PM para testar ataque com bônus igual ao nível; se superar o ataque adversário, evita-o.",
  },
  {
    id: "acrobatic-attack",
    name: "Ataque Acrobático",
    requirements: [],
    effect: { attackAndDamageBonus: 2 },
    effectDescription:
      "Recebe +2 no ataque e no dano ao se aproximar com salto ou pirueta e atacar no mesmo turno.",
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
    id: "eager-adventurer",
    name: "Aventureiro Ávido",
    requirements: [],
    effect: {
      oncePerRound: true,
      manaCost: 5,
      extraAction: ["standard", "movement"],
      surtoHeroicoDiscount: 2,
    },
    effectDescription:
      "Uma vez por rodada, gasta 5 PM para uma ação padrão ou de movimento adicional; Surto Heroico reduz o custo em 2 PM.",
  },
  {
    id: "partygoer",
    name: "Folião",
    requirements: ["attribute:charisma:1"],
    effect: { charismaSkillBonus: 2, socialAttitudeImprovement: 1 },
    effectDescription:
      "Em festas e ambientes sociais, recebe +2 em perícias de Carisma e melhora em uma categoria a atitude das pessoas.",
  },
  {
    id: "point-blank-shot",
    name: "Grudar o Cano",
    requirements: ["trained:fight", "power:gunfighter"],
    effect: {
      removesAdjacentFirearmPenalty: true,
      damageStepAgainstAdjacentTarget: 1,
    },
    effectDescription:
      "Remove a penalidade de –5 ao disparar arma de fogo contra inimigo adjacente e aumenta o dano em um passo.",
  },
  {
    id: "sea-legs",
    name: "Pernas do Mar",
    requirements: [],
    effect: {
      skillBonuses: { acrobatics: 2, athletics: 2 },
      noFlatFootedWhileBalancingOrClimbing: true,
    },
    effectDescription:
      "Você recebe +2 em Acrobacia e Atletismo. Ao se equilibrar ou escalar, não fica desprevenido e seu deslocamento não é reduzido à metade.",
  },
  {
    id: "gunfighter",
    name: "Pistoleiro",
    requirements: [],
    effect: { firearmProficiency: true, firearmDamageBonus: 2 },
    effectDescription:
      "Concede proficiência com armas de fogo e +2 nas rolagens de dano com elas.",
  },
  {
    id: "paralyzing-presence",
    name: "Presença Paralisante",
    requirements: ["attribute:charisma:1", "class-level:4"],
    effect: {
      initiativeAddsCharisma: true,
      firstInitiativeGetsExtraStandardAction: true,
    },
    effectDescription:
      "Soma Carisma à Iniciativa e, se for o primeiro, recebe uma ação padrão adicional na primeira rodada.",
  },
  {
    id: "riposte",
    name: "Ripostar",
    requirements: ["power:parry", "class-level:12"],
    effect: {
      manaCost: 1,
      immediateMeleeCounterattackOnSuccessfulParry: true,
    },
    effectDescription:
      "Quando Aparar evita um ataque, pode gastar 1 PM para contra-atacar imediatamente se o inimigo estiver ao alcance.",
  },
  {
    id: "audacious-bravado",
    name: "Bravata Audaz",
    requirements: [],
    effect: { adventureManaBonusPerBuccaneerLevel: 2 },
    effectDescription:
      "Ao cumprir um desafio público específico, recebe +2 PM por nível de bucaneiro até o fim da aventura.",
  },
  {
    id: "reckless-bravado",
    name: "Bravata Imprudente",
    requirements: [],
    effect: {
      firstRoundRestriction: true,
      victoryAttackBonus: 2,
      victoryThreatRangeBonus: 2,
    },
    effectDescription:
      "Assume uma restrição real durante o combate; se vencer, recebe +2 em ataques e margem de ameaça até o fim da aventura.",
  },
  {
    id: "en-garde",
    name: "En Garde",
    requirements: ["power:fencer"],
    effect: {
      action: "movement",
      manaCost: 1,
      threatRangeBonus: 2,
      defenseBonus: 2,
    },
    effectDescription:
      "Assume postura com arma leve ou ágil, recebendo +2 na margem de ameaça e na Defesa.",
  },
  {
    id: "fencer",
    name: "Esgrimista",
    requirements: ["attribute:intelligence:1"],
    effect: { intelligenceToMeleeDamage: true, maximumBonus: "class-level" },
    effectDescription:
      "Soma Inteligência ao dano com armas corpo a corpo leves ou ágeis, limitado ao nível de bucaneiro.",
  },
  {
    id: "sea-scourge",
    name: "Flagelo dos Mares",
    requirements: ["trained:intimidation"],
    effect: {
      learnNonMagicalSpellLikeAbility: "amedrontar",
      keyAttribute: "charisma",
    },
    effectDescription:
      "Aprende a causar medo por presença e intimidação; não é uma habilidade mágica.",
  },
  {
    id: "touche",
    name: "Touché",
    requirements: ["power:fencer", "class-level:10"],
    effect: { manaCost: 2, damageStep: 1, threatRangeBonus: 5 },
    effectDescription:
      "Ao se aproximar e atacar com arma corpo a corpo leve ou ágil, pode gastar 2 PM para aumentar o dano em um passo e a margem de ameaça em +5.",
  },
];
