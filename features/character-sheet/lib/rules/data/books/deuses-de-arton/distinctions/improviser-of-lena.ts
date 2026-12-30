import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Improvisador de Lena (pp. 102–104). Texto parafraseado.
export const improviserOfLena: DistinctionSource = {
  id: "improviser-of-lena",
  name: "Improvisador de Lena",
  sourcePage: 102,
  summary:
    "Herói que resolve tudo com criatividade e conhecimentos gerais, sem jamais ferir, inspirado pela não agressão da Deusa da Vida.",
  admission:
    "Apenas humanos (ou quem tenha vivido ao menos seis meses imerso em uma cultura humana). O candidato deve ser artesão, pesquisador ou engenheiro e ter passado por um evento que o faça rejeitar o uso de armas. Depois, vence dois combates desafiadores sem ferir ninguém (nem de forma não letal) e sem que os companheiros usem violência, e por fim resolve uma situação de vida ou morte que exigiria equipamentos, sem equipamentos, só com criatividade (nada de magias, força bruta ou conhecimentos prévios).",
  mark: {
    id: "improviser-code",
    name: "Código do Improvisador",
    description:
      "Você segue o Código da Paz. Além disso, uma vez por cena, com uma ação de movimento você improvisa, a partir de itens do ambiente, uma ferramenta especial que ocupa 1 espaço; até o fim da cena pode gastá-la para receber +2 em um teste de perícia ou reduzir em –1 PM o custo de uma de suas habilidades.",
    effects: {},
  },
  powers: [
    [
      "improvisador-gambiarra-mestra",
      "Gambiarra Mestra",
      { all: [{ trainedSkill: "investigation" }, { trainedSkill: "craft" }] },
      "Com ação de movimento e 3 PM, você improvisa uma gambiarra para uma tarefa específica: escolha uma perícia e, até o fim da cena, pode substituir seus testes dela por testes de Ofício.",
    ],
    [
      "improvisador-efeito-cenografico",
      "Efeito Cenográfico",
      { power: "improvisador-poder-improvisado" },
      "Ao causar dano não letal a uma criatura viva, você pode gastar 2 PM para desferir um golpe cenográfico: Fortitude (CD Int, +1 por poder da distinção). Se falhar, a vítima fica inconsciente (capanga) ou atordoada por 1 rodada (outros, uma vez por cena).",
    ],
    [
      "improvisador-habilidade-improvisada",
      "Habilidade Improvisada",
      { power: "improvisador-poder-improvisado" },
      "Com ação padrão e 3 PM, escolha uma habilidade de classe (exceto Magias) que não seja a sua: até o fim da cena (ou até usar este poder de novo) você a usa como um personagem de nível igual ao total de poderes da distinção.",
    ],
    [
      "improvisador-magia-improvisada",
      "Magia Improvisada",
      {
        all: [
          { trainedSkill: "mysticism" },
          { power: "improvisador-poder-improvisado" },
        ],
      },
      "Com ação completa, escolha uma magia de 1º círculo e faça um teste de Inteligência (CD 10, +2 por uso no mesmo dia): se passar, até o fim da cena você pode lançá-la uma vez, pagando o custo normal (atributo-chave Inteligência). Não é habilidade mágica (Magias Simuladas, de Heróis de Arton).",
    ],
    [
      "improvisador-poder-improvisado",
      "Poder Improvisado",
      { power: "improvisador-gambiarra-mestra" },
      "Com ação padrão e 3 PM, escolha um poder de classe ou geral (exceto concedidos e da Tormenta) cujos pré-requisitos cumpra, considerando seu nível em qualquer classe igual ao total de poderes da distinção. Até o fim da cena (ou até usar este poder de novo) você pode usá-lo.",
    ],
  ],
};
