import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Numeromante (pp. 112–114). Texto parafraseado.
export const numeromancer: DistinctionSource = {
  id: "numeromancer",
  name: "Numeromante",
  sourcePage: 112,
  summary:
    "Conjurador arcano que enxerga a Criação como números e equações, herdeiro dos matemáticos sar-allan.",
  admission:
    "Procurar uma das raras escolas de numeromancia (um instituto da Academia Arcana, um templo de Tanna-Toh ou os sar-allan na Cidade no Deserto) e conseguir um orientador, que só aceita quem lance magias arcanas e demonstre matemática avançada. O candidato cursa disciplinas (provas e trabalhos, de meses a anos), elabora uma tese original sobre numeromancia (muitas vezes sem o orientador) e a defende diante de uma banca, explicando e demonstrando cálculos e provas.",
  mark: {
    id: "mathemagic-for-beginners",
    name: "Matemágica para Iniciantes",
    description:
      "Sempre que lançar uma magia com custo em PM igual a um quadrado perfeito (1, 4, 9, 16, 25, 36...), o custo da sua próxima magia lançada até o fim da cena diminui em –1 PM.",
    effects: {},
  },
  powers: [
    [
      "numeromante-aplicar-constante-m",
      "Aplicar Constante M",
      {
        all: [
          { trainedSkill: "knowledge" },
          { trainedSkill: "mysticism" },
          { spellCircle: 2 },
        ],
      },
      "No início de cada cena, role 1d4 e anote o resultado: é a sua Constante M. Suas magias com teste de resistência ganham o aprimoramento +2 PM: criaturas que falhem sofrem penalidade na Defesa e em testes de resistência igual à Constante M. Exige magias arcanas de 2º círculo.",
    ],
    [
      "numeromante-correcao-do-desvio-padrao",
      "Correção do Desvio Padrão",
      { power: "numeromante-magicometria" },
      "Suas magias com efeitos baseados em dados ganham o aprimoramento +3 PM: para cada dado do efeito que rolar menos da metade do valor máximo, você pode considerar o resultado como a metade do máximo.",
    ],
    [
      "numeromante-funcao-metamagica-de-m",
      "Função Metamágica de M",
      { power: "numeromante-magicometria" },
      "Você rola 1d6 para a Constante M (em vez de 1d4). Uma vez por rodada, se um dos dados rolados para o efeito de uma habilidade mágica usada em alcance médio resultar na sua Constante M, você pode lançar uma magia como ação livre até o fim do seu próximo turno (limitado a uma magia como ação livre por rodada).",
    ],
    [
      "numeromante-magicometria",
      "Magicometria",
      { power: "numeromante-aplicar-constante-m" },
      "Quando uma habilidade mágica com efeito baseado em dados é usada em alcance médio, você pode fazer um teste de Misticismo (CD 15 + custo em PM da habilidade). Se passar, rola novamente uma quantidade de dados do efeito igual à sua Constante M.",
    ],
    [
      "numeromante-matriz-da-equacao-final",
      "Matriz da Equação Final",
      {
        all: [
          { power: "numeromante-correcao-do-desvio-padrao" },
          { powerCategory: "magic", minimum: 2 },
        ],
      },
      "Suas magias que causam dano baseado em dados ganham o aprimoramento +2 PM: em vez de rolar todos os dados de dano, você rola um único dado e multiplica o resultado pela quantidade original de dados. Exige dois poderes de magia.",
    ],
  ],
};
