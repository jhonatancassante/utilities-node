import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Escapista Magnífico (Heróis de Arton, pp. 160–162). Texto parafraseado.
export const magnificentEscapist: DistinctionSource = {
  id: "magnificent-escapist",
  name: "Escapista Magnífico",
  sourcePage: 160,
  summary:
    "Espião e infiltrador supremo, treinado pela Guilda sem Nome para agir à vista de todos sem ser notado.",
  admission:
    "O candidato não escolhe ser treinado: é escolhido pela Guilda sem Nome, sociedade secreta de Valkaria. Precisa de um “defeito” evidente que o torne comum e discreto (ferimento permanente, categoria de idade como criança ou velho, algo incômodo como roupa com guizos). Se aceitar, passa ao menos seis meses (divisíveis) na sede da Guilda, com possível pagamento em dinheiro ou serviços, e jamais revela o treinamento a ninguém, nem aos companheiros de grupo.",
  mark: {
    id: "secret-advantage",
    name: "Vantagem Secreta",
    description:
      "Escolha uma de suas fontes de penalidades (como uma habilidade racial, um poder da Tormenta ou uma complicação). Você não sofre as penalidades da fonte escolhida.",
    effects: {},
  },
  powers: [
    [
      "escapista-nao-ha-ninguem-aqui",
      "Não Há Ninguém Aqui",
      {
        all: [{ power: "aparencia-inofensiva" }, { power: "escapist" }],
      },
      "Você pode gastar 2 PM para se esconder mesmo sem camuflagem ou cobertura disponível. Se tiver Camuflagem, a penalidade em Furtividade para se esconder ao realizar uma ação chamativa é reduzida à metade (aplicado depois de outras reduções).",
    ],
    [
      "escapista-aparencia-insignificante",
      "Aparência Insignificante",
      { power: "escapista-nao-ha-ninguem-aqui" },
      "Você soma seu total de poderes da distinção na CD para resistir ao seu poder Aparência Inofensiva. Além disso, a cada cena, pode usar esse poder uma vez contra cada inimigo (em vez de apenas uma vez).",
    ],
    [
      "escapista-fujao",
      "Fujão",
      {
        all: [
          { trainedSkill: "acrobatics" },
          { power: "escapista-nao-ha-ninguem-aqui" },
        ],
      },
      "Quando é atingido por um ataque ou efeito que exija teste de resistência, você pode gastar 2 PM para fazer uma pirueta defensiva: faça um teste de Acrobacia e use o resultado no lugar da sua Defesa contra esse ataque, ou do teste de resistência contra o efeito.",
    ],
    [
      "escapista-mao-leve",
      "Mão Leve",
      { power: "escapista-nao-ha-ninguem-aqui" },
      "Quando faz a manobra desarmar, você pode gastar 2 PM para substituir o teste de Luta por Ladinagem. Se vencer a manobra e tiver ao menos uma mão livre, pode ficar com o item.",
    ],
    [
      "escapista-peguei-um-bobo",
      "Peguei um Bobo",
      { power: "escapista-aparencia-insignificante" },
      "Você pode gastar uma ação padrão e 2 PM para gerar o efeito da magia Comando (CD Carisma, +1 para cada dois outros poderes da distinção), ignorando a restrição de tipo de criatura. Não é um efeito de encantamento ou mental, nem habilidade mágica: provém da sua capacidade de enganar (magia simulada).",
    ],
  ],
};
