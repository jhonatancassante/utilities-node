import type {
  AttributeId,
  AttributeModifiers,
} from "@/features/character-sheet/lib/rules/data/attributes.ts";
import type { SkillBonuses } from "@/features/character-sheet/lib/rules/data/skills.ts";

// Idades variadas (Heróis de Arton, pp. 288–291). Regra opcional que
// substitui os modificadores de idade do Livro Base. A faixa etária padrão é
// "jovem", a única que não altera a ficha.
//
// `minAge` usa as idades humanas como referência (Tabela 4-2). `effects`
// guarda só o que o motor calcula; o restante fica em `description`.

export type AgeBracket = {
  id: string;
  name: string;
  minAge: number;
  attributeModifiers: AttributeModifiers;
  extraLevels: number;
  complications: number;
  noOrigin?: boolean;
  smallerSize?: boolean;
  originBenefits?: number;
  seenThings?: boolean;
  blockPhysicalIncrease?: boolean;
  features: { id: string; name: string; description: string }[];
  effects: {
    defenseBonus?: number;
    savingThrows?: number;
    additionalMana?: number;
  };
};

type AgeComplicationEffects = {
  hitPointsPerLevel?: number;
  manaPerLevel?: number;
  movement?: number;
  skillBonuses?: SkillBonuses;
  attributeSkillPenalty?: {
    attribute: AttributeId;
    except?: string[];
    amount: number;
  };
};

export type AgeComplication = {
  id: string;
  name: string;
  description: string;
  effects: AgeComplicationEffects;
  sourcePage: number;
};

export const AGE_BRACKETS: readonly AgeBracket[] = Object.freeze([
  {
    id: "child",
    name: "Criança",
    minAge: 9,
    attributeModifiers: { strength: -2, constitution: -1, wisdom: -1 },
    extraLevels: 0,
    complications: 0,
    noOrigin: true,
    smallerSize: true,
    features: [
      {
        id: "smaller-size",
        name: "Tamanho Menor",
        description:
          "Você é uma categoria de tamanho menor que o padrão de sua raça (se a raça já é Minúscula, a mudança é apenas estética).",
      },
      {
        id: "no-origin",
        name: "Sem Origem",
        description: "Você não recebe benefícios de origem.",
      },
      {
        id: "protected-by-the-gods",
        name: "Protegido dos Deuses",
        description:
          "Você recebe +2 na Defesa e +5 em todos os testes de resistência.",
      },
    ],
    effects: { defenseBonus: 2, savingThrows: 5 },
  },
  {
    id: "adolescent",
    name: "Adolescente",
    minAge: 13,
    attributeModifiers: { wisdom: -1 },
    extraLevels: 0,
    complications: 0,
    originBenefits: 1,
    features: [
      {
        id: "youthful-impetus",
        name: "Ímpeto Juvenil",
        description: "Você recebe +3 pontos de mana.",
      },
      {
        id: "origin-under-construction",
        name: "Origem em Construção",
        description:
          "Você recebe apenas um benefício de origem, em vez de dois (se sua origem possuir um único benefício, comece com uma perícia treinada a menos por sua classe).",
      },
    ],
    effects: { additionalMana: 3 },
  },
  {
    id: "young",
    name: "Jovem",
    minAge: 18,
    attributeModifiers: {},
    extraLevels: 0,
    complications: 0,
    features: [],
    effects: {},
  },
  {
    id: "adult",
    name: "Adulto",
    minAge: 25,
    attributeModifiers: {},
    extraLevels: 0,
    complications: 0,
    // Já Vi Coisas: um poder geral extra, com uma complicação de idade.
    seenThings: true,
    features: [],
    effects: {},
  },
  {
    id: "mature",
    name: "Maduro",
    minAge: 40,
    attributeModifiers: {},
    extraLevels: 1,
    complications: 2,
    features: [
      {
        id: "seasoned-veteran",
        name: "Veterano Calejado",
        description:
          "Você começa o jogo com um nível adicional em relação aos personagens mais novos do grupo e recebe duas complicações de idade.",
      },
    ],
    effects: {},
  },
  {
    id: "old",
    name: "Velho",
    minAge: 60,
    attributeModifiers: { strength: -1, dexterity: -1, constitution: -1 },
    extraLevels: 2,
    complications: 3,
    blockPhysicalIncrease: true,
    features: [
      {
        id: "my-aching-back",
        name: "Ai Minhas Costas",
        description:
          "Você começa o jogo com dois níveis adicionais, perde 1 ponto em Força, Destreza e Constituição e recebe três complicações de idade. Não pode escolher o poder Aumento de Atributo para atributos físicos.",
      },
    ],
    effects: {},
  },
  {
    id: "ancient",
    name: "Ancião",
    minAge: 80,
    attributeModifiers: { strength: -2, dexterity: -2, constitution: -2 },
    extraLevels: 3,
    complications: 4,
    blockPhysicalIncrease: true,
    features: [
      {
        id: "winter-of-life",
        name: "O Inverno da Vida",
        description:
          "Você começa o jogo com três níveis adicionais, perde 2 pontos em Força, Destreza e Constituição e recebe quatro complicações de idade. Não pode escolher o poder Aumento de Atributo para atributos físicos.",
      },
    ],
    effects: {},
  },
]);

export const AGE_PHYSICAL_ATTRIBUTES: readonly AttributeId[] = Object.freeze([
  "strength",
  "dexterity",
  "constitution",
]);

// Multiplicador dos intervalos de idade a partir de adulto (p. 289). Goblins e
// trogs multiplicam todos os intervalos por 0,7.
export const AGE_RACE_SCALES: Readonly<
  Record<string, { factor: number; fromAdult: boolean }>
> = Object.freeze({
  dwarf: { factor: 2, fromAdult: true },
  "half-elf": { factor: 2, fromAdult: true },
  qareen: { factor: 2, fromAdult: true },
  dahllan: { factor: 5, fromAdult: true },
  duende: { factor: 5, fromAdult: true },
  eiradaan: { factor: 5, fromAdult: true },
  elf: { factor: 5, fromAdult: true },
  golem: { factor: 5, fromAdult: true },
  osteon: { factor: 5, fromAdult: true },
  satyr: { factor: 5, fromAdult: true },
  sylph: { factor: 5, fromAdult: true },
  goblin: { factor: 0.7, fromAdult: false },
  trog: { factor: 0.7, fromAdult: false },
});

// Complicações de idade (p. 291). `effects` traz o que o motor calcula:
// hitPointsPerLevel, manaPerLevel, movement, skillBonuses e
// attributeSkillPenalty (perícias baseadas num atributo, com exceções).
export const AGE_COMPLICATIONS: readonly AgeComplication[] = Object.freeze(
  (
    [
      [
        "worn-out",
        "Abatido",
        "Seu vigor se foi. Você recebe –2 PV por nível.",
        { hitPointsPerLevel: -2 },
      ],
      [
        "cataracts",
        "Catarata",
        "Seus olhos já não são os mesmos. Você sofre –5 em Percepção e Pontaria.",
        { skillBonuses: { perception: -5, aim: -5 } },
      ],
      [
        "trembling-fingers",
        "Dedos Trêmulos",
        "Você sofre –2 em Luta e Pontaria. Além disso, quando usa um item que esteja empunhando, role 1d4. Em um resultado 1, você derruba esse item.",
        { skillBonuses: { fight: -2, aim: -2 } },
      ],
      [
        "frailty",
        "Definhamento",
        "A idade roubou seu peso, deixando-o um fiapo do que era antes. Você sofre –5 em Fortitude e em testes de manobras de combate.",
        { skillBonuses: { fortitude: -5 } },
      ],
      [
        "inattentive",
        "Desatento",
        "Na primeira rodada de qualquer cena de ação, role um dado. Em um resultado ímpar, você fica surpreendido (mesmo que um efeito possa evitar isso).",
        {},
      ],
      [
        "slow-down-young-one",
        "“Devagar, Jovem!”",
        "Seu deslocamento diminui em –3m e você não pode correr ou fazer investidas.",
        { movement: -3 },
      ],
      [
        "gout",
        "Gota",
        "Sempre que faz um teste de Destreza ou de perícias baseadas nesse atributo você perde 1d6 pontos de vida. Você só pode recuperar esses PV com descanso.",
        {},
      ],
      [
        "stiff-joints",
        "Juntas Duras",
        "Suas articulações doem. Você sofre –5 em testes de Acrobacia e Reflexos.",
        { skillBonuses: { acrobatics: -5, reflexes: -5 } },
      ],
      [
        "melancholic",
        "Melancólico",
        "Você já não tem mais tanta motivação para realizar grandes façanhas. Você perde 1 PM por nível.",
        { manaPerLevel: -1 },
      ],
      [
        "sad-memories",
        "Memórias Tristes",
        "Sempre que rola um resultado 1 natural em qualquer teste, você fica pasmo por 1 rodada e frustrado até o fim do dia (cumulativo).",
        {},
      ],
      [
        "in-my-day",
        "“No Meu Tempo...”",
        "Você se prende a visões idealizadas de um passado que nunca existiu e se torna presa fácil para manipulação. Você sofre –5 em Intuição e Vontade.",
        { skillBonuses: { insight: -5, will: -5 } },
      ],
      [
        "bad-lungs",
        "Pulmão Ruim",
        "Quando corre ou prende a respiração, você precisa fazer testes de Fortitude para não ficar fatigado a partir da primeira rodada. Além disso, sempre que faz uma investida, você fica fatigado até o fim da cena.",
        {},
      ],
      [
        "grumpy",
        "Rabugento",
        "Você sofre –5 em testes de Carisma e de perícias baseadas nesse atributo, exceto Intimidação.",
        {
          attributeSkillPenalty: {
            attribute: "charisma",
            except: ["intimidation"],
            amount: -5,
          },
        },
      ],
      [
        "hunched",
        "Recurvado",
        "Você conta como uma categoria de tamanho menor para alcance natural, modificador de manobras e armas que pode empunhar (mas não para espaço ocupado, modificador de Furtividade ou dano de armas naturais).",
        {},
      ],
      [
        "bad-sleep",
        "Sono Ruim",
        "Sua recuperação de PM e PV é sempre uma categoria pior. Se a condição de descanso já é ruim, você recupera apenas 1 PM e 1 PV; se já recupera apenas 1 PM e 1 PV, não recupera nada.",
        {},
      ],
      [
        "stubborn",
        "Teimoso",
        "Sempre que falha em um teste de atributo ou de perícia que possa tentar novamente, você é obrigado a tentar pelo menos mais uma vez (mesmo que isso possa prejudicá-lo).",
        {},
      ],
      [
        "cough",
        "Tosse",
        "Em cenas de ação, role 1d6 no início de cada rodada. Num resultado 1, você tem uma crise de tosse e fica atordoado por 1 rodada. Em cenas de interpretação, role 1d6 ao fazer um teste de perícia baseada em Carisma; num 1, sofre –5 nesse teste.",
        {},
      ],
      [
        "headstrong",
        "Turrão",
        "Você faz tudo do seu jeito e tem dificuldade com coisas nas quais não é perito: não recebe o bônus de metade do nível em perícias nas quais não é treinado.",
        {},
      ],
      [
        "old-wound",
        "Velha Ferida",
        "Sempre que você sofre um acerto crítico, o multiplicador de dano aumenta em +1 e você fica fraco (mesmo que seja imune, cumulativo).",
        {},
      ],
    ] satisfies [
      id: string,
      name: string,
      description: string,
      effects: AgeComplicationEffects,
    ][]
  ).map(([id, name, description, effects]) => ({
    id,
    name,
    description,
    effects,
    sourcePage: 291,
  })),
);
