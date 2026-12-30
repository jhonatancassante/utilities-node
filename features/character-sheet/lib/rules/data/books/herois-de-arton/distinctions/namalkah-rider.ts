import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Ginete de Namalkah (Heróis de Arton, pp. 166–168). Texto parafraseado.
export const namalkahRider: DistinctionSource = {
  id: "namalkah-rider",
  name: "Ginete de Namalkah",
  sourcePage: 166,
  summary:
    "Cavaleiro nativo do reino de Namalkah, unido a seu irmão cavalo por um vínculo fraterno que dura a vida toda.",
  admission:
    "Apenas nativos de Namalkah ou quem passou ali os anos formativos, que recebem o irmão cavalo ainda na infância. O candidato encontra um ginete mais experiente como mentor, junta-se ao tropel dele e ajuda em sua proteção e sustento, acompanhando-o por Namalkah e por todos os principais pontos de interesse do reino.",
  mark: {
    id: "amalkhan",
    name: "Amalkhan",
    description:
      "Você e seu irmão cavalo (parceiro montaria com forte vínculo fraterno, obtido por habilidade como Montaria ou Montaria Sagrada, ou como parte da história) desenvolvem um profundo laço. Ele passa a fornecer +1 na Defesa e em Reflexos, além de seus outros benefícios.",
  },
  powers: [
    [
      "ginete-namalkah-irmao-campestre",
      "Irmão Campestre",
      { power: "ginete" },
      "Quando faz um teste de perícia montado em seu irmão cavalo, você pode gastar 1 PM para receber +2 no teste. Para cada nível de parceiro da montaria acima de iniciante, pode gastar +1 PM para aumentar o bônus em +2. Exige ter um irmão cavalo (o sistema não confere isso).",
    ],
    [
      "ginete-namalkah-cavaleiro-rustico",
      "Cavaleiro Rústico",
      {
        all: [
          { attribute: "wisdom", minimum: 1 },
          { power: "ginete-namalkah-irmao-campestre" },
        ],
      },
      "Você soma sua Sabedoria na Defesa e seu irmão cavalo recebe os benefícios de um parceiro guardião iniciante. Exige liberdade de movimentos (não funciona com armadura pesada ou imóvel).",
    ],
    [
      "ginete-namalkah-caminho-das-coxilhas",
      "Caminho das Coxilhas",
      { power: "ginete-namalkah-cavaleiro-rustico" },
      "O nível de parceiro de seu irmão cavalo aumenta em um (iniciante → veterano, veterano → mestre). Se já for mestre, o aumento se aplica a outro de seus tipos. Montado nele, você pode substituir testes de perícias baseadas em Destreza por testes de Cavalgar.",
    ],
    [
      "ginete-namalkah-coice",
      "Coice",
      {
        all: [
          {
            any: [{ trainedSkill: "fight" }, { trainedSkill: "aim" }],
          },
          { power: "ginete-namalkah-irmao-campestre" },
        ],
      },
      "Montado em seu irmão cavalo, você pode usar uma arma natural de cascos (1d8, crítico x2, impacto). Uma vez por rodada, ao usar agredir ou investida montada para atacar com outra arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com os cascos. O dano dos cascos aumenta em um passo para cada nível do irmão cavalo acima de iniciante.",
    ],
    [
      "ginete-namalkah-irmaos-inseparaveis",
      "Irmãos Inseparáveis",
      { power: "ginete-namalkah-caminho-das-coxilhas" },
      "O nível de parceiro de seu irmão cavalo aumenta em um (veterano → mestre). Se já for mestre, o aumento se aplica a outro de seus tipos. Vocês também se comunicam telepaticamente em alcance longo um do outro.",
    ],
  ],
};
