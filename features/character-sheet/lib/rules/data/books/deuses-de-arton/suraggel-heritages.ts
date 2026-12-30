import type { SkillBonuses } from "@/features/character-sheet/lib/rules/data/skills.ts";
import {
  SOURCE_GODS_OF_ARTON,
  type SourceId,
} from "@/features/character-sheet/lib/rules/data/sources.ts";

export type SuraggelHeritage = {
  id: string;
  name: string;
  source: SourceId;
  sourcePage: number;
  description: string;
  options?: {
    type: "attribute" | "form" | "skills" | "spell" | "elfAbility" | "weapons";
    forms?: string[];
    count?: number;
    skillIds?: readonly string[];
  };
  effects?: {
    skillBonuses?: SkillBonuses;
    skillBonusChosen?: number;
    additionalMana?: number;
    elementalReduction?: number;
    defenseBonus?: number;
    loadCapacityBonus?: number;
    hitPointsPerTier?: number;
    attackBonus?: number;
  };
};

// Heranças planares do suraggel (Deuses de Arton, pp. 36–37). Cada uma pode
// substituir a Luz Sagrada (aggelus) ou a Sombra Profana (sulfure).
//
// `options` descreve a escolha extra da herança (guardada em
// `raceSelections.heritageOptions`):
//   attribute      um atributo (Al-Gazara sorteia: o jogador registra o
//                  resultado)
//   form           uma forma selvagem de `forms`
//   skills         `count` perícias (de `skillIds`, quando restrito)
//   spell          magia arcana de 1º círculo + atributo-chave (Int ou Car)
//   elfAbility     Graça de Glórienn ou Sangue Mágico
//   weapons        proficiência marcial ou duas armas exóticas
export const SURAGGEL_HERITAGE_FORMS = Object.freeze({
  arboria: ["agile", "sneaky", "swift"],
  chacina: ["ferocious", "resistant"],
});

export const SURAGGEL_ELF_ABILITIES: readonly string[] = Object.freeze([
  "grace-of-glorienn",
  "magical-blood",
]);

export const SURAGGEL_RAMKNAL_SKILLS: readonly string[] = Object.freeze([
  "acrobatics",
  "deception",
  "stealth",
  "gambling",
  "thievery",
]);

export const SURAGGEL_HERITAGE_ELEMENT_TYPES: readonly string[] = Object.freeze(
  ["acid", "electricity", "fire", "cold", "light", "darkness"],
);

const heritage = (
  id: string,
  name: string,
  sourcePage: number,
  description: string,
  extra: Pick<SuraggelHeritage, "options" | "effects"> = {},
): SuraggelHeritage => ({
  id,
  name: `Herança de ${name}`,
  source: SOURCE_GODS_OF_ARTON,
  sourcePage,
  description,
  ...extra,
});

export const suraggelHeritages = Object.freeze([
  heritage(
    "al-gazara",
    "Al-Gazara",
    36,
    "Devido ao caos primordial de Nimb em seu sangue, você recebe +1 em um atributo aleatório (role e registre o resultado).",
    { options: { type: "attribute" } },
  ),
  heritage(
    "arboria",
    "Arbória",
    36,
    "Parte do Grande Ciclo de Allihanna: você recebe a habilidade Forma Selvagem para uma única forma, entre Ágil, Sorrateira e Veloz. Se adquirir a habilidade novamente, o custo dessa forma diminui em 1 PM.",
    { options: { type: "form", forms: SURAGGEL_HERITAGE_FORMS.arboria } },
  ),
  heritage(
    "chacina",
    "Chacina",
    36,
    "Pela ferocidade de Megalokk, você recebe a habilidade Forma Selvagem para uma única forma, entre Feroz e Resistente. Se adquirir a habilidade novamente, o custo dessa forma diminui em 1 PM.",
    { options: { type: "form", forms: SURAGGEL_HERITAGE_FORMS.chacina } },
  ),
  heritage(
    "deathok",
    "Deathok",
    36,
    "A mudança constante faz parte de sua alma. Você recebe +2 em duas perícias à sua escolha e, a cada manhã, pode trocá-las.",
    { options: { type: "skills", count: 2 }, effects: { skillBonusChosen: 2 } },
  ),
  heritage(
    "drashantyr",
    "Drashantyr",
    36,
    "Graças ao poder elemental dos dragões, você recebe +1 PM e redução de ácido, eletricidade, fogo, frio, luz e trevas 5.",
    { effects: { additionalMana: 1, elementalReduction: 5 } },
  ),
  heritage(
    "kundali",
    "Kundali",
    36,
    "Pelo espírito protetor (e opressor) de Tauron, você recebe +2 na Defesa e em testes de manobras de combate.",
    { effects: { defenseBonus: 2 } },
  ),
  heritage(
    "magika",
    "Magika",
    36,
    "Você aprende e pode lançar uma magia arcana de 1º círculo à sua escolha (atributo-chave Inteligência ou Carisma, à sua escolha). Se aprender essa magia novamente, o custo dela diminui em 1 PM.",
    { options: { type: "spell" } },
  ),
  heritage(
    "nivenciuen",
    "Nivenciuén",
    36,
    "A antiga soberania élfica ainda permeia seu sangue. Você recebe +2 em Misticismo e uma habilidade racial dos elfos, entre Graça de Glórienn (deslocamento 12m) e Sangue Mágico (+1 PM por nível).",
    {
      options: { type: "elfAbility" },
      effects: { skillBonuses: { mysticism: 2 } },
    },
  ),
  heritage(
    "odisseia",
    "Odisseia",
    36,
    "Sua alma tocada por Valkaria está sempre preparada para problemas. Você recebe +2 em Iniciativa e Percepção, e sua capacidade de carga aumenta em 2 espaços.",
    {
      effects: {
        skillBonuses: { initiative: 2, perception: 2 },
        loadCapacityBonus: 2,
      },
    },
  ),
  heritage(
    "ordine",
    "Ordine",
    36,
    "As forças da lei e da ordem de Khalmyr afetam suas ações. Você recebe +2 em Intuição, em Investigação e em testes sem rolagem de dados (ao escolher 0, 10 ou 20).",
    { effects: { skillBonuses: { insight: 2, investigation: 2 } } },
  ),
  heritage(
    "pelagia",
    "Pelágia",
    36,
    "Seu espírito se mantém plácido e imperturbável como o Oceano. Escolha três perícias: com elas, você pode gastar 1 PM para escolher 10 em qualquer situação, exceto testes de ataque.",
    { options: { type: "skills", count: 3 } },
  ),
  heritage(
    "pyra",
    "Pyra",
    36,
    "Em algum lugar dentro de você sempre existe uma segunda chance. Ao fazer um teste de resistência ou de atributo para remover uma condição, você pode gastar 2 PM para rolá-lo novamente.",
  ),
  heritage(
    "ramknal",
    "Ramknal",
    36,
    "Escolha duas perícias entre Acrobacia, Enganação, Furtividade, Jogatina e Ladinagem. Ao fazer um teste de uma delas, você pode gastar 2 PM para receber +5 nesse teste.",
    {
      options: {
        type: "skills",
        count: 2,
        skillIds: SURAGGEL_RAMKNAL_SKILLS,
      },
    },
  ),
  heritage(
    "serena",
    "Serena",
    37,
    "Pela proteção de Marah, você recebe +2 na Defesa e em testes de resistência contra oponentes aos quais não tenha causado dano, perda de PV ou condições (exceto enfeitiçado, fascinado e pasmo) na cena.",
  ),
  heritage(
    "skerry",
    "Skerry",
    37,
    "Você carrega a força da criatividade. Ao fazer um teste de Ofício, pode gastar 1 PM para ser treinado na perícia em questão ou para rolar dois dados e usar o melhor resultado.",
  ),
  heritage(
    "solaris",
    "Solaris",
    37,
    "Pelo poder de Azgher, durante o dia você recebe +1 em todos os testes de perícia. Sob a luz direta do sol, o bônus aumenta para +2.",
  ),
  heritage(
    "sombria",
    "Sombria",
    37,
    "Pelo poder de Tenebra, durante a noite você recebe +1 em todos os testes de perícia. Em um local sem nenhuma iluminação artificial (tochas, magia), o bônus aumenta para +2.",
  ),
  heritage(
    "sora",
    "Sora",
    37,
    "Os espíritos ancestrais de Lin-Wu abençoam sua perseverança. Você recebe +2 em Nobreza, Vontade e em testes de perícia estendidos (incluindo contra perigos complexos).",
    { effects: { skillBonuses: { nobility: 2, will: 2 } } },
  ),
  heritage(
    "terapolis",
    "Terápolis",
    37,
    "Você recebe +2 em Intuição e Vontade e pode fazer testes dessas perícias contra ilusões automaticamente, sem precisar interagir com elas.",
    { effects: { skillBonuses: { insight: 2, will: 2 } } },
  ),
  heritage(
    "venomia",
    "Venomia",
    37,
    "Ser escorregadio como Sszzaas faz parte de sua natureza. Você recebe +2 em Enganação e em testes para evitar manobras de combate e efeitos de movimento.",
    { effects: { skillBonuses: { deception: 2 } } },
  ),
  heritage(
    "vitalia",
    "Vitalia",
    37,
    "A força da vida corre intensa em seu sangue. Você recebe +5 PV por patamar e sua recuperação de pontos de vida com descanso aumenta em uma categoria.",
    { effects: { hitPointsPerTier: 5 } },
  ),
  heritage(
    "werra",
    "Werra",
    37,
    "Você tem um conhecimento intuitivo para armas. Recebe +1 em testes de ataque com armas e proficiência com armas marciais ou com duas armas exóticas.",
    {
      options: { type: "weapons" },
      effects: { attackBonus: 1 },
    },
  ),
]);

export const suraggelHeritagesById: Readonly<Record<string, SuraggelHeritage>> =
  Object.freeze(
    Object.fromEntries(suraggelHeritages.map((entry) => [entry.id, entry])),
  );

export const SURAGGEL_HERITAGE_IDS: readonly string[] = Object.freeze(
  suraggelHeritages.map(({ id }) => id),
);
