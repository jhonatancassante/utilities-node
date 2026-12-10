import { SOURCE_HEROES_OF_ARTON } from "../../sources.js";

// Magias de Heróis de Arton (cap. 3, a partir da p. 252), com o texto
// parafraseado. `types` indica as listas em que a magia aparece: "universal"
// vira uma entrada arcana e uma divina.
const heroesOfArtonSpellDefinitions = [
  {
    id: "conjurar-armadilha",
    name: "Conjurar Armadilha",
    types: ["arcane"],
    circle: 2,
    school: "transmutation",
    sourcePage: 252,
    execution: "completa",
    range: "curto",
    summary: "Transforma um ponto do terreno em uma armadilha de caçador.",
    target: "1 armadilha conjurada",
    duration: "permanente",
    resistance: null,
    description:
      "Você modifica o terreno ou a arquitetura de um ponto no alcance, transformando-o em uma armadilha de caçador (Tormenta20, p. 50) à sua escolha. A armadilha segue as regras normais, mas a CD para encontrá-la e para resistir a ela é a CD da magia. Ela ainda pode ser superada por meios mundanos. Depois de acionada, tenha ou não funcionado, a armadilha não se reativa: fica inerte e inofensiva, e a magia precisa ser lançada de novo.",
    enhancements: [
      {
        cost: "+1 PM",
        description:
          "Seus poderes que afetam armadilhas também afetam a armadilha criada pela magia.",
      },
      {
        cost: "+3 PM",
        description:
          "Ao lançar a magia, você escolhe qualquer número de criaturas no alcance para não serem afetadas pela armadilha. Requer 2º círculo.",
      },
      {
        cost: "+5 PM",
        description:
          "Muda a execução para padrão. A armadilha pode ser conjurada diretamente em uma área ocupada por uma criatura, acionando-a imediatamente. Requer 3º círculo.",
      },
      {
        cost: "+1 PM (Apenas Armadilheiros Mestres e Caçadores)",
        description: "Reduz o tempo de execução para movimento.",
      },
      {
        cost: "+4 PM (Apenas Armadilheiros Mestres)",
        description:
          "Em vez do efeito normal, você pode conjurar uma das suas armadilhas de armadilheiro mestre.",
      },
    ],
  },
];

export const heroesOfArtonSpells = Object.freeze(
  heroesOfArtonSpellDefinitions.flatMap(({ types, ...spell }) =>
    types.map((type) => ({
      source: SOURCE_HEROES_OF_ARTON,
      ...spell,
      type,
    })),
  ),
);
