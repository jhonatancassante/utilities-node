import type { ClassPowerEntry } from "./index.ts";

export const knightPowers: ClassPowerEntry[] = [
  {
    id: "honor-armor",
    name: "Armadura da Honra",
    requirements: [],
    effect: {
      temporaryHitPoints: "class-level + charisma",
      duration: "scene",
    },
    effectDescription:
      "No início de cada cena, recebe PV temporários iguais ao nível de cavaleiro + Carisma.",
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
    id: "feudal-authority",
    name: "Autoridade Feudal",
    requirements: ["class-level:6"],
    effect: {
      duration: "1 hour",
      manaCost: 2,
      partner: "beginner",
      untilEndOfAdventure: true,
    },
    effectDescription:
      "Com uma hora de trabalho e 2 PM, você conclama o povo a ajudá-lo (qualquer pessoa sem título de nobreza ou posição numa igreja reconhecida). Em termos de jogo, são um parceiro iniciante de um tipo à sua escolha (aprovado pelo mestre) que o acompanha até o fim da aventura. Só funciona onde sua posição tenha influência, a critério do mestre.",
  },
  {
    id: "despise-cowards",
    name: "Desprezar os Covardes",
    requirements: [],
    effect: {
      damageReduction: 5,
      whenConditions: ["prone", "flat-footed", "flanked"],
    },
    effectDescription:
      "Você recebe redução de dano 5 se estiver caído, desprevenido ou flanqueado.",
  },
  {
    id: "squire",
    name: "Escudeiro",
    requirements: [],
    effect: {
      weaponDamageBonus: 1,
      armorDefenseBonus: 1,
      manaCost: 1,
      movementActionHelp: true,
      countsAsPartner: false,
    },
    effectDescription:
      "Você tem um escudeiro, parceiro especial que cuida do seu equipamento: suas armas dão +1 nas rolagens de dano e sua armadura dá +1 na Defesa. Pagando 1 PM, recebe a ajuda dele em combate, ganhando uma ação de movimento para se levantar, sacar um item ou trazer a montaria. Ele não conta no limite de parceiros; se morrer, você treina outro com um mês de trabalho.",
  },
  {
    id: "armor-specialization",
    name: "Especialização em Armadura",
    requirements: ["class-level:12"],
    effect: {
      damageReduction: 5,
      requiresHeavyArmor: true,
      stacksWith: "bastion",
    },
    effectDescription:
      "Se estiver usando armadura pesada, você recebe redução de dano 5 (cumulativa com a RD de Bastião).",
  },
  {
    id: "banner",
    name: "Estandarte",
    requirements: ["power:noble-title", "class-level:14"],
    effect: {
      temporaryManaAttribute: "charisma",
      minimum: 1,
      timing: "start-of-scene",
    },
    effectDescription:
      "No início de cada cena, você e os aliados que vejam seu estandarte recebem PM temporários iguais ao seu Carisma (mínimo 1), que somem ao fim da cena.",
  },
  {
    id: "etiquette",
    name: "Etiqueta",
    requirements: [],
    effect: {
      skillBonus: { diplomacy: 2, nobility: 2 },
      manaCost: 1,
      reroll: true,
    },
    effectDescription:
      "Você recebe +2 em Diplomacia e Nobreza e, ao fazer teste dessas perícias, pode gastar 1 PM para rolá-lo novamente.",
  },
  {
    id: "destructive-charge",
    name: "Investida Destruidora",
    requirements: [],
    effect: { manaCost: 2, extraDamage: "2d8", appliesTo: "charge" },
    effectDescription:
      "Ao fazer a ação investida, você pode gastar 2 PM (antes de rolar o ataque) para causar +2d8 de dano.",
  },
  {
    id: "brave-mount",
    name: "Montaria Corajosa",
    requirements: ["class-feature:knight:knightPath:mount"],
    effect: { meleeDamageBonus: "1d6", requiresMount: true },
    effectDescription:
      "Sua montaria concede +1d6 nas rolagens de dano corpo a corpo, cumulativo com qualquer bônus que ela já dê como parceira.",
  },
  {
    id: "page",
    name: "Pajem",
    requirements: [],
    effect: { diplomacyBonus: 2, restConditionStep: 1, countsAsPartner: false },
    effectDescription:
      "Você recebe um pajem, parceiro que cuida de pequenos afazeres (entregar mensagens, comprar itens). Você recebe +2 em Diplomacia, e sua condição de descanso fica uma categoria acima do padrão. Ele não conta no limite de parceiros; se morrer, você treina outro com uma semana de trabalho.",
  },
  {
    id: "stance-immovable-ram",
    name: "Postura de Combate: Aríete Implacável",
    requirements: [],
    effect: {
      stance: true,
      chargeAttackBonus: 2,
      extraBonusPerExtra2Mana: 1,
      extraDamageVsConstructOrObject: "2d8",
      mustMoveEachTurn: true,
    },
    effectDescription:
      "Postura (ação de movimento, 2 PM). Seu bônus de ataque em investidas aumenta em +2, e em +1 para cada 2 PM adicionais gastos ao assumi-la. Investidas contra construtos ou objetos causam +2d8 de dano. Você precisa se deslocar todo turno para manter a postura.",
  },
  {
    id: "stance-iron-punishment",
    name: "Postura de Combate: Castigo de Ferro",
    requirements: [],
    effect: {
      stance: true,
      manaCost: 1,
      counterAttackOnAdjacentAllyMeleeHit: true,
    },
    effectDescription:
      "Postura. Sempre que um aliado adjacente sofrer ataque corpo a corpo, você pode gastar 1 PM para atacar a criatura que o atacou.",
  },
  {
    id: "stance-battle-focus",
    name: "Postura de Combate: Foco de Batalha",
    requirements: [],
    effect: {
      stance: true,
      temporaryManaPerEnemyAttack: 1,
      temporaryManaPerSceneLimit: "level",
    },
    effectDescription:
      "Postura. Sempre que um inimigo o atacar, você recebe 1 PM temporário (cumulativo), até um máximo por cena igual ao seu nível; eles somem ao fim da cena.",
  },
  {
    id: "stance-impassable-wall",
    name: "Postura de Combate: Muralha Intransponível",
    requirements: [],
    effect: {
      stance: true,
      requiresShield: true,
      defenseBonus: 1,
      reflexesBonus: 1,
      extraBonusPerExtra2Mana: 1,
      noDamageOnReflexesSuccess: true,
      speed: "3 m",
    },
    effectDescription:
      "Postura que exige empunhar um escudo. Você recebe +1 na Defesa e em Reflexos (e +1 a mais para cada 2 PM adicionais gastos ao assumi-la). Se um efeito permitir Reflexos para reduzir o dano à metade, você não sofre dano ao passar. Seu deslocamento fica reduzido a 3 m.",
  },
  {
    id: "stance-petulant-provocation",
    name: "Postura de Combate: Provocação Petulante",
    requirements: [],
    effect: {
      stance: true,
      resistance: "Vontade (CD Car)",
      range: "short",
      forcesHostileActionsToTargetYou: true,
      mental: true,
    },
    effectDescription:
      "Postura. Inimigos que iniciem o turno em alcance curto fazem teste de Vontade (CD Car); se falharem, toda ação hostil deles deve ter você como alvo (as outras ações não são restritas). Efeito mental.",
  },
  {
    id: "stance-unshakable-tower",
    name: "Postura de Combate: Torre Inabalável",
    requirements: [],
    effect: {
      stance: true,
      immuneToForcedMovement: true,
      defenseBonusAttribute: "constitution",
      cannotMove: true,
      substituteSaves: "fortitude",
    },
    effectDescription:
      "Postura defensiva: você fica imune a qualquer tentativa de tirá-lo do lugar, mundana ou mágica, e não pode se deslocar. Soma sua Constituição na Defesa e pode substituir testes de Reflexos e Vontade por testes de Fortitude.",
  },
  {
    id: "solidity",
    name: "Solidez",
    requirements: [],
    effect: { shieldDefenseBonusAlsoAppliesToSavingThrows: true },
    effectDescription:
      "Se estiver usando escudo, você soma o bônus de Defesa dele aos testes de resistência.",
  },
  {
    id: "noble-title",
    name: "Título",
    requirements: ["power:feudal-authority", "class-level:10"],
    effect: { incomePerLevel: "20 TO", alternative: "veteran partner" },
    effectDescription:
      "Você adquire um título de nobreza; os benefícios exatos são definidos com o mestre. Como regra geral, no início de cada aventura recebe 20 TO por nível de cavaleiro (impostos) ou a ajuda de um parceiro veterano (um membro da sua corte).",
  },
  {
    id: "armed-tower",
    name: "Torre Armada",
    requirements: [],
    effect: {
      manaCost: 1,
      damageBonus: 5,
      trigger: "enemy-misses-you",
      duration: "until end of your next turn",
    },
    effectDescription:
      "Quando um inimigo erra um ataque contra você, você pode gastar 1 PM para receber +5 nas rolagens de dano contra ele até o fim do seu próximo turno.",
  },
];
