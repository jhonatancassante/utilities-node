import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Mestre Cozinheiro (Heróis de Arton, pp. 187–189). Texto parafraseado.
export const masterChef: DistinctionSource = {
  id: "master-chef",
  name: "Mestre Cozinheiro",
  sourcePage: 187,
  summary:
    "Chef aventureiro da culinária fantástica, que cozinha com ingredientes monstruosos para dar bônus e benefícios ao grupo.",
  admission:
    "O candidato deve cozinhar muito bem e conhecer a anatomia de várias criaturas. Explora pelo menos três masmorras, abate pelo menos seis monstros diferentes e cozinha refeições com suas partes. Adquire uma cópia do Tomo Divino de Deauvorimm (compra clandestina, achado em masmorra ou roubo). Por fim, faz um banquete só com ingredientes fantásticos (nada mundano, nem sal ou farinha) para ao menos cinco pessoas; se todos acharem a refeição deliciosa, ficarem satisfeitos e sem problemas estomacais, ele é um mestre cozinheiro.",
  mark: {
    id: "pet-pan",
    name: "Panela de Estimação",
    description:
      "Você recebe uma arma ou escudo com o qual seja proficiente, que pode ser usado como instrumentos de cozinheiro e fornece +2 em Ofício (cozinheiro). Se o perder, pode comprar ou produzir outro com 1 dia e T$ 100.",
    effects: {},
  },
  powers: [
    [
      "mestre-cozinheiro-tudo-que-ha-de-bom",
      "Tudo que Há de Bom",
      { power: "foco-em-pericia" },
      "Você pode coletar e usar ingredientes monstruosos em seus pratos. Ao fabricar um prato especial, pode adicionar 1 ingrediente monstruoso à receita, +1 ingrediente diferente para cada dois outros poderes da distinção. Encontrar um ingrediente exige 1 dia de trabalho e teste de Ofício (cozinheiro) contra CD 20 (+1 ingrediente a cada 10 pontos acima da CD); cada um ocupa 0,5 espaço, e seus efeitos são cumulativos. Carne Monstruosa: +5 PV temporários por poder da distinção. Ervas Aromáticas: +1d4 em teste de Misticismo, Ofício, Percepção ou Vontade até o fim do dia (dado sobe um passo por outro poder). Especiarias Picantes: +1d4 em Acrobacia, Atletismo, Iniciativa ou Reflexos até o fim do dia (idem). Núcleo de Temperatura: bônus numéricos e em dados do prato +1. Raízes Curativas: +1d4 em um teste de resistência (idem). Sal Azul: +1 PM temporário, +1 por outro poder. Exige Foco em Perícia (Ofício [cozinheiro]).",
    ],
    [
      "mestre-cozinheiro-a-moda-da-casa",
      "À Moda da Casa",
      { power: "mestre-cozinheiro-tudo-que-ha-de-bom" },
      "Você pode preparar pratos especiais que combinam os efeitos de dois pratos diferentes, no mesmo tempo de um prato normal, consumindo os ingredientes de ambos e usando a maior CD para fabricar. Quando uma receita pedir um ingrediente específico, você pode substituí-lo por um ingrediente monstruoso.",
    ],
    [
      "mestre-cozinheiro-banquete-de-aventureiros",
      "Banquete de Aventureiros",
      { distinctionPowers: 3, distinctionId: "master-chef" },
      "Uma vez por tempo entre aventuras, você pode gastar ingredientes monstruosos em quantidade igual ao seu total de poderes da distinção para preparar um banquete para o grupo. Os participantes recebem, na próxima aventura, dados de auxílio (d6) em quantidade igual aos ingredientes gastos; ao fazer um teste de perícia, podem gastar 1 dado e somar o resultado. Se 3 ou mais ingredientes diferentes forem usados, os dados são d8.",
    ],
    [
      "mestre-cozinheiro-guardar-num-potinho",
      "Guardar num Potinho",
      { power: "mestre-cozinheiro-a-moda-da-casa" },
      "Ao preparar um prato especial, você pode gastar 1 ingrediente monstruoso adicional. Se fizer isso, ao fim da refeição pode embalar os restos como um lanche, consumido com ação padrão e que fornece os mesmos benefícios do prato. Lanches duram 1 dia por poder da distinção.",
    ],
    [
      "mestre-cozinheiro-mise-en-place",
      "Mise en Place",
      { power: "mestre-cozinheiro-tudo-que-ha-de-bom" },
      "Você pode usar Ofício (cozinheiro) para identificar criaturas (exceto construtos e mortos-vivos) e para extrair itens de criaturas mortas. Ao passar no teste para extrair itens consumíveis, extrai 1 item adicional para cada 10 pontos pelos quais o resultado supera a CD.",
    ],
  ],
};
