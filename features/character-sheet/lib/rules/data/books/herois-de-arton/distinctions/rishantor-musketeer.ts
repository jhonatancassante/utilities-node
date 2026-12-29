import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Mosqueteiro de Rishantor (Heróis de Arton, pp. 196–198). Texto parafraseado.
export const rishantorMusketeer: DistinctionSource = {
  id: "rishantor-musketeer",
  name: "Mosqueteiro de Rishantor",
  sourcePage: 196,
  summary:
    "Guarda honesto do Palácio Rishantor, em Ahlen, que recusa subornos e ordens ilegais e defende os inocentes com esgrima galante.",
  admission:
    "O candidato se apresenta ao palácio e requisita treinamento e serviço no batalhão, enfrentando mentiras e armadilhas de quem despreza os Mosqueteiros. Nos alojamentos, passa por sabatinas e questionários de ética, e agentes investigam sua reputação (só histórico exemplar é aceito). Segue-se o treinamento: meses de serviço como guarda, exercícios, esgrima e história do batalhão, com testes de honra, enquanto guardas e nobres tentam corrompê-lo (quem for descoberto em conluio com eles é expulso). No fim, duela contra três Mosqueteiros experientes, avaliando sua coragem diante de um desafio impossível, e faz o juramento.",
  mark: {
    id: "royal-equipment",
    name: "Equipamento Real",
    description:
      "Você recebe um tabardo, um florete ou rapieira e um chapéu emplumado. Enquanto os usa, recebe +1 em Diplomacia, testes de ataque, rolagens de dano e Defesa. Você não pode ser devoto de divindades capazes de canalizar energia negativa e deve seguir algum código de conduta (como Código de Honra). Se o violar, além das consequências normais, não pode usar seus poderes de mosqueteiro até recuperar seus PM.",
  },
  powers: [
    [
      "mosqueteiro-mestre-esgrimista",
      "Mestre Esgrimista",
      {
        all: [
          { proficiency: "martial-weapons" },
          { power: "estilo-de-uma-arma" },
        ],
      },
      "Seu multiplicador de crítico com florete e rapieira aumenta em +1. Quando faz um ataque com uma dessas armas, você pode gastar 1 PM para rolar dois dados e usar o melhor resultado.",
    ],
    [
      "mosqueteiro-heroismo-galante",
      "Heroísmo Galante",
      {
        all: [
          { trainedSkill: "reflexes" },
          { power: "mosqueteiro-mestre-esgrimista" },
        ],
      },
      "Quando um aliado adjacente é alvo de um ataque, você pode gastar 1 PM para se tornar o alvo do ataque, que é resolvido normalmente. Se tiver todos os poderes da distinção, quando um aliado em alcance curto é alvo de um ataque, pode gastar 3 PM para se deslocar até um espaço adjacente a ele e ao atacante (com caminho desimpedido) e se tornar o alvo. Uma vez por rodada; exige liberdade de movimentos (não funciona com armadura pesada ou imóvel).",
    ],
    [
      "mosqueteiro-um-por-todos",
      "Um por Todos",
      { power: "mosqueteiro-mestre-esgrimista" },
      "Quando faz um teste para ajudar (exceto para ataques), o bônus que você fornece aumenta em +2. Além disso, uma vez por rodada, quando acerta um ataque de florete ou rapieira em um inimigo, pode usar o resultado como um teste para ajudar o ataque de um aliado contra esse inimigo até a próxima rodada.",
    ],
    [
      "mosqueteiro-todos-por-um",
      "Todos Por Um",
      {
        all: [
          { classFeature: "duel-2" },
          { power: "mosqueteiro-um-por-todos" },
        ],
      },
      "Quando você usa Duelo, pode gastar +1 PM para cada aliado à sua escolha em alcance curto (limitado pelo seu Carisma). Os aliados escolhidos também recebem os benefícios de Duelo contra o alvo (mas os perdem se atacarem outro oponente).",
    ],
    [
      "mosqueteiro-valentia",
      "Valentia",
      {
        all: [
          { power: "mosqueteiro-mestre-esgrimista" },
          { distinctionPowers: 3, distinctionId: "rishantor-musketeer" },
        ],
      },
      "Você pode lançar Heroísmo, mas apenas sobre si mesmo. Não é uma habilidade mágica: provém de sua galanteria, panache e ousadia altaneira (magia simulada).",
    ],
  ],
};
