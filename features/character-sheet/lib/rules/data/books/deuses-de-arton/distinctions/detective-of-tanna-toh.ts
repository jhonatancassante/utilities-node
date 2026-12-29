import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Detetive de Tanna-Toh (pp. 85–87). Texto parafraseado.
export const detectiveOfTannaToh: DistinctionSource = {
  id: "detective-of-tanna-toh",
  name: "Detetive de Tanna-Toh",
  sourcePage: 85,
  summary:
    "Investigador devoto da Deusa do Conhecimento, que resolve mistérios por fatos e dedução lógica.",
  admission:
    "Ser devoto de Tanna-Toh e dominar as disciplinas do ofício (leis, organizações criminosas, punga, arrombamento, furtividade, observação, interrogatório, alquimia e lógica), muitas vezes estudando com guardas, espiões, alquimistas ou até ladrões. Depois, resolver um caso real (muitos escolhem casos antigos tidos como insolúveis) juntando peças, cruzando informações, obtendo provas materiais e apontando o culpado às autoridades; confissões brutais ou uma simples pista não bastam.",
  mark: {
    id: "nothing-but-facts",
    name: "Nada Além de Fatos",
    description: "Você recebe +5 em Intuição e Investigação.",
    effects: { skillBonuses: { insight: 5, investigation: 5 } },
  },
  powers: [
    [
      "detetive-tracar-perfil",
      "Traçar Perfil",
      {
        all: [
          { deity: "tannaToh" },
          { power: "investigador" },
          { power: "mente-analitica" },
        ],
      },
      "Você pode usar Investigação para identificar criaturas inteligentes (como Misticismo). Ao identificar uma criatura assim, pode gastar 2 PM para traçar seu perfil: até o fim da cena recebe +1 em testes de perícia e na CD de suas habilidades contra ela para cada poder da distinção que possui.",
    ],
    [
      "detetive-classificar-como-suspeito",
      "Classificar como Suspeito",
      { power: "detetive-tracar-perfil" },
      "Ao usar Traçar Perfil, você pode classificar o alvo como suspeito: os bônus duram até o fim da aventura e, em testes de Investigação ou Intuição contra ele, você rola dois dados e usa o melhor. O máximo de suspeitos por aventura é o total de poderes da distinção; remover um suspeito exige provas que o eliminem.",
    ],
    [
      "detetive-elementar",
      "Elementar",
      { power: "detetive-tracar-perfil" },
      "Gastando 10 minutos, você analisa a cena de um evento ocorrido há até dois dias por poder da distinção e faz Investigação para identificar criatura contra o responsável (CD Int dele), podendo usar Traçar Perfil, mas sem descobrir a identidade. Com vários responsáveis, vale o líder. Uma vez por cena de crime.",
    ],
    [
      "detetive-informantes",
      "Informantes",
      { power: "detetive-tracar-perfil" },
      "Você tem um informante à escolha (NPC que ajuda de casa, só quando você pode visitá-lo ou contatá-lo; pode trocar a localização uma vez por aventura) e ganha mais um a cada outro poder da distinção. Aristocrata (usa Favor, ou +5 em Diplomacia para obtê-lo), Armeiro (Investigação para identificar armas; uma melhoria temporária por aventura), Boticário (Investigação para itens alquímicos e poções; até T$ 200 por poder da distinção por aventura), Curandeiro (Investigação para necropsia; 3 doses de preparado com cura acelerada 5), Erudito (4d4 dados de consulta por poder da distinção, gastando até 2d4 em testes de Int ou Sab) e Estalajadeiro (descanso luxuoso; rola dois dados em Investigação para interrogar).",
    ],
    [
      "detetive-sequencia-dedutiva",
      "Sequência Dedutiva",
      { power: "detetive-tracar-perfil" },
      "Sempre que passa em um teste de Investigação ou deduz informação relevante da aventura (a critério do mestre), você recebe +1 cumulativo em testes de perícias baseadas em Int, Sab e Car relacionados à aventura (limitado ao total de poderes da distinção). Falhar em Investigação reduz o bônus em –1; ele some no fim da aventura.",
    ],
  ],
};
