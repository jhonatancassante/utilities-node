import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Exegeta do Akzath (pp. 88–91). Texto parafraseado.
// Os conceitos formam um círculo (veja a ilustração da p. 91): a roda externa
// segue a ordem abaixo, em sentido horário a partir de Vida; cada conceito da
// roda interna depende de um da externa.
export const akzathOuterConcepts: [
  id: string,
  name: string,
  description: string,
][] = [
  [
    "life",
    "Vida",
    "Quando você ou um aliado em alcance curto morre, gaste 3 PM para manter a criatura viva por mais 1 rodada; ela sofre os demais efeitos do evento e morre na rodada seguinte, a menos que sejam revertidos ou dissipados. Funciona mesmo inconsciente.",
  ],
  [
    "ignorance",
    "Ignorância",
    "Quando uma criatura em alcance curto faz um teste de perícia ou usa habilidade com CD, gaste 3 PM para impor –5 nesse teste ou CD (só para esse uso).",
  ],
  [
    "change",
    "Mudança",
    "Você pode rezar uma Missa especial: cada participante escolhe uma característica que usa um atributo-chave (Defesa, habilidade, perícia ou dano de item) e troca esse atributo por outro à escolha durante a duração da Missa.",
  ],
  [
    "end",
    "Fim",
    "Com ação completa e 5 PM, encerra a cena atual e inicia uma nova: encerra efeitos de duração de cena ou até 10 minutos e renova habilidades limitadas por cena; a iniciativa é rolada de novo. Não afeta eventos narrativos nem pode ser usada em cena iniciada por ela.",
  ],
  [
    "death",
    "Morte",
    "Ao passar em Constituição para remover sangramento, recupera 1d8 PV por teste desses já feito na cena. Ao fazer um acerto crítico ou reduzir um inimigo a 0 PV, recupera 1d8 PV. O excedente vira PV temporários (acumulam até o dobro do seu nível).",
  ],
  [
    "knowledge",
    "Conhecimento",
    "Por 3 PM, escolha uma perícia que exige treinamento: até o fim da cena, você e aliados em alcance curto recebem os benefícios de ser treinados nela.",
  ],
  [
    "continuity",
    "Continuidade",
    "Uma vez por rodada, quando uma habilidade ou item de duração instantânea é usada em um alvo em alcance curto, gaste 3 PM para que o efeito se repita na rodada seguinte sobre o mesmo alvo (não repete um efeito já repetido).",
  ],
  [
    "beginning",
    "Início",
    "Por 3 PM, cria uma bolha temporal onde o tempo passa devagar, como Controlar o Tempo mas com apenas 1 turno extra. Só funciona na primeira rodada de cada cena.",
  ],
];

export const akzathInnerConcepts: [
  id: string,
  name: string,
  outerId: string,
  description: string,
][] = [
  [
    "us",
    "Nós",
    "life",
    "No início do dia, escolha aliados até o valor de sua Sabedoria: até o fim do dia, você e eles compartilham um total de PV igual à soma dos PV de cada um (dano e cura aplicados a esse total). Se o total acabar, todos sofrem os efeitos de 0 PV ou menos, cada um morrendo no próprio limite.",
  ],
  [
    "within",
    "Dentro",
    "ignorance",
    "Ao lançar uma magia de alcance pessoal, você recebe +2 PM para gastar em aprimoramentos.",
  ],
  [
    "stagnation",
    "Estagnação",
    "change",
    "Com ação padrão e 3 PM, gera um pulso em esfera de 6m em alcance médio: criaturas sob efeito de duração maior que instantânea fazem Vontade (CD Sab) ou têm esses efeitos dissipados.",
  ],
  [
    "darkness",
    "Trevas",
    "end",
    "Ao usar habilidade mágica com resistência, gaste 1 PM: alvos que falharem não podem recuperar PV por 1 rodada.",
  ],
  [
    "outside",
    "Fora",
    "death",
    "Ao usar habilidade mágica de área, gaste 1 PM para excluir da área um número de alvos igual à sua Sabedoria.",
  ],
  [
    "them",
    "Eles",
    "knowledge",
    "Inimigos em alcance curto que você perceba sofrem –2 em ataques e dano contra você (–5 se estiverem em alcance médio).",
  ],
  [
    "movement",
    "Movimento",
    "continuity",
    "Uma vez por rodada, quando uma criatura em alcance curto vai se deslocar, gaste 2 PM: ela faz Fortitude (CD Sab) ou perde a ação de movimento, e você ganha uma ação de movimento adicional no próximo turno.",
  ],
  [
    "light",
    "Luz",
    "beginning",
    "Ao rolar o resultado máximo em dado de cura ou de dano de luz, role um dado extra e some, repetindo até um limite de dados extras igual ao valor máximo do dado.",
  ],
];

export const exegeteOfAkzath: DistinctionSource = {
  id: "exegete-of-akzath",
  name: "Exegeta do Akzath",
  sourcePage: 88,
  summary:
    "Estudioso da filosofia cosmológica de Thwor, que “desloca” conceitos no círculo do Akzath e altera até o que já aconteceu.",
  admission:
    "Não há passos fixos: tudo depende de onde o candidato está no Akzath. Ele deve se aproximar de Conhecimento (afastando-se do que lhe é familiar, mergulhando em outra cultura, peregrinando ou passando por uma experiência de quase morte), ou seguir o caminho oposto, aproximando-se de Mudança (meditação em isolamento ou prisão), sem chegar perto de Ignorância. Costuma envolver “descobrir” algo no próprio passado, como escritos secretos do Ayrrak. Pode ser duyshidakk ou não; o mestre decide quando o candidato compreendeu o Akzath.",
  mark: {
    id: "understand-the-akzath",
    name: "Compreender o Akzath",
    description:
      "No início de cada cena, escolha uma perícia. Até o fim da cena, sempre que fizer um teste dessa perícia você pode gastar 1 PM para substituí-lo por um teste de Religião.",
    effects: {},
  },
  powers: [
    [
      "exegeta-circulo-externo",
      "Círculo Externo",
      { all: [{ trainedSkill: "religion" }, { deity: "thwor" }] },
      `Escolha um conceito da roda externa do Akzath e receba a habilidade relacionada. Pode escolher este poder até três vezes, para conceitos diferentes; cada escolha adicional deve ser de um conceito adjacente a outro que você já tenha. Uma vez por dia você pode alterar todos os poderes desta distinção. ${akzathOuterConcepts
        .map(([, name, text]) => `${name}: ${text}`)
        .join(" ")}`,
      {
        repeatable: true,
        optionRule: {
          kind: "akzath-outer",
          key: "conceptId",
          label: "Conceito do Círculo Externo",
          maximum: 3,
          choices: akzathOuterConcepts.map(([id, name]) => [id, name]),
        },
      },
    ],
    [
      "exegeta-circulo-interno",
      "Círculo Interno",
      { power: "exegeta-circulo-externo" },
      `Escolha um conceito da roda interna do Akzath e receba a habilidade relacionada. Pode escolher este poder até duas vezes, para conceitos diferentes, e cada conceito exige um conceito específico do Círculo Externo (indicado entre parênteses). Ao trocar os poderes do Círculo Externo, pode trocar também os do Interno. ${akzathInnerConcepts
        .map(
          ([, name, outer, text]) =>
            `${name} (exige ${akzathOuterConcepts.find(([id]) => id === outer)![1]}): ${text}`,
        )
        .join(" ")}`,
      {
        repeatable: true,
        optionRule: {
          kind: "akzath-inner",
          key: "conceptId",
          label: "Conceito do Círculo Interno",
          maximum: 2,
          choices: akzathInnerConcepts.map(([id, name]) => [id, name]),
        },
      },
    ],
  ],
};
