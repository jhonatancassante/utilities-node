import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Dançarina de Marah (pp. 82–84). Texto parafraseado.
export const dancerOfMarah: DistinctionSource = {
  id: "dancer-of-marah",
  name: "Dançarina de Marah",
  sourcePage: 82,
  summary:
    "Artista sagrada de Marah que pacifica conflitos com a dança e transforma a agressividade do mundo em vigor.",
  admission:
    "Ser devoto de Marah e ser descoberto por uma dançarina experiente ou procurar um convento. Passar no teste do convento (dançar para uma banca mudando de estilo, prova de cultura sobre arte e religião, sabatina sobre os preceitos de Marah e prova de resistência em posições difíceis), viver uma estação inteira em treinamento, resolver um conflito significativo com uma apresentação de dança e, por fim, apresentar uma coreografia autoral sobre o conflito; a nota da banca decide a aprovação.",
  mark: {
    id: "grace-of-marah",
    name: "Graça de Marah",
    description:
      "Você soma sua Sabedoria em Atuação e pode substituir testes de Diplomacia por testes de Atuação.",
    effects: { skillAttributeBonuses: { performance: "wisdom" } },
  },
  powers: [
    [
      "marah-transe-dancante",
      "Transe Dançante",
      {
        all: [
          { deity: "marah" },
          { power: "foco-em-pericia" },
          { minGrantedPowers: 2 },
        ],
      },
      "Por 3 PM você entra em um transe que gera uma aura de 9m de raio; para mantê-lo, a cada turno precisa se deslocar ao menos 6m sem repetir quadrados. Você e os aliados na aura têm uma ação de movimento adicional por turno e +2 em resistência e Defesa; o bônus aumenta em +1 para cada dois outros poderes da distinção. Exige Foco em Perícia (Atuação).",
    ],
    [
      "marah-contrapasso-do-espirito",
      "Contrapasso do Espírito",
      { power: "marah-transe-dancante" },
      "Em Transe Dançante, no início de cada turno seu, você e os aliados na aura recebem PV temporários iguais a 5 + seu Carisma.",
    ],
    [
      "marah-danca-hipnotica",
      "Dança Hipnótica",
      {
        all: [{ power: "marah-extase-da-dancarina" }, { minGrantedPowers: 3 }],
      },
      "Em Transe Dançante, no início de cada turno seu, a atitude de cada inimigo na aura melhora em um passo (uma vez por cena) e ele fica fascinado (Vontade CD Car evita, com imunidade até o fim da cena).",
    ],
    [
      "marah-extase-da-dancarina",
      "Êxtase da Dançarina",
      { power: "marah-transe-dancante" },
      "Em Transe Dançante, você soma o bônus do transe na CD dos testes de Vontade de suas habilidades contra criaturas na aura.",
    ],
    [
      "marah-no-ritmo-da-magia",
      "No Ritmo da Magia",
      { power: "marah-transe-dancante" },
      "Em Transe Dançante, você pode lançar a magia Salto Dimensional; se já a conhece, o custo dela diminui em –1 PM durante o transe.",
    ],
  ],
};
