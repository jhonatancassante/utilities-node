export const fighterPowers = [
  {
    id: "improvised-weapon",
    name: "Arma Improvisada",
    requirements: [],
    effect: { improvisedWeaponPenaltyReduction: true },
    effectDescription:
      "Reduz penalidades e melhora o uso de armas improvisadas.",
  },
  {
    id: "until-hit",
    name: "Até Acertar",
    requirements: [],
    effect: { attackRerollOrPersistence: true },
    effectDescription:
      "Permite insistir em ataques até acertar, conforme a condição do poder.",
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
    id: "calloused-arms",
    name: "Braços Calejados",
    requirements: [],
    effect: { unarmedDamageBonus: true },
    effectDescription:
      "Aprimora o dano e a resistência dos ataques desarmados.",
  },
  {
    id: "headbutt",
    name: "Cabeçada",
    requirements: [],
    effect: { unarmedAttackOption: true, stunOrCondition: true },
    effectDescription: "Adiciona uma cabeçada como opção de ataque desarmado.",
  },
  {
    id: "grapple",
    name: "Chave",
    requirements: [],
    effect: { grappleBonus: true, controlGrappledTarget: true },
    effectDescription:
      "Aprimora manobras de agarrar e o controle de criaturas agarradas.",
  },
  {
    id: "ring-confidence",
    name: "Confiança dos Ringues",
    requirements: [],
    effect: { arenaReputationBonus: true },
    effectDescription:
      "A experiência nos ringues concede benefícios em combates e apresentações em arenas.",
  },
  {
    id: "cocky",
    name: "Convencido",
    requirements: [],
    effect: { charismaOrIntimidationCombatBonus: true },
    effectDescription:
      "Usa sua confiança e presença para obter vantagem em confrontos.",
  },
  {
    id: "low-blow",
    name: "Golpe Baixo",
    requirements: [],
    effect: { unarmedAttackImposesCondition: true },
    effectDescription:
      "Aplica uma condição debilitante ao acertar um ataque desarmado.",
  },
  {
    id: "reckless-blow",
    name: "Golpe Imprudente",
    requirements: [],
    effect: { tradeDefenseForDamage: true },
    effectDescription:
      "Troca proteção por maior potencial de dano em ataques desarmados.",
  },
  {
    id: "immobilization",
    name: "Imobilização",
    requirements: [],
    effect: { grappleTargetMovementDenied: true },
    effectDescription: "Impede o deslocamento de uma criatura agarrada.",
  },
  {
    id: "toughened",
    name: "Trincado",
    requirements: [],
    effect: { hitPointsBonus: true },
    effectDescription:
      "Aumenta sua resistência física e capacidade de suportar dano.",
  },
  {
    id: "brawling",
    name: "Trocação",
    requirements: [],
    effect: { extraUnarmedAttack: true },
    effectDescription: "Permite encadear ataques desarmados adicionais.",
  },
  {
    id: "street-talk",
    name: "Língua dos Becos",
    requirements: ["attribute:strength:1"],
    effect: { manaCost: 1, charismaSkillBonus: true },
    effectDescription:
      "Gasta 1 PM para somar Força a um teste de perícia baseado em Carisma.",
  },
  {
    id: "chaotic-brawling",
    name: "Trocação Tumultuosa",
    requirements: ["power:brawling"],
    effect: { manaCost: 2, attackAllAdjacentCreatures: true },
    effectDescription:
      "Ao agredir desarmado, gasta 2 PM para atacar todas as criaturas adjacentes.",
  },
  {
    id: "ground-fighter",
    name: "Lutador de Chão",
    requirements: [],
    effect: { grappleAndTripAttackBonus: 2 },
    effectDescription:
      "Recebe +2 em ataques para agarrar e derrubar e melhora seus ataques contra criaturas agarradas.",
  },
  {
    id: "arena-name",
    name: "Nome na Arena",
    requirements: ["class-level:11"],
    effect: { arenaReputationAndSocialAttitude: true },
    effectDescription:
      "Sua fama nos ringues melhora a reação de pessoas que conhecem sua reputação.",
  },
  {
    id: "bully",
    name: "Valentão",
    requirements: [],
    effect: {
      attackAndDamageBonus: 2,
      againstConditions: ["prone", "flat-footed", "flanked", "helpless"],
    },
    effectDescription:
      "Recebe +2 em ataques e dano contra oponentes caídos, desprevenidos, flanqueados ou indefesos.",
  },
  {
    id: "flying-kick",
    name: "Voadora",
    requirements: [],
    effect: { chargeUnarmedDamageBonus: true },
    effectDescription:
      "Aprimora o dano de um ataque desarmado realizado durante uma investida.",
  },
  {
    id: "adamant-fists",
    name: "Punhos de Adamante",
    requirements: ["class-level:8"],
    effect: { unarmedDamageCountsAsAdamant: true },
    effectDescription:
      "Seus ataques desarmados recebem propriedades de adamante para superar reduções de dano.",
  },
  {
    id: "trip",
    name: "Rasteira",
    requirements: [],
    effect: { unarmedHitKnocksProne: true },
    effectDescription:
      "Ao acertar um ataque desarmado, pode deixar o alvo caído.",
  },
  {
    id: "fit",
    name: "Sarado",
    requirements: ["attribute:strength:3"],
    effect: { strengthToHitPointsAndFortitude: true },
    effectDescription:
      "Soma Força aos PV e à Fortitude; também pode usar Força em Diplomacia com pessoas impressionadas por seu físico.",
  },
  {
    id: "devastating-sequence",
    name: "Sequência Destruidora",
    requirements: ["class-level:6"],
    effect: { consecutiveUnarmedAttacksIncreaseDamage: true },
    effectDescription:
      "Aumenta o dano de ataques desarmados consecutivos durante a mesma sequência.",
  },
];
