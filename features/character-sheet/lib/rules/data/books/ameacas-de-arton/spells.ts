import type {
  Spell,
  SpellDefinition,
} from "@/features/character-sheet/lib/rules/data/spells/index.ts";
import { SOURCE_THREATS_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.ts";

// Novas magias de Ameaças de Arton (pp. 404–405 do livro), com o texto
// parafraseado. `types` indica as listas em que a magia aparece: "universal"
// vira uma entrada arcana e uma divina.
const threatsOfArtonSpellDefinitions: SpellDefinition[] = [
  {
    id: "acoite-flamejante",
    name: "Açoite Flamejante",
    types: ["arcane"],
    circle: 1,
    school: "conjuration",
    sourcePage: 404,
    execution: "padrão",
    range: "pessoal",
    summary:
      "Cria um açoite de chamas em sua mão, que fere e incendeia criaturas à distância.",
    effect: "açoite de chamas criado em sua mão",
    target: null,
    duration: "sustentada",
    resistance: "Reflexos reduz parcial",
    description:
      "Um açoite de fogo surge em uma de suas mãos, que fica ocupada enquanto a magia durar (a mão precisa estar livre para empunhar uma arma). Com uma ação padrão, você causa 2d6 pontos de dano de fogo com o açoite a uma criatura em alcance curto, deixando-a em chamas e enredada enquanto estiver em chamas dessa forma. Passar na resistência reduz o dano à metade e evita as chamas.",
    enhancements: [
      { cost: "+2 PM", description: "Muda a execução para movimento." },
      {
        cost: "+2 PM",
        description: "Muda o dano para 4d6. Requer 2º círculo.",
      },
      {
        cost: "+5 PM",
        description: "Muda o dano para 6d6. Requer 3º círculo.",
      },
    ],
  },
  {
    id: "dardo-gelido",
    name: "Dardo Gélido",
    types: ["arcane"],
    circle: 1,
    school: "evocation",
    sourcePage: 404,
    execution: "padrão",
    range: "curto",
    summary: "Dispara um dardo de gelo que fere e deixa o alvo lento.",
    area: null,
    target: "1 criatura",
    duration: "instantânea",
    resistance: "Fortitude parcial",
    description:
      "Você dispara um dardo de gelo contra o alvo, que sofre 2d6 pontos de dano de frio e fica lento por 1 rodada. Passar no teste de resistência reduz o dano à metade e evita a condição.",
    enhancements: [
      { cost: "+1 PM", description: "Aumenta o dano em +1d6." },
      {
        cost: "+1 PM",
        description:
          "Aumenta o número de alvos em +1 (total de alvos limitado pelo círculo máximo de magia que você pode lançar).",
      },
    ],
  },
  {
    id: "invocar-fagulha-elemental",
    name: "Invocar Fagulha Elemental",
    types: ["arcane"],
    circle: 2,
    school: "conjuration",
    sourcePage: 404,
    execution: "completa",
    range: "curto",
    summary:
      "Transforma uma porção de elemento inerte em um pequeno familiar elemental.",
    effect: "familiar elemental",
    target: null,
    duration: "sustentada",
    resistance: null,
    description:
      "Você transforma uma porção de um elemento inerte em uma criatura elemental Pequena do tipo do elemento alvo (por exemplo, um copo de água vira um elemental da água); podem ser elementais do ar, da água, do fogo e da terra. O elemental obedece a seus comandos e funciona como um familiar comum (Tormenta20, p. 38) ou elemental. Ele auxilia apenas você e não conta em seu limite de parceiros.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Além do normal, o elemental fornece redução 10 contra o dano correspondente a seu tipo.",
      },
      {
        cost: "+2 PM",
        description:
          "Em vez do normal, o elemental recebe a habilidade de dois familiares, um comum e um elemental.",
      },
    ],
  },
  {
    id: "jato-corrosivo",
    name: "Jato Corrosivo",
    types: ["arcane"],
    circle: 1,
    school: "evocation",
    sourcePage: 404,
    execution: "padrão",
    range: "pessoal",
    summary: "Dispara um jato de ácido em linha que fere criaturas e objetos.",
    area: "linha de 9 m",
    target: null,
    duration: "instantânea",
    resistance: "Reflexos reduz à metade",
    description:
      "Você dispara um jato que causa 2d6 pontos de dano de ácido às criaturas na área. Contra construtos e objetos soltos, a magia causa +1 ponto de dano por dado.",
    enhancements: [
      { cost: "+1 PM", description: "Aumenta o dano em +1d6." },
      {
        cost: "+1 PM",
        description:
          "Muda a resistência para Reflexos parcial: se passar, a criatura reduz o dano à metade; se falhar, fica vulnerável.",
      },
    ],
  },
  {
    id: "katana-celestial",
    name: "Katana Celestial",
    types: ["divine"],
    circle: 5,
    school: "evocation",
    sourcePage: 404,
    execution: "padrão",
    range: "pessoal",
    summary:
      "Um golpe vindo dos céus risca o campo de batalha com dano de luz e cegueira.",
    area: "linha de 60 m ou duas linhas de 30 m",
    target: null,
    duration: "instantânea",
    resistance: "Reflexos parcial",
    description:
      "Um golpe vindo dos céus risca o campo de batalha. Se escolher duas linhas, cada uma deve seguir em uma direção diferente, formando um corte em “V”. Criaturas na área sofrem 12d8 pontos de dano de luz (ou 12d12, se forem mortos-vivos) e ficam cegas e surdas até o fim da cena (Reflexos reduz à metade e evita as condições).",
    enhancements: [
      {
        cost: "+3 PM",
        description: "Aumenta o dano em +2d8 (ou +2d12 contra mortos-vivos).",
      },
      {
        cost: "+6 PM",
        description:
          "Muda a área para uma linha de 120 m ou quatro linhas de 30 m em direções opostas, formando um “X”.",
      },
    ],
  },
  {
    id: "momento-de-tormenta",
    name: "Momento de Tormenta",
    types: ["arcane", "divine"],
    circle: 2,
    school: "conjuration",
    sourcePage: 405,
    execution: "completa",
    range: "pessoal",
    summary:
      "Uma nuvem rubra da Tormenta paira sobre você e libera fenômenos devastadores.",
    area: "cubo de 30 m",
    target: null,
    duration: "sustentada",
    resistance: "veja texto",
    description:
      "Uma nuvem rubra surge acima do conjurador. Uma vez por turno, você pode gastar uma ação de movimento para fazê-la manifestar um fenômeno: chuva ácida (6d4 de dano de ácido a todos na área), neblina venenosa (2d12 PV por veneno; Fortitude evita), raios escarlates (até 6 inimigos aleatórios sofrem 6d8 de dano de eletricidade; Reflexos reduz à metade) ou pesadelos reais (4d6 de dano psíquico e perda de 1d4 PM; Vontade reduz o dano à metade e evita a perda de PM). Só pode ser aprendida e lançada por conjuradores que já tenham observado uma área de Tormenta; sua divulgação é proibida e seu uso só é permitido em áreas controladas (como a Academia Arcana), pois usá-la em qualquer outro ponto do Reinado é crime.",
    enhancements: [
      {
        cost: "+3 PM",
        description: "Aumenta o dano em +1 dado do mesmo tipo.",
      },
      {
        cost: "+5 PM",
        description:
          "Além do normal, criaturas na área ficam alquebradas enquanto permanecerem nela.",
      },
      {
        cost: "+5 PM (apenas devotos de Aharadak)",
        description: "Muda a área para um círculo de 1 km de raio.",
      },
    ],
  },
  {
    id: "transformacao-em-dragao",
    name: "Transformação em Dragão",
    types: ["arcane"],
    circle: 4,
    school: "transmutation",
    sourcePage: 405,
    execution: "completa",
    range: "pessoal",
    summary:
      "Transforma o conjurador em uma criatura dracônica, com atributos, Defesa e sopro.",
    area: null,
    target: "você",
    duration: "sustentada",
    resistance: null,
    description:
      "Invoca o poder de um dragão: você recebe +2 em Força, Constituição, Inteligência e Carisma (sem PV, PM ou perícias adicionais), +5 na Defesa e redução 30 contra o elemento do sopro do dragão cujo componente material você usou. Uma vez por rodada, gaste uma ação padrão para exalar um sopro que causa 8d6+8 de dano do elemento em um cone de 9 m (Reflexos reduz à metade). Componente material: uma peça de couro de dragão ou uma escama de dragão no valor de T$ 1.000.",
    enhancements: [
      {
        cost: "+2 PM",
        description: "Aumenta o dano do sopro em +1d6+1.",
      },
      {
        cost: "+2 PM",
        description: "Aumenta o bônus na Defesa em +1.",
      },
      {
        cost: "+6 PM",
        description:
          "Além do normal, asas de couro brotam de suas costas e você recebe deslocamento de voo 18 m.",
      },
      {
        cost: "+3 PM",
        description:
          "Você recebe uma arma natural de mordida (1d6, crítico x2, corte). Uma vez por rodada, ao agredir com outra arma, gaste 1 PM para um ataque corpo a corpo extra com a mordida. Se já possuir mordida, em vez disso seu dano aumenta em dois passos.",
      },
      {
        cost: "+3 PM",
        description: "O bônus em atributos se torna +4.",
      },
    ],
  },
];

export const threatsOfArtonSpells: readonly Spell[] = Object.freeze(
  threatsOfArtonSpellDefinitions.flatMap(({ types, ...spell }) =>
    types.map((type) => ({
      source: SOURCE_THREATS_OF_ARTON,
      ...spell,
      type,
    })),
  ),
);
