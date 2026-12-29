import type {
  AttributeModifiers,
  Attributes,
  CreatureSize,
} from "@/features/character-sheet/lib/rules/data/attributes.ts";

// Treinador (Heróis de Arton, pp. 16–21): o melhor amigo e os mascotes.

export const TRAINER_CLASS_ID = "trainer";

// Truques concedidos pelo nível de treinador: 2 no 1º nível e mais um nos
// níveis 4, 7, 10, 13, 16 e 19 (Tabela 1-1).
export const TRAINER_TRICK_LEVELS: readonly number[] = Object.freeze([
  4, 7, 10, 13, 16, 19,
]);

type TrainerCompanionSize = { id: CreatureSize; name: string };

export type TrainerCompanionType = {
  id: string;
  name: string;
  attributes: AttributeModifiers;
  trainedSkills?: string[];
  threatMarginBonus?: number;
  secondNaturalWeapon?: boolean;
  description: string;
};

export type TrainerCompanionTrick = {
  id: string;
  name: string;
  requires: {
    types?: string[];
    minLevel?: number;
    size?: CreatureSize;
    tricks?: string[];
    naturalWeapons?: number;
  };
  option?: "movementMode" | "spell" | "maneuver" | "energy" | "attributes";
  repeatable?: boolean;
  creationOnly?: boolean;
  oncePerTier?: boolean;
  description: string;
};

type TrainerOption = { id: string; name: string; description: string };

export const trainerCompanionSizes: Readonly<
  Record<string, TrainerCompanionSize>
> = Object.freeze({
  small: { id: "small", name: "Pequeno" },
  medium: { id: "medium", name: "Médio" },
  large: { id: "large", name: "Grande" },
});

export const trainerNaturalWeaponTypes: Readonly<Record<string, string>> =
  Object.freeze({
    slashing: "Corte",
    impact: "Impacto",
    piercing: "Perfuração",
  });

export const trainerCompanionSkillIds: readonly string[] = Object.freeze([
  "acrobatics",
  "athletics",
  "fortitude",
  "stealth",
  "fight",
  "perception",
  "aim",
  "reflexes",
  "survival",
  "will",
]);

export const trainerSpiritEnergies: Readonly<Record<string, string>> =
  Object.freeze({
    positive: "Positiva (+2 em perícias de Sabedoria)",
    negative: "Negativa (+2 em perícias de Carisma)",
  });

export const trainerCompanionBaseAttributes: Readonly<Attributes> =
  Object.freeze({
    strength: 1,
    dexterity: 1,
    constitution: 1,
    intelligence: -4,
    wisdom: 1,
    charisma: 0,
  });

export const trainerCompanionTypes: Readonly<
  Record<string, TrainerCompanionType>
> = Object.freeze({
  animal: {
    id: "animal",
    name: "Animal",
    attributes: { strength: 1, dexterity: 1, wisdom: 1 },
    trainedSkills: ["perception", "survival"],
    threatMarginBonus: 1,
    description:
      "+1 em Força, Destreza e Sabedoria, faro, visão na penumbra, treinamento em Percepção e Sobrevivência e +1 na margem de ameaça com suas armas naturais.",
  },
  construct: {
    id: "construct",
    name: "Construto",
    attributes: { constitution: 2 },
    description:
      "+2 em Constituição, visão no escuro e imunidade a efeitos de cansaço, metabólicos e de veneno. Não respira, alimenta-se ou dorme; não é afetado por condições de descanso, não se beneficia de cura mundana e itens de alimentação e a perícia Cura não funciona com ele, mas Ofício (artesão) pode ser usada com os mesmos efeitos.",
  },
  spirit: {
    id: "spirit",
    name: "Espírito",
    attributes: { wisdom: 1, charisma: 1 },
    description:
      "+1 em Sabedoria e Carisma. Pode assumir uma forma incorpórea Minúscula de energia positiva ou negativa (escolhida ao ser criado) com deslocamento de voo 9m, que não pode atacar ou usar habilidades. Nessa forma, fornece +2 em perícias baseadas em Sabedoria (energia positiva) ou em Carisma (energia negativa). Mudar de forma gasta uma ação de movimento.",
  },
  monster: {
    id: "monster",
    name: "Monstro",
    attributes: { strength: 1, dexterity: 1 },
    secondNaturalWeapon: true,
    description:
      "+1 em Força e Destreza, visão no escuro e uma segunda arma natural (quando o melhor amigo faz a ação agredir com outra arma, você pode gastar 1 PM para que ele faça um ataque corpo a corpo extra com essa arma).",
  },
  undead: {
    id: "undead",
    name: "Morto-Vivo",
    attributes: { constitution: 2 },
    description:
      "+2 em Constituição, visão no escuro e imunidade a efeitos de cansaço, metabólicos, de trevas e de veneno; não respira, alimenta-se ou dorme; não é afetado por condições de descanso, sofre dano por efeitos mágicos de cura de luz e recupera PV com dano de trevas.",
  },
});

export const trainerBreathEnergies: Readonly<Record<string, string>> =
  Object.freeze({
    acid: "Ácido",
    fire: "Fogo",
    cold: "Frio",
    electricity: "Eletricidade",
  });

export const trainerManeuvers: Readonly<Record<string, string>> = Object.freeze(
  {
    grapple: "Agarrar",
    trip: "Derrubar",
    disarm: "Desarmar",
    push: "Empurrar",
    sunder: "Quebrar",
  },
);

export const trainerMovementModes: Readonly<Record<string, string>> =
  Object.freeze({
    climb: "Escalada",
    swim: "Natação",
  });

export const trainerAttributeIds: readonly string[] = Object.freeze([
  "strength",
  "dexterity",
  "constitution",
  "wisdom",
  "charisma",
]);

// `requires`: types (qualquer um), minLevel (nível de treinador), size,
// tricks (todos), anyTricks (algum), naturalWeapons (mínimo de armas naturais).
// `option`: tipo de escolha adicional; `repeatable`: pode ser tomado de novo
// com outra opção; `creationOnly`: só na criação do melhor amigo.
export const trainerCompanionTricks: Readonly<
  Record<string, TrainerCompanionTrick>
> = Object.freeze({
  winged: {
    id: "winged",
    name: "Alado",
    requires: { tricks: ["wings"], minLevel: 5 },
    description: "Seu melhor amigo ganha deslocamento de voo 15m.",
  },
  huge: {
    id: "huge",
    name: "Amigão",
    requires: { size: "large", minLevel: 7 },
    description:
      "Seu melhor amigo recebe +1 em Força e o tamanho dele muda para Enorme. Isso aumenta o dano de suas armas naturais em um passo e afeta seu modificador de Furtividade e manobras.",
  },
  fierce: {
    id: "fierce",
    name: "Amigo Feroz",
    requires: {},
    description:
      "Seu melhor amigo recebe +2 em testes de ataque e na margem de ameaça com suas armas naturais, e o dano delas aumenta em um passo.",
  },
  protector: {
    id: "protector",
    name: "Amigo Protetor",
    requires: {},
    description:
      "Quando você sofre dano, caso seu melhor amigo esteja em alcance curto, você pode gastar 2 PM para que ele salte em sua defesa. Se fizer isso, você sofre apenas metade do dano e o melhor amigo sofre o restante.",
  },
  veteran: {
    id: "veteran",
    name: "Amigo Veterano",
    requires: { minLevel: 5 },
    description: "Seu amigo vira um parceiro veterano de seu tipo.",
  },
  master: {
    id: "master",
    name: "Amigo Mestre",
    requires: { tricks: ["veteran"], minLevel: 11 },
    description: "Seu amigo veterano vira um parceiro mestre de seu tipo.",
  },
  humanoid: {
    id: "humanoid",
    name: "Anatomia Humanoide",
    requires: { types: ["construct", "undead"] },
    creationOnly: true,
    description:
      "Seu melhor amigo tem uma forma humanoide e Int –2 (em vez de –4). Ele não recebe uma arma natural inicial, mas tem proficiência com armas simples e armaduras leves, pode empunhar dois itens e vestir um item adicional, e tem um limite de carga de 10 espaços. Só pode ser escolhido na criação do melhor amigo.",
  },
  "special-movement": {
    id: "special-movement",
    name: "Deslocamento Especial",
    requires: {},
    option: "movementMode",
    repeatable: true,
    description:
      "Seu melhor amigo recebe deslocamento de escalada ou de natação igual a seu deslocamento base. Você pode escolher este truque uma segunda vez para que ele tenha ambos os deslocamentos.",
  },
  "innate-magic": {
    id: "innate-magic",
    name: "Magia Inata",
    requires: { types: ["spirit"] },
    option: "spell",
    repeatable: true,
    description:
      "Escolha uma magia de 1º círculo, arcana ou divina. Seu melhor amigo aprende e pode lançar essa magia (atributo-chave Carisma do treinador). Você pode escolher este truque outras vezes para magias diferentes.",
  },
  "rehearsed-maneuver": {
    id: "rehearsed-maneuver",
    name: "Manobra Ensaiada",
    requires: {},
    option: "maneuver",
    description:
      "Escolha uma manobra de combate. Seu melhor amigo recebe +2 em testes de ataque para executar essa manobra e, uma vez por rodada, quando ele acerta um ataque com uma arma natural, você pode gastar 1 PM para que ele faça essa manobra contra o alvo do ataque como uma ação livre.",
  },
  "dark-reanimation": {
    id: "dark-reanimation",
    name: "Reanimação Sombria",
    requires: { types: ["undead"] },
    description:
      "Uma vez por cena, se seu melhor amigo estiver com 0 PV ou menos, você pode gastar 3 PM por patamar para reanimá-lo. Se fizer isso, ele é reerguido com pontos de vida iguais à metade do seu máximo.",
  },
  "damage-reduction": {
    id: "damage-reduction",
    name: "Redução de Dano",
    requires: { minLevel: 5 },
    description: "Seu melhor amigo recebe redução de dano 5.",
  },
  breath: {
    id: "breath",
    name: "Sopro",
    requires: { types: ["construct", "spirit", "monster"] },
    option: "energy",
    description:
      "Seu melhor amigo recebe um sopro de um tipo a sua escolha entre ácido, fogo, frio ou eletricidade. Você pode gastar uma ação padrão e uma quantidade de PM limitada pelo seu Carisma para que seu melhor amigo sopre um cone de 6m de energia do tipo escolhido. Para cada PM gasto, criaturas na área sofrem 2d8 pontos de dano do tipo escolhido (Reflexos CD Car do treinador reduz à metade).",
  },
  "extra-weapon": {
    id: "extra-weapon",
    name: "Arma Natural Adicional",
    requires: { types: ["animal", "monster"] },
    description:
      "Seu melhor amigo recebe uma arma natural adicional. Quando ele faz a ação agredir com outra arma, você pode gastar 1 PM para que ele faça um ataque corpo a corpo extra com essa arma.",
  },
  "pack-tactics": {
    id: "pack-tactics",
    name: "Táticas de Matilha",
    requires: {},
    description:
      "Se seu melhor amigo estiver flanqueando um inimigo, além do bônus normal por flanquear, recebe +2 nos testes de ataque (total +4) e nas rolagens de dano contra ele. Se você estiver flanqueando com ele, recebe os mesmos bônus.",
  },
  wings: {
    id: "wings",
    name: "Asas",
    requires: {},
    description:
      "Seu melhor amigo possui asas que podem ser usadas para pairar a 1,5m do chão com deslocamento 12m. Isso permite que ele ignore terreno difícil e o torna imune a dano por queda (a menos que esteja inconsciente). Você pode gastar 1 PM por rodada para que ele voe com deslocamento 12m.",
  },
  "companion-training": {
    id: "companion-training",
    name: "Treinamento de Companhia",
    requires: { types: ["animal"] },
    description:
      "Seu melhor amigo recebe uma ação de movimento adicional nos turnos dele (apenas para se deslocar).",
  },
  pounce: {
    id: "pounce",
    name: "Bote",
    requires: { naturalWeapons: 2 },
    description:
      "Quando faz uma investida, seu melhor amigo pode atacar com todas as suas armas naturais. Todos os ataques recebem o bônus de +2 da investida, mas devem ser feitos contra o mesmo alvo.",
  },
  "defensive-training": {
    id: "defensive-training",
    name: "Treinamento Defensivo",
    requires: {},
    description:
      "Seu melhor amigo passa a receber um bônus na Defesa igual ao seu nível (em vez de metade do nível).",
  },
  "martial-training": {
    id: "martial-training",
    name: "Treinamento Marcial",
    requires: {},
    description:
      "Seu melhor amigo recebe +2 em testes de ataque e rolagens de dano. Para cada patamar acima de iniciante, esse bônus aumenta em +1. Se ele possuir o truque Anatomia Humanoide, também recebe proficiência com armas marciais, armaduras pesadas e escudos.",
  },
  conditioning: {
    id: "conditioning",
    name: "Condicionamento Especial",
    requires: {},
    option: "attributes",
    repeatable: true,
    oncePerTier: true,
    description:
      "O melhor amigo recebe +2 em um atributo e +1 em outro atributo, exceto Inteligência. Você pode escolher este truque uma vez por patamar.",
  },
  swift: {
    id: "swift",
    name: "Veloz",
    requires: {},
    description:
      "Seu melhor amigo recebe +2 na Defesa e +3m em seus deslocamentos e se torna treinado em Atletismo (se já for, recebe +2 nessa perícia).",
  },
});

export const trainerMascots: Readonly<Record<string, TrainerOption>> =
  Object.freeze({
    eagle: {
      id: "eagle",
      name: "Águia Real",
      description:
        "Uma vez por rodada, fornece +1d6 em uma rolagem de dano com arma.",
    },
    sloth: {
      id: "sloth",
      name: "Bicho Preguiça",
      description:
        "Agarrado às costas (suas ou de seu melhor amigo), este animal ocupa o espaço de um item vestido, mas fornece um ataque natural de garra (dano 1d6, crítico x2, corte). Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, você pode gastar 1 PM para fazer um ataque corpo a corpo extra com essa garra.",
    },
    "spirit-mouse": {
      id: "spirit-mouse",
      name: "Camundongo Espiritual",
      description: "Aumenta a CD para resistir a habilidades mágicas em +1.",
    },
    "fairy-butterfly": {
      id: "fairy-butterfly",
      name: "Fada-Borboleta",
      description: "Diminui o custo de habilidades mágicas em –1.",
    },
    gecko: {
      id: "gecko",
      name: "Gekko Malhado",
      description: "Fornece +2 na Defesa e em Reflexos.",
    },
    tamarin: {
      id: "tamarin",
      name: "Mico-Leão Dourado",
      description: "Permite usar Ladinagem para punga em alcance curto.",
    },
    minicow: {
      id: "minicow",
      name: "Minivaca",
      description:
        "Fornece +1 em testes de ataque. Esse bônus dobra em investidas.",
    },
    bones: {
      id: "bones",
      name: "Ossinhos",
      description:
        "O esqueleto de um animal reanimado. Fornece redução de corte, frio e perfuração 2.",
    },
  });

export const trainerTrainingOptions: Readonly<Record<string, TrainerOption>> =
  Object.freeze({
    numbers: {
      id: "numbers",
      name: "Conquistar pelos Números",
      description:
        "Você recebe um segundo melhor amigo. Uma vez por rodada, quando faz uma ação padrão com um de seus melhores amigos, você pode gastar 3 PM para fazer uma ação padrão com o outro.",
    },
    intensive: {
      id: "intensive",
      name: "Treino Intensivo",
      description:
        "Seu melhor amigo recebe +4 PV por nível, redução de dano 5 e um truque. No 11º nível, a RD aumenta para 10 e ele recebe outro truque. No 17º nível, a RD aumenta para 15.",
    },
  });
