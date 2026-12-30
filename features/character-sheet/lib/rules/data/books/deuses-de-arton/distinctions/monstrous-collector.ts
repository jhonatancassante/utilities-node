import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Colecionador Monstruoso (pp. 79–81). Texto parafraseado.
export const monstrousCollector: DistinctionSource = {
  id: "monstrous-collector",
  name: "Colecionador Monstruoso",
  sourcePage: 79,
  summary:
    "Druida de Megalokk que rejeita Allihanna e os ciclos naturais, caçando monstros para se transformar neles.",
  admission:
    "Só druidas de Megalokk podem tentar. O candidato vive um mês como um monstro (comendo apenas após matar em fúria, sem abrigo, sem cooperar com ninguém, rejeitando a autopreservação). Depois escolhe um monstro ao menos tão poderoso quanto ele e, sozinho e sem equipamento, o caça, mata e devora por inteiro, adquirindo a capacidade de assumir sua forma. Nas caçadas seguintes pode contar com um grupo, desde que cause dano direto ao monstro e devore a maior parte do corpo.",
  mark: {
    id: "through-savagery",
    name: "Através da Selvageria",
    description:
      "Quando usa Forma Selvagem, seu tipo muda para monstro e você recebe +1 no multiplicador de crítico com armas naturais.",
    effects: {},
  },
  powers: [
    [
      "colecionador-forma-monstruosa",
      "Forma Monstruosa",
      { all: [{ power: "wild-shape" }, { deity: "megalokk" }] },
      "Ao usar Forma Selvagem, você pode gastar PM adicionais (limitados pelo total de poderes da distinção) para receber habilidades de monstros que já devorou, como parte da transformação. Para ter acesso a uma habilidade, derrote um monstro que a possua e se alimente do corpo (o mestre pode aceitar habilidades parecidas). Habilidades: Agarrar Aprimorado (+1 PM), Arma Natural Extra (+1), Borrão de Tigre-de-Hyninn (+2; 25% de falha, 50% se repetida), Brutalidade Incontida de Razza’kham (+1), Carapaça Espinhosa (+1; devolve 1d6 + Constituição de perfuração, repetível para +1d6), Dilacerar (+1; +2d8 de corte), Meiose Glópica (+1; invoca 1d4+2 glops capangas), Órgão Elemental (+1; +1d6 de ácido, eletricidade, fogo ou frio), Regeneração (+1; Cura Acelerada 5 até 30 PV), Tentáculos (+1; +3m de alcance), Veneno (+2; 1d12 de perda de vida).",
    ],
    [
      "colecionador-monstro-supremo",
      "Monstro Supremo",
      {
        all: [
          { power: "superior-wild-shape" },
          { power: "colecionador-predacao-monstruosa" },
        ],
      },
      "Ao usar Forma Selvagem Superior, você recebe o subtipo kaiju, imunidade a efeitos de metabolismo, mentais, medo, metamorfose, paralisia e veneno, e seus ataques ignoram 20 pontos de RD. Exige ter usado Predação Monstruosa em um kaiju.",
    ],
    [
      "colecionador-predacao-monstruosa",
      "Predação Monstruosa",
      { power: "colecionador-forma-monstruosa" },
      "Com uma ação completa você devora um monstro abatido: até o fim da aventura recebe +10 PV e +1 em ataque e dano com armas naturais. A cada outros dois poderes da distinção, esses efeitos podem acumular mais uma vez.",
    ],
    [
      "colecionador-selvageria-incontrolavel",
      "Selvageria Incontrolável",
      { power: "colecionador-vigor-monstruoso" },
      "Em Forma Selvagem, você não fica inconsciente com 0 PV ou menos (mas morre se chegar a um valor negativo igual à metade dos PV máximos).",
    ],
    [
      "colecionador-vigor-monstruoso",
      "Vigor Monstruoso",
      { power: "colecionador-forma-monstruosa" },
      "Ao usar Forma Selvagem, para cada 1 PM gasto nessa habilidade você recebe 3 PV temporários.",
    ],
  ],
};
