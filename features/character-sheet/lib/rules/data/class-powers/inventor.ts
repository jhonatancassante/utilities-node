import type { ClassPowerEntry } from "./index.ts";

export const inventorPowers: ClassPowerEntry[] = [
  {
    id: "shake-before-use",
    name: "Agite Antes de Usar",
    requirements: ["trained:craft-alchemist"],
    effect: {
      extraDamageDicePerMana: 1,
      manaLimit: "intelligence",
      appliesTo: "alchemical-preparation",
    },
    effectDescription:
      "Ao usar um preparado alquímico que cause dano, você pode gastar PM à escolha (limitado pela sua Inteligência). Para cada PM gasto, o item causa um dado extra de dano do mesmo tipo.",
  },
  {
    id: "aim-adjustment",
    name: "Ajuste de Mira",
    requirements: ["power:ballistics"],
    effect: {
      actionType: "standard",
      manaLimit: "intelligence",
      damageBonusPerMana: 1,
      duration: "scene",
    },
    effectDescription:
      "Com uma ação padrão e PM à escolha (limitado pela sua Inteligência), você aprimora uma arma de ataque à distância: para cada PM gasto, recebe +1 nas rolagens de dano com ela até o fim da cena.",
  },
  {
    id: "battle-alchemist",
    name: "Alquimista de Batalha",
    requirements: ["power:alchemist-initiate"],
    effect: {
      damageBonusAttribute: "intelligence",
      appliesTo: "alchemical-preparation-or-potion",
    },
    effectDescription:
      "Ao usar um preparado alquímico ou poção que cause dano, você soma sua Inteligência na rolagem de dano.",
  },
  {
    id: "alchemist-initiate",
    name: "Alquimista Iniciado",
    requirements: [
      "attribute:intelligence:1",
      "attribute:wisdom:1",
      "trained:craft-alchemist",
    ],
    effect: {
      formulaBook: true,
      potionFormulaCircles: [1, 2],
      startingFormulas: 3,
    },
    effectDescription:
      "Você recebe um livro de fórmulas e pode fabricar poções com fórmulas conhecidas de 1º e 2º círculos. Começa com três fórmulas de 1º círculo e aprende uma a mais a cada nível além do 1º; a partir do 6º nível, pode aprender fórmulas de 2º círculo.",
  },
  {
    id: "armorer",
    name: "Armeiro",
    requirements: ["trained:fight", "trained:craft-armorer"],
    effect: {
      proficiencies: ["martial-melee"],
      attributeSubstitution: {
        from: "strength",
        to: "intelligence",
        applies: ["melee-attack", "melee-damage"],
      },
    },
    effectDescription:
      "Você recebe proficiência com armas marciais corpo a corpo. Ao empunhar arma corpo a corpo, pode usar Inteligência no lugar de Força nos testes de ataque e rolagens de dano.",
  },
  {
    id: "quick-activation",
    name: "Ativação Rápida",
    requirements: ["power:engineer", "class-level:7"],
    effect: { manaCost: 2, activationActionReduction: "standard-to-movement" },
    effectDescription:
      "Ao ativar uma engenhoca com ação padrão, você pode pagar 2 PM para ativá-la com uma ação de movimento.",
  },
  {
    id: "automaton",
    name: "Autômato",
    requirements: ["power:engineer"],
    effect: {
      partner: "beginner",
      types: [
        "helper",
        "assassin",
        "shooter",
        "fighter",
        "guardian",
        "mount",
        "watcher",
      ],
      veteranAtLevel: 7,
      masterAtLevel: 15,
    },
    effectDescription:
      "Você fabrica um autômato, construto que obedece a seus comandos. Ele é um parceiro iniciante de um tipo à sua escolha (ajudante, assassino, atirador, combatente, guardião, montaria ou vigilante), que passa a veterano no 7º nível e a mestre no 15º. Se for destruído, você fabrica outro com uma semana de trabalho e T$ 100.",
  },
  {
    id: "engineer",
    name: "Engenhoqueiro",
    requirements: ["attribute:intelligence:3", "trained:craft-engineer"],
    effect: { craftGadgets: true },
    effectDescription:
      "Você pode fabricar engenhocas, conforme as regras do inventor.",
  },
  {
    id: "pharmacist",
    name: "Farmacêutico",
    requirements: ["attribute:wisdom:1", "trained:craft-alchemist"],
    effect: { extraHealingDicePerMana: 1, manaLimit: "intelligence" },
    effectDescription:
      "Ao usar um item alquímico que cure PV, você pode gastar PM à escolha (limitado pela sua Inteligência). Para cada PM gasto, o item cura um dado extra do mesmo tipo.",
  },
  {
    id: "blacksmith",
    name: "Ferreiro",
    requirements: ["power:armorer", "class-level:5"],
    effect: {
      weaponDamageStepIncrease: 1,
      appliesTo: "self-made-melee-weapon",
    },
    effectDescription:
      "Uma arma corpo a corpo feita por você tem o dano aumentado em um passo.",
  },
  {
    id: "grenadier",
    name: "Granadeiro",
    requirements: ["power:battle-alchemist"],
    effect: { throwRange: "medium", saveDCAttribute: "intelligence" },
    effectDescription:
      "Você pode arremessar itens alquímicos e poções em alcance médio e usar Inteligência no lugar de Destreza para calcular a CD dos testes de resistência desses itens.",
  },
  {
    id: "homunculus",
    name: "Homúnculo",
    requirements: ["power:alchemist-initiate"],
    effect: {
      partner: "beginner-helper",
      telepathyRange: "long",
      guardianFormHpCost: "1d6",
    },
    effectDescription:
      "Você possui um homúnculo, criatura Minúscula de alquimia. Vocês se comunicam telepaticamente em alcance longo e ele obedece às suas ordens, limitado ao que uma criatura do tamanho dele pode fazer. É um parceiro ajudante iniciante. Você pode perder 1d6 PV para ele assumir forma protetora e virar também parceiro guardião iniciante até o fim da cena.",
  },
  {
    id: "ballistics",
    name: "Balística",
    requirements: ["trained:aim", "trained:craft-armorer"],
    effect: {
      proficiencies: ["martial-ranged", "firearms"],
      attributeSubstitution: {
        from: "dexterity",
        to: "intelligence",
        applies: ["ranged-attack"],
      },
    },
    effectDescription:
      "Você recebe proficiência com armas marciais de ataque à distância ou de fogo. Ao usar arma de ataque à distância, pode usar Inteligência no lugar de Destreza nos testes de ataque (e nas rolagens de dano, se tiver Estilo de Disparo).",
  },
  {
    id: "armor-plating",
    name: "Blindagem",
    requirements: ["power:heavy-armor-crafter", "class-level:8"],
    effect: {
      defenseBonusAttribute: "intelligence",
      requiresHeavyArmor: true,
      forbidsDexterity: true,
    },
    effectDescription:
      "Quando usa armadura pesada, você pode somar sua Inteligência na Defesa; se fizer isso, não pode somar Destreza, mesmo que outros efeitos permitam.",
  },
  {
    id: "potent-invention",
    name: "Invenção Potente",
    requirements: [],
    effect: {
      manaCost: 1,
      saveDCBonus: 2,
      appliesTo: "self-made-item-or-gadget",
    },
    effectDescription:
      "Ao usar um item ou engenhoca fabricado por você, pode pagar 1 PM para aumentar em +2 a CD para resistir a ele.",
  },
  {
    id: "prototype-automaton",
    name: "Autômato Prototipado",
    requirements: ["power:automaton"],
    effect: {
      actionType: "standard",
      manaCost: 2,
      die: "d6",
      successOn: "2-6",
      failureOn: 1,
    },
    effectDescription:
      "Com uma ação padrão e 2 PM, você ativa uma melhoria experimental no autômato e rola 1d6. Com 2 a 6, o nível de parceiro dele sobe um passo (até mestre) ou ele ganha a habilidade iniciante de outro de seus tipos, até o fim da cena. Com 1, o autômato enguiça como uma engenhoca.",
  },
  {
    id: "rifled-barrel",
    name: "Cano Raiado",
    requirements: ["power:ballistics", "class-level:5"],
    effect: { threatRangeBonus: 1, appliesTo: "self-made-ranged-weapon" },
    effectDescription:
      "Uma arma de disparo feita por você ganha +1 na margem de ameaça.",
  },
  {
    id: "unstable-catalyst",
    name: "Catalisador Instável",
    requirements: ["power:alchemist-initiate"],
    effect: {
      actionType: "full",
      manaCost: 3,
      costMultiplier: 0.5,
      duration: "scene",
      skipCraftTest: true,
    },
    effectDescription:
      "Com uma ação completa e 3 PM, você fabrica instantaneamente um preparado alquímico ou poção cuja fórmula conheça. O custo do item cai à metade e não há teste de Ofício (alquimista), mas ele dura só até o fim da cena.",
  },
  {
    id: "kicks-and-curses",
    name: "Chutes e Palavrões",
    requirements: ["power:engineer"],
    effect: { manaCost: 1, oncePerRound: true, rerollSkill: "craft-engineer" },
    effectDescription:
      "Uma vez por rodada, ao fazer o teste de Ofício (engenhoqueiro) para ativar uma engenhoca, você pode gastar 1 PM para rolá-lo novamente.",
  },
  {
    id: "master-cook",
    name: "Mestre Cuca",
    requirements: ["trained:craft-cook"],
    effect: { foodBonusIncrease: 1 },
    effectDescription:
      "Todas as comidas que você cozinha têm o bônus numérico aumentado em +1.",
  },
  {
    id: "boiling-mixture",
    name: "Mistura Fervilhante",
    requirements: ["power:alchemist-initiate", "class-level:5"],
    effect: { manaCost: 2, areaMultiplier: 2 },
    effectDescription:
      "Ao usar um item alquímico ou poção, você pode gastar 2 PM para dobrar a área de efeito dele.",
  },
  {
    id: "skill-mastery",
    name: "Maestria em Perícia",
    requirements: [],
    effect: { manaCost: 1, takeTenSkills: "intelligence" },
    effectDescription:
      "Escolha um número de perícias treinadas igual à sua Inteligência (exceto bônus temporários). Ao testá-las, você pode gastar 1 PM para escolher 10 em qualquer situação, exceto testes de ataque.",
  },
  {
    id: "efficient-maintenance",
    name: "Manutenção Eficiente",
    requirements: ["power:engineer", "class-level:5"],
    effect: { gadgetCapacityBonus: 3, gadgetSpaces: 0.5 },
    effectDescription:
      "Você pode manter +3 engenhocas, e cada engenhoca passa a ocupar meio espaço.",
  },
  {
    id: "master-alchemist",
    name: "Mestre Alquimista",
    requirements: [
      "attribute:intelligence:3",
      "attribute:wisdom:3",
      "power:alchemist-initiate",
      "class-level:10",
    ],
    effect: { potionFormulaCircles: "any" },
    effectDescription:
      "Você pode fabricar poções com fórmulas conhecidas de qualquer círculo. A cada quatro níveis (10º, 14º e 18º) pode aprender fórmulas de um círculo maior.",
  },
  {
    id: "formula-knowledge",
    name: "Conhecimento de Fórmulas",
    requirements: ["power:alchemist-initiate"],
    repeatable: true,
    effect: { learnFormulas: 3 },
    effectDescription:
      "Você aprende três fórmulas de quaisquer círculos que possa aprender. Pode escolher este poder quantas vezes quiser.",
  },
  {
    id: "heavy-armor-crafter",
    name: "Couraceiro",
    requirements: ["trained:craft-armorer"],
    effect: {
      proficiencies: ["heavy-armor", "shields"],
      attributeSubstitution: {
        from: "dexterity",
        to: "intelligence",
        applies: ["defense-with-armor"],
      },
    },
    effectDescription:
      "Você recebe proficiência com armaduras pesadas e escudos. Ao usar armadura, pode usar Inteligência no lugar de Destreza na Defesa (mas, com armadura pesada, continua sem poder somar atributo na Defesa).",
  },
  {
    id: "field-workshop",
    name: "Oficina de Campo",
    requirements: ["trained:craft-armorer"],
    effect: {
      duration: "1 hour",
      manaCost: 2,
      weaponAttackBonus: 1,
      armorDefenseBonus: 1,
      effectDuration: "1 day",
    },
    effectDescription:
      "Com uma hora de trabalho e 2 PM, você faz a manutenção do equipamento do grupo. Cada membro escolhe uma arma, armadura ou escudo: armas recebem +1 nos testes de ataque, e armaduras e escudos aumentam seu bônus na Defesa em +1. Os benefícios duram um dia.",
  },
  {
    id: "whetstone",
    name: "Pedra de Amolar",
    requirements: ["power:armorer"],
    effect: {
      actionType: "movement",
      manaLimit: "intelligence",
      damageBonusPerMana: 1,
      duration: "scene",
    },
    effectDescription:
      "Com uma ação de movimento e PM à escolha (limitado pela sua Inteligência), você aprimora uma arma corpo a corpo empunhada: para cada PM gasto, recebe +1 nas rolagens de dano com ela até o fim da cena.",
  },
  {
    id: "rapid-synthesis",
    name: "Síntese Rápida",
    requirements: ["power:alchemist-initiate"],
    effect: { doubleDoses: true },
    effectDescription:
      "Ao fabricar um item alquímico ou poção, você pode fabricar o dobro de doses no mesmo tempo, pagando a matéria-prima de cada uma.",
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
];
