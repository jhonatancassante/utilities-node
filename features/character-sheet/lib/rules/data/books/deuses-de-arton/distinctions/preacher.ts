import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Pregador (pp. 118–120). Texto parafraseado.
export const preacher: DistinctionSource = {
  id: "preacher",
  name: "Pregador",
  sourcePage: 118,
  summary:
    "Devoto sincero, mas pouco ortodoxo, que leva a palavra dos deuses a quem nunca aceitaria uma versão rígida e moralista.",
  admission:
    "O candidato abandona qualquer igreja formal durante uma estação inteira: sem recursos da ordem nem ajuda de outros devotos, vivendo como pessoas pobres ou excluídas. Nesse tempo força os limites dos dogmas do deus, descobrindo o que tecnicamente é ou não quebra de votos (e sendo punido algumas vezes). Depois encontra um grupo ou comunidade sem outro clérigo ou frade (o próprio grupo de aventureiros não conta) e atua como conselheiro espiritual, até que a maior parte aceite seu patrono como divindade principal. Por fim, deve descumprir algum dos requisitos acima, justificando que tecnicamente, ou por ótima razão, fez a coisa certa.",
  mark: {
    id: "blind-eye",
    name: "Vista Grossa",
    description:
      "Sempre que violar as Obrigações & Restrições de uma divindade que precise cumprir, você pode fazer um teste de Religião (CD 10, +5 para cada outra vez que usou este poder na mesma aventura). Se passar, não sofre nenhuma consequência pela violação.",
    effects: {},
  },
  powers: [
    [
      "pregador-sincretismo-oportuno",
      "Sincretismo Oportuno",
      {
        all: [
          { trainedSkill: "deception" },
          { trainedSkill: "religion" },
          { classFeature: "faithful-devotee" },
        ],
      },
      "Com ação padrão e 3 PM, você ora a uma divindade que não seja a sua e recebe um poder concedido dela, passando a ser considerado seu devoto para Obrigações & Restrições até o fim da cena ou até usar este poder de novo. Se violar as Obrigações & Restrições dela, perde o poder e não ganha poderes dessa divindade até o fim da aventura.",
    ],
    [
      "pregador-abusar-da-paciencia",
      "Abusar da Paciência",
      {
        all: [{ power: "pregador-esta-nas-escrituras" }, { spellCircle: 2 }],
      },
      "Você pode fazer um teste de Religião (CD 15, +5 por uso anterior no mesmo dia) para incomodar um deus em troca de poder: se passar, até o fim da cena pode lançar uma magia divina que não conheça, de qualquer círculo a que tenha acesso, pagando os custos normais. Se falhar, não usa mais este poder no dia. Exige magias divinas de 2º círculo.",
    ],
    [
      "pregador-esta-nas-escrituras",
      "Está nas Escrituras",
      { power: "pregador-sincretismo-oportuno" },
      "Ao falhar em um teste de Enganação ou Religião, você pode gastar 1 PM para repeti-lo usando a outra perícia.",
    ],
    [
      "pregador-nao-fui-eu",
      "Não Fui Eu",
      { power: "pregador-esta-nas-escrituras" },
      "Quando é alvo de ação hostil de criatura inteligente, você pode gastar 2 PM e fazer Enganação oposta à Vontade dela (+5 se ela for devota de divindade da qual você é considerado devoto). Se passar, a ação falha e a criatura perde a ação. Uma vez por criatura por cena.",
    ],
    [
      "pregador-releitura-conveniente",
      "Releitura Conveniente",
      { power: "pregador-sincretismo-oportuno" },
      "Por 1 PM, você considera uma característica de uma divindade como parte das do seu deus, à escolha: Arma Preferida, Canalizar Energia ou ser considerado devoto dele para cumprir requisitos de habilidades e itens. Dura até o fim da cena ou até usar de novo.",
    ],
    [
      "pregador-vender-indulgencias",
      "Vender Indulgências",
      { power: "pregador-sincretismo-oportuno" },
      "Quando um aliado em alcance curto faz um teste de perícia, ele pode gastar 3 PM para rolá-lo novamente; se fizer isso, você recebe 1 PM temporário cumulativo (máximo por cena igual ao total de poderes da distinção; somem no fim da cena).",
    ],
  ],
};
