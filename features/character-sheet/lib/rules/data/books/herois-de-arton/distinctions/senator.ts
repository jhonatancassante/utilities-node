import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Senador (Heróis de Arton, pp. 208–210). Texto parafraseado.
export const senator: DistinctionSource = {
  id: "senator",
  name: "Senador",
  sourcePage: 208,
  summary:
    "Figura influente do Senado do Império de Tauron, mestre da oratória, da política e das redes de apoio.",
  admission:
    "Segue-se o Curso de Honra do Império: serviço militar nas legiões (plebeus começam como legionários e progridem até um posto de liderança como centurião; nobres podem começar por baixo ou como tribunos) e serviço público em um posto burocrático (impostos, rações, jogos da Arena, clericato em templos oficiais). Depois o candidato precisa vencer uma eleição: passa meses em Tiberus fazendo campanha, angariando favores de nobres e senadores, discursando ao povo e gastando considerável com arautos, jogos e presentes. Se eleito, é empossado senador. Algumas vagas são reservadas a nobres, a plebeus ou a certas dinastias; é preciso esperar que um senador morra ou se aposente.",
  mark: {
    id: "impeccable-rhetoric",
    name: "Retórica Impecável",
    description:
      "Você recebe +2 em Nobreza e pode usar Carisma como atributo-chave dessa perícia (em vez de Inteligência).",
    effects: { skillBonuses: { nobility: 2 } },
  },
  powers: [
    [
      "senador-cofres-fundos",
      "Cofres Fundos",
      {
        all: [{ trainedSkill: "diplomacy" }, { trainedSkill: "nobility" }],
      },
      "Uma vez por aventura, você pode receber fundos do Senado: faça um teste de Carisma com +4 por poder da distinção e receba tibares de ouro iguais ao resultado. Com pelo menos três poderes da distinção, também pode requisitar um item mágico menor (com cinco poderes, médio), que deve ser devolvido ou reembolsado ao Senado no fim da aventura. Depende de você poder contatar o Senado ou seus representantes.",
    ],
    [
      "senador-um-minotauro-de-bem",
      "Um Minotauro de Bem",
      { power: "senador-cofres-fundos" },
      "Você recebe +1 em testes de perícias baseadas em Carisma e na CD dos testes de Vontade para resistir às suas habilidades. Para cada outro poder da distinção, esses bônus aumentam em +1.",
    ],
    [
      "senador-apoio-popular",
      "Apoio Popular",
      { power: "senador-um-minotauro-de-bem" },
      "Você pode usar o poder Autoridade Feudal. Se já o possui, pode conclamar dois parceiros pagando os custos de cada um. Para cada dois outros poderes da distinção, o nível desses parceiros aumenta em um (iniciante → veterano, veterano → mestre).",
    ],
    [
      "senador-deliberacao-desnorteante",
      "Deliberação Desnorteante",
      { power: "senador-cofres-fundos" },
      "Quando usa uma habilidade que exige teste de Vontade, você pode gastar 1 PM. Se fizer isso, as criaturas que falharem no teste ficam pasmas por 1 rodada (uma vez por cena).",
    ],
    [
      "senador-inocencia-convicta",
      "Inocência Convicta",
      { power: "senador-um-minotauro-de-bem" },
      "Quando falha em um teste de resistência, você pode gastar 2 PM para rolar novamente usando Nobreza em vez da perícia original, com um bônus igual ao total de poderes da distinção que você possui.",
    ],
  ],
};
