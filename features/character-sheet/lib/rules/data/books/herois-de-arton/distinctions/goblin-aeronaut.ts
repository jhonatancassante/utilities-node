import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Aeronauta Goblin (Heróis de Arton, pp. 106–108). Texto parafraseado.
export const goblinAeronaut: DistinctionSource = {
  id: "goblin-aeronaut",
  name: "Aeronauta Goblin",
  sourcePage: 106,
  summary:
    "Goblin inventor e piloto que dedica a vida a criar e pilotar máquinas voadoras cada vez mais ousadas.",
  admission:
    "É preciso ser goblin. O candidato constrói com as próprias mãos uma máquina voadora (um balão ou planador simples) e a testa com sucesso. Depois projeta, constrói e testa mais três máquinas, cada uma mais complexa que a anterior, e todas precisam falhar espetacularmente no teste (quedas, explosões). Por fim, cria a aeronave definitiva, reunindo as inovações das anteriores, e a pilota sem cair.",
  mark: {
    id: "aerial-combat",
    name: "Combate Aéreo",
    description:
      "Você recebe uma ação de movimento extra por rodada, que só pode ser usada para pilotar sua aeronave, e não sofre penalidades para atacar à distância ou lançar magias por estar a bordo de uma aeronave.",
    effects: {},
  },
  powers: [
    [
      "aeronauta-cabeca-nas-nuvens",
      "Cabeça nas Nuvens",
      {
        all: [
          { attribute: "intelligence", minimum: 2 },
          { trainedSkill: "craft-artisan" },
          { trainedSkill: "piloting" },
        ],
      },
      "Quando está pilotando uma aeronave, você recebe +1 em testes de perícia, rolagens de dano e na CD das suas habilidades e itens. Esse bônus aumenta em +1 para cada dois outros poderes da distinção que você possui.",
    ],
    [
      "aeronauta-engenharia-aeronautica",
      "Engenharia Aeronáutica",
      {
        all: [{ power: "aeronauta-cabeca-nas-nuvens" }, { power: "engineer" }],
      },
      "Você pode fabricar ornitópteros superiores e acoplar até duas engenhocas neles, seguindo as regras normais de engenhocas. Elas não contam em seu limite de engenhocas e não precisam ser empunhadas ou vestidas, mas só podem ser ativadas se você estiver pilotando o ornitóptero. Um ornitóptero é um veículo Grande para uma criatura Pequena e 10 espaços, com voo 15m, Defesa 15 (+ Des do piloto), RD 5 e PV iguais à metade dos do criador; fabricado com Ofício (artesão) CD 20, uma semana e T$ 300, só o criador o opera. Melhorias: Armado, Blindado (+10 Defesa), Bombardeiro, Camuflado, Dobrável, Durável, Espaçoso, Estável (+5 Pilotagem), Material Especial, Resistente (RD +5) e Veloz (voo +6m).",
    ],
    [
      "aeronauta-estou-bem-pessoal",
      "Estou Bem, Pessoal!",
      { power: "aeronauta-cabeca-nas-nuvens" },
      "Você recebe redução de fogo e impacto 5 e sofre apenas metade do dano de quedas.",
    ],
    [
      "aeronauta-manobras-defensivas",
      "Manobras Defensivas",
      {
        all: [
          { trainedSkill: "reflexes" },
          { power: "aeronauta-estou-bem-pessoal" },
        ],
      },
      "Você soma sua Inteligência na Defesa de qualquer aeronave que estiver pilotando. Além disso, quando você ou a aeronave que você está pilotando sofre dano, você pode gastar 2 PM para fazer um teste de Pilotagem e subtrair o resultado do dano sofrido.",
    ],
    [
      "aeronauta-senhor-dos-ceus",
      "Senhor dos Céus",
      { power: "aeronauta-manobras-defensivas" },
      "Uma vez por rodada, enquanto está pilotando uma aeronave, você pode gastar 3 PM para realizar uma ação padrão adicional. Pré-requisito não verificado pelo sistema: derrotar cinco aeronaves e/ou inimigos voadores enquanto pilota uma aeronave.",
    ],
  ],
};
