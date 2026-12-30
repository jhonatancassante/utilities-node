import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Professor de Magia (Heróis de Arton, pp. 205–207). Texto parafraseado.
export const spellProfessor: DistinctionSource = {
  id: "spell-professor",
  name: "Professor de Magia",
  sourcePage: 205,
  summary:
    "Arcanista do corpo docente da Academia Arcana, que ensina magia como ciência e leva o conhecimento arcano a grupos de aventureiros.",
  admission:
    "O candidato precisa ter feito um curso completo na Academia Arcana (ou passar por provas demonstrando saber equivalente, incluindo teoria e manipulação de magias existentes). Passa seis meses na Academia sem se ausentar nenhum dia, assistindo a aulas avançadas de todas as disciplinas (magia, história da instituição, ética do ensino, devoção a Wynna, pedagogia, exploração de masmorras, combate a monstros, fabricação de itens etc.) e sem tempo para atividades lucrativas. Depois de aprovado em todas as provas, cumpre um estágio probatório: monta um currículo e leciona por um semestre sob supervisão de um professor sênior (pode levar a turma de quatro ou cinco alunos em aventuras, com supervisão por comunicação mágica). Todos os alunos devem ser aprovados e estar vivos. Então é admitido formalmente ao corpo docente.",
  mark: {
    id: "quill-and-parchment",
    name: "Pena e Pergaminho",
    description:
      "Você aprende e pode lançar uma magia de adivinhação, arcana ou divina, à sua escolha, de qualquer círculo a que tenha acesso.",
    effects: {},
  },
  powers: [
    [
      "professor-pedagogia-magica",
      "Pedagogia Mágica",
      {
        all: [{ spellCircle: 2 }, { power: "foco-em-pericia" }],
      },
      "Você pode gastar 1 hora e 1 PM para lecionar para um número de alunos igual à sua Inteligência. Escolha uma de suas magias de 1º círculo: até o próximo dia, cada aluno pode lançá-la uma única vez, pagando o custo normal (atributo-chave Inteligência). Para cada outros dois poderes da distinção, cada aluno pode lançá-la uma vez adicional no mesmo dia. Se o aluno já a conhecia, pode lançá-la esse número de vezes com custo reduzido em –1 PM. Exige Foco em Perícia (Misticismo).",
    ],
    [
      "professor-introducao-a-magia",
      "Introdução à Magia",
      { power: "professor-pedagogia-magica" },
      "Você e seus aliados em alcance curto recebem +2 em Misticismo e Vontade. Além disso, sempre que você lança uma magia, o custo das magias de seus aliados diminui em –1 PM por 1 rodada.",
      { effects: { skillBonuses: { mysticism: 2, will: 2 } } },
    ],
    [
      "professor-demonstracoes-praticas",
      "Demonstrações Práticas",
      { power: "professor-pedagogia-magica" },
      "Quando um inimigo falha em um teste de resistência contra uma de suas magias, você pode fazer um teste de Misticismo para ajudar. Até a próxima rodada, cada aliado em alcance curto recebe um bônus em Misticismo e na CD de suas magias igual ao bônus fornecido por essa ajuda.",
    ],
    [
      "professor-orgulho-do-mestre",
      "Orgulho do Mestre",
      { power: "professor-demonstracoes-praticas" },
      "Sempre que um inimigo falha em um teste de resistência contra uma magia de um aliado em alcance curto, se ela custou pelo menos 1 PM, você recebe 1 PM temporário cumulativo. Pode ganhar no máximo, por cena, o dobro do número de poderes da distinção em PM temporários, que somem no fim da cena.",
    ],
    [
      "professor-notorio-saber-arcano",
      "Notório Saber Arcano",
      {
        all: [
          { power: "professor-orgulho-do-mestre" },
          { powerCategory: "magic", minimum: 2 },
        ],
      },
      "Você recebe um assistente, parceiro veterano à sua escolha entre adepto e magivocador. Além disso, o custo adicional de seus poderes de aprimoramento diminui em –1 PM (somente com magias arcanas). Exige dois poderes de aprimoramento.",
    ],
  ],
};
