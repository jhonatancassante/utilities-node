import type { Requirement } from "@/features/character-sheet/lib/rules/choices.ts";
import type { Power } from "./general-powers.ts";
import { SOURCE_BASE_BOOK } from "./sources.ts";
import { heroesTormentaPowers } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/general-powers/index.ts";

const tormentaPowerDescriptions: Record<string, string> = {
  "anatomia-insana":
    "Concede 25% de chance de ignorar o dano adicional de acertos críticos ou ataques furtivos. A chance aumenta em mais 25% para cada dois outros poderes da Tormenta.",
  "legiao-aberrante":
    "Seu corpo se transforma em uma massa de insetos rubros. Você pode atravessar espaços por onde passe uma moeda, mas eles contam como terreno difícil. Recebe +1 em testes contra manobras de combate e em testes de resistência contra efeitos que tenham você como alvo, exceto efeitos de área. Esse bônus aumenta em +1 para cada dois outros poderes da Tormenta. Exige Anatomia Insana e três outros poderes da Tormenta.",
  antenas:
    "Concede +1 em Iniciativa, Percepção e Vontade. O bônus aumenta em +1 para cada dois outros poderes da Tormenta.",
  "armamento-aberrante":
    "Como ação de movimento e gastando 1 PM, cria uma arma orgânica corpo a corpo ou de arremesso com a qual seja proficiente. O dano aumenta um passo para cada dois outros poderes da Tormenta; a arma dura até o fim da cena e então se desfaz. Exige outro poder da Tormenta.",
  "articulacoes-flexiveis":
    "Concede +1 em Acrobacia, Furtividade e Reflexos. O bônus aumenta em +1 para cada dois outros poderes da Tormenta.",
  "asas-insetoides":
    "Ao gastar 1 PM, recebe deslocamento de voo de 9 metros até o fim do turno. O deslocamento aumenta em 1,5 metro para cada outro poder da Tormenta. Exige quatro outros poderes da Tormenta.",
  carapaca:
    "Placas quitinosas recobrem sua pele e concedem +1 na Defesa. O bônus aumenta em +1 para cada dois outros poderes da Tormenta.",
  "corpo-aberrante":
    "Crostas rubras tornam seus ataques desarmados mais danosos: aumentam o dano em um passo, mais um passo para cada quatro outros poderes da Tormenta. Exige outro poder da Tormenta.",
  "cuspir-enxame":
    "Como ação completa e gastando 2 PM, cria um enxame rubro em um ponto em alcance curto, com duração sustentada. Ele ocupa espaço Médio, atravessa espaços de criaturas, pode ser movido 9 metros com ação de movimento e causa 2d6 de dano de ácido no fim do seu turno a criaturas em seu espaço. Cada dois outros poderes da Tormenta permitem gastar +1 PM ao conjurá-lo para acrescentar +1d6 de dano.",
  "dentes-afiados":
    "Concede uma mordida natural que causa 1d4 de dano de corte, crítico x2. Uma vez por rodada, ao agredir com outra arma, permite gastar 1 PM para fazer um ataque corpo a corpo adicional com a mordida.",
  "larva-explosiva":
    "Se uma criatura ferida por sua mordida nesta cena for reduzida a 0 PV ou menos, ela morre e explode em uma chuva corrosiva, causando 4d4 de dano de ácido às criaturas adjacentes. O dano aumenta em 2d4 para cada dois outros poderes da Tormenta. Você é imune a esse dano. Exige Dentes Afiados.",
  "desprezar-a-realidade":
    "Ao gastar 2 PM, permanece parcialmente fora da realidade até o início do próximo turno: ignora terreno difícil e efeitos usados contra você têm 20% de chance de falha. A chance aumenta 5% para cada dois outros poderes da Tormenta, até 50%. Exige quatro outros poderes da Tormenta.",
  "empunhadura-rubra":
    "Ao gastar 1 PM, cobre as mãos com carapaça rubra e recebe +1 em Luta até o fim da cena. O bônus aumenta em +1 para cada dois outros poderes da Tormenta.",
  "fome-de-mana":
    "Quando passa em um teste de resistência contra uma habilidade mágica inimiga, recebe 1 PM temporário cumulativo. O total de PM temporários obtidos por cena não pode superar a quantidade de poderes da Tormenta que possui.",
  "maos-membranosas":
    "Concede +1 em Atletismo, Fortitude e testes de agarrar. O bônus aumenta em +1 para cada dois outros poderes da Tormenta.",
  "membros-estendidos":
    "Aumenta em 1,5 metro o alcance natural de seus ataques corpo a corpo. O alcance aumenta em mais 1,5 metro para cada quatro outros poderes da Tormenta.",
  "membros-extras":
    "Concede duas patas insetoides naturais. Uma vez por rodada, ao agredir com outra arma, permite gastar 2 PM para fazer um ataque adicional com cada pata, causando 1d4 de dano de corte, crítico x2. Com Ambidestria ou Estilo de Duas Armas, pode empunhar armas leves nas patas, mas ainda paga 2 PM e sofre –2 nos ataques. Exige quatro outros poderes da Tormenta.",
  "mente-aberrante":
    "Concede resistência +1 contra efeitos mentais. Quando uma criatura força você a fazer um teste de Vontade contra uma habilidade, ela sofre 1d6 de dano psíquico. Para cada dois outros poderes da Tormenta, a resistência aumenta em +1 e o dano em +1d6.",
  "olhos-vermelhos":
    "Concede visão no escuro e +1 em Intimidação. O bônus em Intimidação aumenta em +1 para cada dois outros poderes da Tormenta.",
  "pele-corrompida":
    "Concede redução de dano 2 contra ácido, eletricidade, fogo, frio, luz e trevas. A redução aumenta em +2 para cada dois outros poderes da Tormenta.",
  "sangue-acido":
    "Quando sofre dano de um ataque corpo a corpo, o atacante recebe 1 ponto de dano de ácido por poder da Tormenta que você possui.",
  "visco-rubro":
    "Ao gastar 1 PM, expele uma substância corrosiva e recebe +1 nas rolagens de dano corpo a corpo até o fim da cena. O bônus aumenta em +1 para cada dois outros poderes da Tormenta.",
};

const entries: [
  id: string,
  name: string,
  minimumPowers: number,
  additionalRequirement?: Requirement,
][] = [
  ["anatomia-insana", "Anatomia Insana", 0],
  ["legiao-aberrante", "Legião Aberrante", 4, { power: "anatomia-insana" }],
  ["antenas", "Antenas", 0],
  ["armamento-aberrante", "Armamento Aberrante", 1],
  ["articulacoes-flexiveis", "Articulações Flexíveis", 0],
  ["asas-insetoides", "Asas Insetoides", 4],
  ["carapaca", "Carapaça", 0],
  ["corpo-aberrante", "Corpo Aberrante", 1],
  ["cuspir-enxame", "Cuspir Enxame", 0],
  ["dentes-afiados", "Dentes Afiados", 0],
  ["larva-explosiva", "Larva Explosiva", 0, { power: "dentes-afiados" }],
  ["desprezar-a-realidade", "Desprezar a Realidade", 4],
  ["empunhadura-rubra", "Empunhadura Rubra", 0],
  ["fome-de-mana", "Fome de Mana", 0],
  ["maos-membranosas", "Mãos Membranosas", 0],
  ["membros-estendidos", "Membros Estendidos", 0],
  ["membros-extras", "Membros Extras", 4],
  ["mente-aberrante", "Mente Aberrante", 0],
  ["olhos-vermelhos", "Olhos Vermelhos", 0],
  ["pele-corrompida", "Pele Corrompida", 0],
  ["sangue-acido", "Sangue Ácido", 0],
  ["visco-rubro", "Visco Rubro", 0],
];

export const tormentaPowers: Readonly<Record<string, Power>> = Object.freeze({
  ...Object.fromEntries(
    entries.map(([id, name, minimumPowers, additionalRequirement]) => [
      id,
      {
        id,
        name,
        source: SOURCE_BASE_BOOK,
        category: "tormenta",
        // Todo poder da lista tem descrição.
        description: tormentaPowerDescriptions[id]!,
        requirements: additionalRequirement
          ? {
              all: [
                ...(minimumPowers ? [{ minPowers: minimumPowers }] : []),
                additionalRequirement,
              ],
            }
          : minimumPowers
            ? { minPowers: minimumPowers }
            : {},
      },
    ]),
  ),
  ...heroesTormentaPowers,
});
