import type { ClassPowerEntry } from "./index.ts";

export const bardPowers: ClassPowerEntry[] = [
  {
    id: "magical-art",
    name: "Arte Mágica",
    requirements: [],
    effect: { bardAbilitySaveDc: 2, whileInspired: true },
    effectDescription:
      "Enquanto estiver sob Inspiração, aumenta em +2 a CD para resistir às habilidades de bardo.",
  },
  {
    id: "expanded-repertoire",
    name: "Aumentar Repertório",
    requirements: [],
    repeatable: true,
    effect: { additionalKnownSpells: 2 },
    effectDescription:
      "Aprende duas magias adicionais de escolas que possa usar; podem ser arcanas ou divinas.",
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
    id: "blade-dance",
    name: "Dança das Lâminas",
    requirements: ["power:magical-fencing", "class-level:10"],
    effect: { afterStandardActionSpell: "free-melee-attack", manaCost: 1 },
    effectDescription:
      "Após lançar magia com execução padrão, pode gastar 1 PM para fazer um ataque corpo a corpo como ação livre.",
  },
  {
    id: "magical-fencing",
    name: "Esgrima Mágica",
    requirements: [],
    effect: {
      attackSkill: "performance",
      onlyWeapons: "light-or-one-handed-melee",
      whileInspired: true,
    },
    effectDescription:
      "Sob Inspiração, pode usar Atuação no lugar de Luta para atacar com armas corpo a corpo leves ou de uma mão.",
  },
  {
    id: "star-power",
    name: "Estrelato",
    requirements: ["class-level:6"],
    effect: { charismaSkillBonusWhenImpressingAudience: 5 },
    effectDescription:
      "Ao impressionar uma plateia com Atuação, recebe +5 nos testes de perícias baseadas em Carisma.",
  },
  {
    id: "mass-fascination",
    name: "Fascinar em Massa",
    requirements: ["power:music-fascinating-ballad"],
    effect: { manaCost: 2, target: "chosen-creatures-in-music-range" },
    effectDescription:
      "Amplia Balada Fascinante para afetar criaturas escolhidas na área, com um teste contra cada alvo.",
  },
  {
    id: "elemental-strike",
    name: "Golpe Elemental",
    requirements: ["power:magic-strike"],
    effect: {
      damage: "1d6",
      damageType: ["acid", "electricity", "fire", "cold"],
      whileInspired: true,
      scalableEveryFourLevels: true,
    },
    effectDescription:
      "Sob Inspiração, ao acertar ataque corpo a corpo, pode gastar 1 PM para causar +1d6 de dano elemental; a cada quatro níveis pode gastar +1 PM para +1d6.",
  },
  {
    id: "magic-strike",
    name: "Golpe Mágico",
    requirements: ["power:magical-fencing"],
    effect: {
      temporaryManaOnMeleeHit: 2,
      temporaryManaPerSceneCap: "character-level",
    },
    effectDescription:
      "Sob Inspiração, ao acertar ataque corpo a corpo, recebe 2 PM temporários; o total por cena não pode superar o nível.",
  },
  {
    id: "restorative-melody",
    name: "Melodia Restauradora",
    requirements: ["power:music-healing-melody"],
    effect: { manaCost: 2, removesOneCondition: true },
    effectDescription:
      "Ao usar Melodia Curativa, pode gastar +2 PM para remover uma condição da lista prevista na regra.",
  },
  {
    id: "martial-inspiration",
    name: "Inspiração Marcial",
    requirements: [],
    effect: { inspirationBonusAlsoAppliesToDamage: true },
    effectDescription:
      "O bônus da Inspiração também se aplica às rolagens de dano.",
  },
  {
    id: "legends-and-stories",
    name: "Lendas e Histórias",
    requirements: ["attribute:intelligence:1"],
    effect: { rerollLoreCheck: true, manaCost: 1 },
    effectDescription:
      "Gasta 1 PM para rolar novamente teste recém-realizado de Conhecimento, Misticismo, Nobreza ou Religião para informação, identificação de criatura ou item mágico.",
  },
  {
    id: "whispers-master",
    name: "Mestre dos Sussurros",
    requirements: [
      "attribute:charisma:1",
      "trained:deception",
      "trained:investigation",
    ],
    effect: {
      rollTwoUseBest: ["investigation-interrogate", "deception-intrigue"],
      socialTimeMinutes: 1,
      noCostInSocialEnvironment: true,
    },
    effectDescription:
      "Ao fazer teste de Investigação para interrogar ou de Enganação para intriga, você rola dois dados e usa o melhor resultado. Também pode fazer esses testes em ambientes sociais (taverna, festival, corte...) sem custo e em apenas um minuto.",
  },
  {
    id: "manipulate",
    name: "Manipular",
    requirements: ["power:music-fascinating-ballad"],
    effect: {
      manaCost: 1,
      fascinatedTargetBecomes: "charmed",
      duration: "scene",
      save: "will-negates",
    },
    effectDescription:
      "Gasta 1 PM para enfeitiçar até o fim da cena uma criatura fascinada; Vontade contra CD de Carisma anula.",
  },
  {
    id: "mass-manipulate",
    name: "Manipular em Massa",
    requirements: [
      "power:mass-fascination",
      "power:manipulate",
      "class-level:10",
    ],
    effect: {
      additionalManaCost: 2,
      targets: "chosen-creatures-in-short-range",
    },
    effectDescription:
      "Amplia Manipular para afetar todas as criaturas escolhidas em alcance curto, com +2 PM.",
  },
  {
    id: "parody",
    name: "Paródia",
    requirements: [],
    effect: {
      copyObservedSpell: true,
      manaCost: 1,
      testDc: "15 + spellManaCost",
      duration: "until-end-of-next-turn",
    },
    effectDescription:
      "Uma vez por rodada, ao ver magia lançada em alcance médio, pode pagar 1 PM e passar em Atuação contra CD 15 + custo em PM para lançá-la até o fim do próximo turno.",
  },
  {
    id: "music-fascinating-ballad",
    name: "Música: Balada Fascinante",
    requirements: ["trained:performance", "musical-instrument"],
    effect: {
      music: true,
      action: "standard",
      manaCost: 1,
      opposedTest: "performance-vs-will",
      sustainedBy: "standard-action",
      targetCondition: "fascinated",
    },
    effectDescription:
      "Música (ação padrão, 1 PM, alcance curto; exige Atuação treinada e instrumento). Teste de Atuação oposto ao de Vontade de uma criatura no alcance: se você passar, ela fica fascinada enquanto você se concentrar (uma ação padrão por rodada). Alvo hostil ou em combate recebe +5 na resistência e tem novo teste a cada concentração. Se a criatura passar, fica imune por um dia.",
  },
  {
    id: "prestidigitation",
    name: "Prestidigitação",
    requirements: ["class-level:6"],
    effect: {
      castFullActionSpellAsFree: true,
      testDc: "15 + spellManaCost",
      detectionCheckDc: 20,
    },
    effectDescription:
      "Pode tentar lançar magia de execução completa ou menor como ação livre com Atuação contra CD 15 + custo em PM; falha gasta os PM e não conjura.",
  },
  {
    id: "music-frightening-song",
    name: "Música: Canção Assustadora",
    requirements: ["trained:performance", "musical-instrument"],
    effect: {
      music: true,
      action: "standard",
      manaCost: 1,
      opposedTest: "single-performance-vs-each-will",
      targetCondition: "shaken",
    },
    effectDescription:
      "Música (ação padrão, 1 PM, alcance curto; exige Atuação treinada e instrumento). Um único teste de Atuação oposto ao de Vontade de cada criatura escolhida no alcance: quem falhar fica abalado até o fim da cena; quem passar fica imune por um dia.",
  },
  {
    id: "music-healing-melody",
    name: "Música: Melodia Curativa",
    requirements: ["trained:performance", "musical-instrument"],
    effect: {
      music: true,
      action: "standard",
      manaCost: 1,
      healing: "1d6",
      scalableByMana: "1d6-per-additional-mana",
    },
    effectDescription:
      "Música (ação padrão, 1 PM, alcance curto; exige Atuação treinada e instrumento). Criaturas à sua escolha no alcance recuperam 1d6 PV; cada PM extra gasto aumenta a cura em +1d6.",
  },
];
