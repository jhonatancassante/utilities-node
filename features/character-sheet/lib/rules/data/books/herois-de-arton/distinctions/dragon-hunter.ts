import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Caçador de Dragões (Heróis de Arton, pp. 127–128). Texto parafraseado.
export const dragonHunter: DistinctionSource = {
  id: "dragon-hunter",
  name: "Caçador de Dragões",
  sourcePage: 127,
  summary:
    "Especialista treinado por uma organização para enfrentar os dragões, as crias de Kallyadranoch.",
  admission:
    "Ninguém se torna caçador de dragões sozinho: é preciso ser treinado por uma organização (como as Lanças de Sckharshantallas, os Escamas Vivas ou o Bando da Lança Rubra), cumprindo seus testes de aptidão e juramentos. O treino básico dura cerca de seis meses. Ao fim, o candidato escolhe um dragão aprovado pela organização, estuda seus hábitos, covil e fraquezas, traça um plano de ataque e o caça e mata como líder da expedição, trazendo um troféu à organização.",
  mark: {
    id: "scale-of-honor",
    name: "Escama da Honra",
    description:
      "Você recebe um amuleto de escama da honra (item de vestuário que não ocupa espaço nem conta no limite de itens vestidos). Enquanto o usa, uma vez por rodada, ao causar dano com ataque corpo a corpo, você pode causar +1d6 de dano de um tipo escolhido entre os dos sopros dos dragões que já derrotou. Se perder o amuleto, pode confeccionar outro em 1 dia, com uma escama de um dragão que tenha matado há menos de 30 dias.",
    effects: {},
  },
  powers: [
    [
      "cacador-dragoes-destemor-inflamado",
      "Destemor Inflamado",
      { trainedSkill: "will" },
      "Você é imune a medo (exceto fobias raciais). Além disso, quando um inimigo usa um efeito de medo contra você, você recebe +2 em testes de perícia e rolagens de dano até o fim da cena. Para cada dois outros poderes da distinção, esse bônus aumenta em +1.",
    ],
    [
      "cacador-dragoes-alcar-aos-ceus",
      "Alçar aos Céus",
      {
        all: [
          { trainedSkill: "athletics" },
          { power: "cacador-dragoes-destemor-inflamado" },
        ],
      },
      "Você pode gastar 2 PM e uma ação completa para fazer uma investida saltando sobre uma criatura em alcance médio. O ataque causa um dado extra de dano, mais um para cada dois outros poderes da distinção; contra dragões, esses dados extras são dobrados. Você aterrissa em espaço desocupado adjacente ao alvo ou, se ele for maior que você, pode aterrissar sobre ele.",
    ],
    [
      "cacador-dragoes-danificar-as-asas",
      "Danificar as Asas",
      { power: "cacador-dragoes-destemor-inflamado" },
      "Quando faz um ataque, você pode gastar 2 PM para machucar as asas ou outro membro locomotor do alvo. Se acertar, o alvo fica caído e lento (Fortitude CD For ou Des reduz para lento por 1 rodada, e a criatura não pode mais ser afetada por este poder na cena). Para cada poder da distinção, a CD aumenta em +1, dobrado contra dragões.",
    ],
    [
      "cacador-dragoes-entortar-escamas",
      "Entortar Escamas",
      {
        all: [
          { power: "cacador-dragoes-destemor-inflamado" },
          { distinctionPowers: 2, distinctionId: "dragon-hunter" },
        ],
      },
      "Quando faz um acerto crítico, você enfraquece as defesas do alvo: até o fim da cena, ele sofre –2 na Defesa e sua redução de dano diminui em –5. Com cinco poderes da distinção, em vez disso sofre –5 na Defesa e –10 na redução de dano.",
    ],
    [
      "cacador-dragoes-evasao-do-cacador",
      "Evasão do Caçador",
      {
        all: [
          { trainedSkill: "reflexes" },
          { power: "cacador-dragoes-destemor-inflamado" },
        ],
      },
      "Quando sofre um efeito que permite teste de Reflexos para reduzir o dano à metade, você não sofre dano se passar e sofre metade se falhar. Além disso, uma vez por rodada, ao passar em um teste de Reflexos, você pode percorrer até metade do seu deslocamento. Exige liberdade de movimentos (não funciona na condição imóvel).",
    ],
  ],
};
