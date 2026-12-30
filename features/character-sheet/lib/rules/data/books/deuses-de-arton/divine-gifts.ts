import type { Requirement } from "@/features/character-sheet/lib/rules/choices.ts";
import type { Power } from "@/features/character-sheet/lib/rules/data/general-powers.ts";
import { SOURCE_GODS_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.ts";
import { DIVINE_NATURES } from "./minor-deities.ts";

// Jogando como um Deus Menor (cap. 3, pp. 233–237). Texto parafraseado.
//
// Um personagem que se torna deus menor é sempre um mortal ascendido (os
// guardiões divinos seguem a devoção normal ao deus menor). O status divino
// vai de 1 a 5, sobe com buscas de novos seguidores e define quantas dádivas
// ele pode ter (duas vezes o status).
export const DIVINE_STATUS_RANGE = Object.freeze({ minimum: 1, maximum: 5 });
export const PLAYER_DIVINE_NATURE = "ascended-mortal";
export const maxDivineGifts = (status: number) => Math.max(0, status) * 2;

export const divineStatusDescriptions: Readonly<Record<number, string>> =
  Object.freeze({
    1: "Pouco mais que um santo ou herói local; culto restrito a aldeias, famílias ou tribos.",
    2: "Poder pessoal considerável: feitos que chegam a fiéis fora de sua região e, muitas vezes, uma modesta organização.",
    3: "Nome entoado por reinos inteiros ou conhecido em terras distantes, com muitos fiéis e organização local ou regional.",
    4: "Representa grandes povos, ideias poderosas ou aspectos culturais importantes de nações inteiras.",
    5: "Os mais soberanos e influentes deuses menores, únicos capazes de ascender como divindades maiores quando o Panteão está incompleto.",
  });

// [id, nome, requisitos, descrição, extras]
// extras: { repeatable, effects, option }
// `effects`: defense (fixo), savingThrows (fixo em Fort/Ref/Von), skillBonus
// (fixo em uma perícia escolhida), manaPerStatus, hitPointsPerStatus,
// insightPerStatus. `option`: { key, label, kind } (attribute, skill, skills, spell).
export type DivineGiftEffects = {
  defense?: number;
  savingThrows?: number;
  attributeBonus?: number;
  skillBonus?: number;
  manaPerStatus?: number;
  hitPointsPerStatus?: number;
  insightPerStatus?: number;
};

type DivineGiftOption = {
  key: string;
  label: string;
  kind: "attribute" | "skill" | "skills" | "spell";
};

export type DivineGift = Power & {
  requirements: Requirement;
  repeatable: boolean;
  option: DivineGiftOption | null;
  effects: DivineGiftEffects;
};

const entries: [
  id: string,
  name: string,
  requirements: Requirement,
  description: string,
  extras?: {
    repeatable?: boolean;
    effects?: DivineGiftEffects;
    option?: DivineGiftOption;
  },
][] = [
  [
    "dadiva-ampliar-conhecimento",
    "Ampliar Conhecimento",
    { divineNature: ["living-concept"] },
    "Você se torna treinado em até três perícias associadas ao seu conceito (aprovadas pelo mestre).",
    {
      option: { key: "skillIds", label: "Perícias treinadas", kind: "skills" },
    },
  ],
  [
    "dadiva-aprimoramento-divino",
    "Aprimoramento Divino",
    { divineStatus: 2 },
    "Você recebe +1 em um atributo.",
    {
      option: { key: "attributeId", label: "Atributo", kind: "attribute" },
      effects: { attributeBonus: 1 },
    },
  ],
  [
    "dadiva-aptidao-divina",
    "Aptidão Divina",
    {
      divineNature: ["primordial-entity", "dragon-king", "ascended-mortal"],
    },
    "Você recebe +5 em uma perícia relacionada ao seu conceito, exceto Luta ou Pontaria. Pode escolher esta dádiva outras vezes, para perícias diferentes.",
    {
      repeatable: true,
      option: { key: "skillId", label: "Perícia", kind: "skill" },
      effects: { skillBonus: 5 },
    },
  ],
  [
    "dadiva-clero",
    "Clero",
    { power: "dadiva-paroquia" },
    "Você é acompanhado por um sacerdote de sua fé: parceiro iniciante à escolha entre adepto, magivocador ou médico, que fornece +2 em Religião e em uma segunda perícia ligada ao seu conceito (exceto Luta ou Pontaria). Com status divino 3 ele se torna veterano e, com 5, mestre. Se morrer, você treina outro com uma semana de trabalho.",
  ],
  [
    "dadiva-defesa-divina",
    "Defesa Divina",
    {},
    "Você recebe +2 na Defesa.",
    { effects: { defense: 2 } },
  ],
  [
    "dadiva-essencia-divina",
    "Essência Divina",
    {},
    "Você recebe +1 PM por status divino.",
    { effects: { manaPerStatus: 1 } },
  ],
  [
    "dadiva-imortal",
    "Imortal",
    { power: "dadiva-semi-imortal" },
    "Você fica imune a efeitos de cansaço, metabólicos e de veneno e não tem longevidade máxima: só morre de causas violentas ou por razões excepcionais (como escolher deixar de viver).",
  ],
  [
    "dadiva-intuicao-divina",
    "Intuição Divina",
    {},
    "Você soma seu status divino em Intuição. Ao ficar surpreendido, pode fazer um teste de Intuição para pressentimento e, se passar, ignora a condição.",
    { effects: { insightPerStatus: 1 } },
  ],
  [
    "dadiva-manifestacao-divina",
    "Manifestação Divina",
    {},
    "Com 1 PM e uma ação de movimento você concede a uma criatura +5 em um teste de perícia, ou +1 em todos os testes de uma perícia durante uma cena, e pode encantar um item para dar +1 em determinados testes na cena. Também faz pequenas manifestações ligadas ao seu conceito, em geral narrativas e sem custo, definidas pelo mestre e relacionadas às suas crenças.",
  ],
  [
    "dadiva-milagre",
    "Milagre",
    {},
    "Você aprende e pode lançar uma magia divina de 1º círculo (atributo-chave Sabedoria). Escolhendo a dádiva de novo, a nova magia pode ser de círculo igual ao número de Milagres que você possui, limitado ao status divino, e você também cumpre pré-requisitos de círculo igual a esse número.",
    {
      repeatable: true,
      option: { key: "spellId", label: "Magia divina", kind: "spell" },
    },
  ],
  [
    "dadiva-paladino-unico",
    "Paladino Único",
    {},
    "Você é acompanhado pelo paladino único de sua fé, parceiro iniciante: +2 em ataque e na Defesa. No status divino 4 ele vira veterano (usa Golpe Divino como paladino de seu nível) e no 5, mestre (+3 em ataque e Defesa e usa Cura pelas Mãos). Se já tiver a habilidade, o custo dela cai 1 PM. Se morrer, você sagra outro com uma semana de oração. Exige aceitar paladinos entre os devotos e que você ou o grupo não sejam o paladino único.",
  ],
  [
    "dadiva-paroquia",
    "Paróquia",
    {},
    "Um grupo de devotos fervorosos o acompanha (parceiro de capangas: seis devotos iniciantes, sete veteranos, nove mestres e dano 1d8+1; deslocamento 9m, Defesa 10 + Sabedoria, 1 PV, 1d6+1 de perfuração cada). Seu descanso melhora uma categoria e eles fazem pequenas tarefas. No status divino 2 eles viram veteranos e no 3, mestres. Se morrerem, você conclama outros com uma semana de pregação.",
  ],
  [
    "dadiva-presenca-divina",
    "Presença Divina",
    {},
    "Você recebe +5 em Diplomacia e Intimidação contra pessoas treinadas em Religião ou devotas de qualquer deus. No início de cada cena, pode gastar 1 PM para fazer um teste de uma dessas perícias com essas pessoas.",
  ],
  [
    "dadiva-resiliencia-divina",
    "Resiliência Divina",
    {},
    "Você recebe +2 em testes de resistência.",
    { effects: { savingThrows: 2 } },
  ],
  [
    "dadiva-semi-imortal",
    "Semi-imortal",
    {
      divineNature: ["primordial-entity", "dragon-king", "ascended-mortal"],
    },
    "Você recebe um bônus igual ao status divino em testes de resistência contra efeitos de cansaço, metabólicos e de veneno.",
  ],
  [
    "dadiva-vigor-divino",
    "Vigor Divino",
    {},
    "Você recebe +10 PV por status divino.",
    { effects: { hitPointsPerStatus: 10 } },
  ],
];

export const divineGifts: Readonly<Record<string, DivineGift>> = Object.freeze(
  Object.fromEntries(
    entries.map(([id, name, requirements, description, extras = {}]) => [
      id,
      {
        id,
        name,
        source: SOURCE_GODS_OF_ARTON,
        sourcePage: 235,
        category: "gift",
        requirements: {
          all: [
            { divineStatus: 1 },
            ...(Object.keys(requirements).length ? [requirements] : []),
          ],
        },
        repeatable: Boolean(extras.repeatable),
        option: extras.option || null,
        effects: extras.effects || {},
        description,
      },
    ]),
  ),
);

// Desafios divinos (p. 237): no início de cada tempo entre aventuras role
// 1d10 + status divino. 2 a 6: nenhum; 7–8: súplicas; ... 14+: maldição.
export const divineChallenges = Object.freeze([
  {
    id: "none",
    minimum: 2,
    maximum: 6,
    name: "Nenhum desafio",
    description: "Seus fiéis estão satisfeitos e nenhum problema os aflige.",
  },
  {
    id: "supplications",
    minimum: 7,
    maximum: 8,
    name: "Súplicas dos Fiéis",
    description:
      "Você precisa ajudar fiéis em uma tarefa complexa: teste de Religião (ou outra perícia do conceito) com CD 20 + o dobro do status divino. Se falhar, na próxima aventura seus PM máximos diminuem em 1 por nível de personagem.",
  },
  {
    id: "litany",
    minimum: 9,
    maximum: 9,
    name: "Ladainha Incessante",
    description:
      "Pedidos de milagres o importunam: você fica fatigado pela próxima aventura (mesmo sendo imune a essa condição).",
  },
  {
    id: "crooked-prayer",
    minimum: 10,
    maximum: 10,
    name: "Reza Torta",
    description:
      "Rezas contra você azedam seu humor: fica frustrado pela próxima aventura (mesmo sendo imune a essa condição).",
  },
  {
    id: "inquisitors",
    minimum: 11,
    maximum: 11,
    name: "Inquisidores",
    description:
      "Um grupo espalha que você é herege ou falso deus: pela próxima aventura seu status divino é reduzido em 1.",
  },
  {
    id: "extraplanar-visit",
    minimum: 12,
    maximum: 12,
    name: "Visita Extraplanar",
    description:
      "Um espírito (celestial ou abissal) de ND equivalente ao do grupo surge na próxima aventura e pode lutar ao lado dos inimigos ou atrapalhar de outra forma.",
  },
  {
    id: "personal-interference",
    minimum: 13,
    maximum: 13,
    name: "Interferência Pessoal",
    description:
      "Sua energia divina interfere em seu equipamento encantado: um item mágico, escolhido ao acaso, é destruído.",
  },
  {
    id: "curse",
    minimum: 14,
    maximum: Infinity,
    name: "Maldição de Deus Maior",
    description:
      "Um deus maior com inveja lança um raio sobre você: faça três testes de perícias diferentes (como numa busca) e passe nos três. Se falhar, seu status divino cai 1 e, na próxima aventura, você fica alquebrado.",
  },
]);

export function getDivineChallenge(roll: number, status: number) {
  const total = roll + status;
  return divineChallenges.find(
    ({ minimum, maximum }) => total >= minimum && total <= maximum,
  );
}

export { DIVINE_NATURES };
