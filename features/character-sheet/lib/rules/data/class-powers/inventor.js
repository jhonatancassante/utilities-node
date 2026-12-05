export const inventorPowers = [
  {
    id: "shake-before-use",
    name: "Agite Antes de Usar",
    requirements: [],
    effect: { alchemicalPreparedItemBonusDamage: true },
    effectDescription:
      "Aprimora o dano causado por preparados alquímicos usados em combate.",
  },
  {
    id: "aim-adjustment",
    name: "Ajuste de Mira",
    requirements: ["power:ballistics"],
    effect: {
      action: "movement",
      attackBonusWithRangedWeapon: 2,
      duration: "scene",
    },
    effectDescription:
      "Ajusta a mira para melhorar ataques à distância durante a cena.",
  },
  {
    id: "battle-alchemist",
    name: "Alquimista de Batalha",
    requirements: ["trained:craft-alchemist"],
    effect: { intelligenceToAlchemicalDamage: true },
    effectDescription: "Soma Inteligência ao dano de preparados alquímicos.",
  },
  {
    id: "alchemist-initiate",
    name: "Alquimista Iniciado",
    requirements: ["attribute:intelligence:1", "trained:craft-alchemist"],
    effect: { alchemyFormulaBook: true, craftPotions: true },
    effectDescription:
      "Recebe um livro de fórmulas e aprende a fabricar poções e itens alquímicos.",
  },
  {
    id: "armorer",
    name: "Armeiro",
    requirements: ["trained:fight", "trained:craft-armorer"],
    effect: {
      martialMeleeWeaponProficiency: true,
      weaponDamageStepWithCraftedWeapons: 1,
    },
    effectDescription:
      "Concede proficiência com armas marciais corpo a corpo e aprimora armas fabricadas por você.",
  },
  {
    id: "quick-activation",
    name: "Ativação Rápida",
    requirements: ["power:engineer", "class-level:7"],
    effect: { gadgetActivationAction: "movement" },
    effectDescription: "Reduz o tempo necessário para ativar engenhocas.",
  },
  {
    id: "automaton",
    name: "Autômato",
    requirements: ["power:engineer"],
    effect: {
      grantsConstructPartner: true,
      partnerAdvancesAtLevels: [7, 15],
    },
    effectDescription:
      "Fabrica um construto parceiro que evolui com seus níveis de inventor.",
  },
  {
    id: "engineer",
    name: "Engenhoqueiro",
    requirements: [],
    effect: { craftGadgets: true },
    effectDescription:
      "Permite fabricar engenhocas que simulam efeitos de magias.",
  },
  {
    id: "pharmacist",
    name: "Farmacêutico",
    requirements: ["attribute:wisdom:1", "trained:craft-alchemist"],
    effect: { alchemicalHealingExtraDie: true },
    effectDescription: "Aprimora a cura de itens alquímicos usados por você.",
  },
  {
    id: "blacksmith",
    name: "Ferreiro",
    requirements: ["power:armorer", "class-level:5"],
    effect: { meleeWeaponDamageStep: 1 },
    effectDescription:
      "Aumenta em um passo o dano de armas corpo a corpo que utiliza.",
  },
  {
    id: "grenadier",
    name: "Granadeiro",
    requirements: ["trained:craft-alchemist"],
    effect: {
      alchemicalItemRange: "medium",
      savingThrowDcAttribute: "intelligence",
    },
    effectDescription:
      "Arremessa itens alquímicos e poções em alcance médio e usa Inteligência para calcular a CD.",
  },
  {
    id: "homunculus",
    name: "Homúnculo",
    requirements: ["power:alchemist-initiate"],
    effect: { grantsHomunculusPartner: true },
    effectDescription:
      "Cria um homúnculo parceiro que o acompanha e obedece a seus comandos.",
  },
  {
    id: "ballistics",
    name: "Balística",
    requirements: ["trained:aim"],
    effect: { firearmProficiency: true, rangedAttackAndDamageBonus: 1 },
    effectDescription:
      "Concede proficiência com armas de disparo e bônus com ataques à distância.",
  },
  {
    id: "armor-plating",
    name: "Blindagem",
    requirements: ["power:automaton"],
    effect: { intelligenceToAutomatonDefense: true },
    effectDescription:
      "Permite usar Inteligência para melhorar a Defesa do autômato.",
  },
  {
    id: "potent-invention",
    name: "Invenção Potente",
    requirements: ["class-level:5"],
    effect: { gadgetOrAlchemySaveDcBonus: 2 },
    effectDescription:
      "Aumenta a CD para resistir a efeitos de engenhocas ou itens alquímicos.",
  },
  {
    id: "prototype-automaton",
    name: "Autômato Prototipado",
    requirements: ["power:automaton"],
    effect: {
      action: "standard",
      manaCost: 2,
      roll: "1d6",
      successRange: [2, 6],
      increasesPartnerLevelOrGrantsTypeAbility: true,
      failureOn: 1,
    },
    effectDescription:
      "Gasta uma ação padrão e 2 PM; com resultado 2–6 no d6, melhora o nível de parceiro ou concede habilidade de outro tipo até o fim da cena; com 1, enguiça.",
  },
  {
    id: "rifled-barrel",
    name: "Cano Raiado",
    requirements: ["power:ballistics", "class-level:5"],
    effect: { selfMadeRangedWeaponThreatRangeBonus: 1 },
    effectDescription:
      "Armas de disparo fabricadas por você recebem +1 na margem de ameaça.",
  },
  {
    id: "unstable-catalyst",
    name: "Catalisador Instável",
    requirements: ["power:alchemist-initiate"],
    effect: {
      action: "full",
      manaCost: 3,
      craftKnownFormulaInstantly: true,
      craftingCostMultiplier: 0.5,
      duration: "scene",
      noCraftCheck: true,
    },
    effectDescription:
      "Fabrica instantaneamente um preparado ou poção de fórmula conhecida por metade do custo; dura até o fim da cena.",
  },
  {
    id: "kicks-and-curses",
    name: "Chutes e Palavrões",
    requirements: ["power:engineer"],
    effect: {
      oncePerRound: true,
      manaCost: 1,
      rerollGadgetActivationCheck: true,
    },
    effectDescription:
      "Uma vez por rodada, gasta 1 PM para repetir um teste recém-realizado de Ofício (engenhoqueiro) para ativar uma engenhoca.",
  },
  {
    id: "master-cook",
    name: "Mestre Cuca",
    requirements: ["trained:craft-cook"],
    effect: { foodNumericalBonus: 1 },
    effectDescription:
      "Aumenta em +1 o bônus numérico de todas as comidas que cozinha.",
  },
  {
    id: "boiling-mixture",
    name: "Mistura Fervilhante",
    requirements: ["power:alchemist-initiate", "class-level:5"],
    effect: { manaCost: 2, doublesAlchemyOrPotionArea: true },
    effectDescription:
      "Gasta 2 PM ao usar item alquímico ou poção para dobrar sua área de efeito.",
  },
  {
    id: "skill-mastery",
    name: "Maestria em Perícia",
    requirements: [],
    effect: {
      selectedSkillCount: "intelligence",
      skillTestOption: "choose-10",
      manaCost: 1,
      excludesAttackTests: true,
    },
    effectDescription:
      "Escolha um número de perícias treinadas igual à sua Inteligência (sem contar bônus temporários). Quando faz um teste de uma delas, pode gastar 1 PM para escolher 10 em qualquer situação, exceto testes de ataque.",
  },
  {
    id: "efficient-maintenance",
    name: "Manutenção Eficiente",
    requirements: ["power:engineer", "class-level:5"],
    effect: { gadgetUsesIncrease: true },
    effectDescription:
      "Aumenta a quantidade de usos disponíveis de suas engenhocas.",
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
    effect: { craftPotionsWithKnownFormulasOfAnyCircle: true },
    effectDescription:
      "Permite fabricar poções com fórmulas que conheça de qualquer círculo.",
  },
  {
    id: "formula-knowledge",
    name: "Conhecimento de Fórmulas",
    requirements: ["power:alchemist-initiate"],
    repeatable: true,
    effect: { additionalAlchemyFormulas: 3 },
    effectDescription:
      "Aprende três fórmulas alquímicas adicionais; pode ser escolhido novamente.",
  },
  {
    id: "heavy-armor-crafter",
    name: "Couraceiro",
    requirements: ["trained:craft-armorer"],
    effect: {
      heavyArmorAndShieldProficiency: true,
      intelligenceMayReplaceDexterityInDefense: true,
    },
    effectDescription:
      "Concede proficiência com armaduras pesadas e escudos e permite usar Inteligência na Defesa com armadura.",
  },
  {
    id: "field-workshop",
    name: "Oficina de Campo",
    requirements: ["trained:craft"],
    effect: { fieldCrafting: true, temporaryItemBenefits: true },
    effectDescription:
      "Permite improvisar reparos e fabricar itens simples durante uma aventura.",
  },
  {
    id: "whetstone",
    name: "Pedra de Amolar",
    requirements: ["power:armorer"],
    effect: { weaponDamageBonus: 1, action: "movement", duration: "scene" },
    effectDescription:
      "Prepara uma arma para melhorar seu dano durante a cena.",
  },
  {
    id: "rapid-synthesis",
    name: "Síntese Rápida",
    requirements: ["power:alchemist-initiate"],
    effect: { alchemicalCraftingTimeReduction: true },
    effectDescription:
      "Reduz o tempo necessário para fabricar preparados alquímicos.",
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
