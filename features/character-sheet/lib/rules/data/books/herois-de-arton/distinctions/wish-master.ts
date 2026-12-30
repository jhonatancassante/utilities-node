import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Mestre dos Desejos (Heróis de Arton, pp. 190–192). Texto parafraseado.
export const wishMaster: DistinctionSource = {
  id: "wish-master",
  name: "Mestre dos Desejos",
  sourcePage: 190,
  summary:
    "Qareen que se aproxima de seu sangue de gênio, prioriza os desejos alheios e ganha lâmpada mágica e magias de desejo mais poderosas.",
  admission:
    "Só qareen. O candidato encontra três mortais que desejam muito algo que parece inatingível e realiza cada desejo por completo (sem equivalências, jogos de palavras, soluções temporárias ou trocar o desejo por algo “tão bom quanto”), sem pedir ou aceitar nada em troca. Depois, encontra um gênio verdadeiro de tipo correspondente à sua ascendência elemental e o ajuda a servir seus amos. Por fim, sozinho, descobre e realiza um desejo do próprio gênio.",
  mark: {
    id: "wish-to-serve",
    name: "Desejo de Servir",
    description:
      "A CD para resistir às magias que você lança com sua habilidade Desejos aumenta em +2.",
    effects: {},
  },
  powers: [
    [
      "mestre-desejos-o-primeiro-desejo",
      "O Primeiro Desejo",
      {
        all: [
          { races: ["qareen"] },
          { trainedSkill: "insight" },
          { trainedSkill: "mysticism" },
        ],
      },
      "A redução de custo de suas magias lançadas com a habilidade Desejos muda para –2 PM.",
    ],
    [
      "mestre-desejos-o-segundo-desejo",
      "O Segundo Desejo",
      { power: "mestre-desejos-o-primeiro-desejo" },
      "Uma vez por rodada, um aliado pode gastar uma ação livre para pedir que você lance uma magia arcana de 1º círculo que você não conheça. Até o fim do seu próximo turno, você pode lançar essa magia.",
    ],
    [
      "mestre-desejos-o-ultimo-desejo",
      "O Último Desejo",
      { power: "mestre-desejos-o-segundo-desejo" },
      "Uma vez por aventura, você pode lançar a magia Desejo sem pagar seu custo em PM (outros custos, como sacrifício de PM, continuam). Só pode usar isso em resposta a um pedido feito por um aliado desde seu último turno. Exige ter realizado três desejos grandiosos (pedidos de profundo impacto, geralmente o objetivo de uma aventura; o sistema não confere isso).",
    ],
    [
      "mestre-desejos-genio-da-lampada",
      "Gênio da Lâmpada",
      {
        all: [
          { power: "mestre-desejos-o-primeiro-desejo" },
          { spell: "refugio" },
        ],
      },
      "Você recebe uma lâmpada mágica, item Minúsculo com RD 10 e PV iguais à metade dos seus. Com a lâmpada, pode lançar Refúgio sem pagar seu custo básico. Se for reduzido a 0 PV ou menos, pode gastar 3 PM para ser transportado para dentro dela (interrompe perda de vida e dano contínuo; fica inconsciente em transe até ter ao menos 1 PV). Lá dentro recupera PV por descanso e pode receber curas lançadas sobre a lâmpada. Se a perder, cria outra com uma semana e T$ 100.",
    ],
    [
      "mestre-desejos-sempre-disponivel",
      "Sempre Disponível",
      { power: "mestre-desejos-genio-da-lampada" },
      "Você aprende e pode lançar Salto Dimensional. Se aprender novamente essa magia, seu custo diminui em –1 PM. Se um aliado empunhando sua lâmpada gastar uma ação livre para esfregá-la, até o fim do seu próximo turno você pode lançar essa magia sem pagar seu custo básico, com destino a um espaço adjacente à lâmpada.",
      { grantedSpells: ["salto-dimensional"] },
    ],
  ],
};
