import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Sortudo de Nimb (pp. 124–126). Texto parafraseado.
export const luckyOfNimb: DistinctionSource = {
  id: "lucky-of-nimb",
  name: "Sortudo de Nimb",
  sourcePage: 124,
  summary:
    "Aventureiro medíocre e despreocupado, favorecido pelo caos e pela pura sorte do Deus do Caos.",
  admission:
    "O candidato não pode ser bom em nada: nada de planejamento, sinergias ou “combos” (o mestre tem a palavra final) — no instante em que o jogador planejar a ficha, perde a distinção. Depois, deve vencer três desafios capazes de matar o personagem usando apenas sorte, com dados “secos”, sem modificadores nem habilidades que alterem o resultado. Por fim, o jogador faz uma aposta com o mestre: ambos rolam um d20 três vezes; se o mestre rolar mais alto duas vezes, a distinção é perdida (e o jogador pode então retreinar os poderes ou refazer a ficha); se o jogador vencer, a distinção é concedida.",
  mark: {
    id: "silly-luck",
    name: "Sorte Boba",
    description:
      "Quando usa uma habilidade que permite rolar qualquer dado novamente, você rola dois dados desse tipo e usa o melhor resultado.",
    effects: {},
  },
  powers: [
    [
      "sortudo-sorte-visitante",
      "Sorte Visitante",
      {
        all: [
          { deity: "nimb" },
          { any: [{ power: "sortudo" }, { power: "sorte-dos-loucos" }] },
        ],
      },
      "No início de cada cena, role 1d8: com um 1, até o fim da cena você pode rolar novamente qualquer teste recém-feito. A cada dois outros poderes da distinção, esse d8 diminui em um passo.",
    ],
    [
      "sortudo-bencao-de-nimb",
      "Bênção de Nimb",
      { power: "sortudo-sorte-visitante" },
      "Sempre que faz um teste ou rola um dado em tabela ou para determinar a ocorrência de um evento (como o dado de confusão das Obrigações & Restrições de Nimb), você rola duas vezes e escolhe o resultado. O mestre pode aplicar a outras rolagens de eventos aleatórios, como encontros.",
    ],
    [
      "sortudo-caminhada-descuidada",
      "Caminhada Descuidada",
      { power: "sortudo-bencao-de-nimb" },
      "Quando um ataque ou habilidade causa dano a você, gaste 2 PM e faça Vontade com CD igual ao teste de ataque ou à CD da habilidade: se passar, não sofre o dano; se passar por 10 ou mais, uma criatura à sua escolha dentro do alcance sofre o dano.",
    ],
    [
      "sortudo-sorte-e-o-que-se-faz",
      "Sorte é o Que Se Faz",
      { power: "sortudo-bencao-de-nimb" },
      "Uma vez por rodada, quando uma criatura em alcance curto faz um teste de perícia, você pode gastar 3 PM para influenciar a sorte dela: role 1d20 e você pode trocar os resultados das duas rolagens (ela usa o seu d20 e você fica com o dela, podendo usá-lo até o fim da cena em um de seus testes de perícia). Uma vez por teste de perícia por criatura na cena.",
    ],
    [
      "sortudo-cinquenta-cinquenta",
      "50/50",
      { power: "sortudo-sorte-e-o-que-se-faz" },
      "Com 5 PM e ação de movimento, você gera uma aura de 9m de raio de sorte e azar absolutos (sustentada): todos os testes nela são resolvidos com 1d2 (1 é falha, 2 é sucesso). Sempre que um teste na aura é sucesso você recupera 2 PM; sempre que é falha, perde 2 PM.",
    ],
    [
      "sortudo-olha-so-quem-diria",
      "Olha Só, Quem Diria?",
      { power: "sortudo-cinquenta-cinquenta" },
      "Uma vez por cena, com ação completa e 6 PM, faça surgir um item mágico menor à sua escolha (nunca únicos ou artefatos) em um espaço livre em alcance curto. Ele some no fim da cena ou se passar ao controle de outra pessoa, e seus benefícios desaparecem.",
    ],
  ],
};
