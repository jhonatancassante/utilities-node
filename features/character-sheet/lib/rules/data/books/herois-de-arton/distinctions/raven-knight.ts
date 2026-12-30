import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Cavaleiro do Corvo (Heróis de Arton, pp. 139–141). Texto parafraseado.
export const ravenKnight: DistinctionSource = {
  id: "raven-knight",
  name: "Cavaleiro do Corvo",
  sourcePage: 139,
  summary:
    "Soldado de uma ordem sinistra e eficiente que abre mão da honra e do próprio nome para cumprir missões a qualquer custo contra a Tormenta.",
  admission:
    "Ache o Ninho do Corvo, nas Montanhas Lannestul, e jure segredo sobre sua localização. O candidato passa por um ritual de iniciação que simula a corrupção da Tormenta e por meses de treinamento mortal com outros aspirantes, cumprindo missões (como incursões em busca de recursos). Não há teste de aptidão: o próprio treinamento é o teste. Quem sobrevive recebe um codinome dado pelos superiores.",
  mark: {
    id: "no-name",
    name: "Não Tenho Nome",
    description:
      "Você aprende a Língua dos Corvos e recebe imunidade a medo. Além disso, perde a habilidade Código de Honra (caso a tenha).",
    effects: {},
  },
  powers: [
    [
      "corvo-reconhecimento-e-infiltracao",
      "Reconhecimento e Infiltração",
      {
        all: [
          { trainedSkill: "stealth" },
          { trainedSkill: "war" },
          { proficiency: "heavy-armor" },
        ],
      },
      "Seu deslocamento aumenta em +3m, você não sofre penalidade por armadura e a penalidade por fazer uma ação chamativa quando usa Furtividade muda para –10.",
    ],
    [
      "corvo-a-qualquer-custo",
      "A Qualquer Custo",
      { power: "corvo-reconhecimento-e-infiltracao" },
      "Você pode declarar um objetivo específico como sua missão. A preparação leva 1 dia, exige T$ 500 em materiais e serviços e fornece um benefício a sua escolha; para cada outros dois poderes da distinção, fornece um benefício adicional diferente. Busca e Destruição: uma de suas armas se torna anticriatura contra um tipo à sua escolha. Guerra Não Convencional: você se torna treinado em duas perícias à escolha. Inteligência Militar: pode usar Guerra no lugar de duas perícias à escolha entre Conhecimento, Intuição, Investigação, Percepção e Sobrevivência. Só pode ter uma missão por vez.",
    ],
    [
      "corvo-atras-das-linhas-inimigas",
      "Atrás das Linhas Inimigas",
      { power: "corvo-reconhecimento-e-infiltracao" },
      "Você recebe imunidade a atordoamento e cansaço e sua recuperação por descanso nunca é inferior a normal.",
    ],
    [
      "corvo-das-trevas",
      "Das Trevas",
      {
        all: [
          { classFeature: "duel-2" },
          { power: "corvo-atras-das-linhas-inimigas" },
        ],
      },
      "Quando ataca um oponente desprevenido ou flanqueado que você escolheu como alvo de Duelo, os bônus dessa habilidade contra ele aumentam em +2.",
    ],
    [
      "corvo-ferramenta-de-morte",
      "Ferramenta de Morte",
      { power: "corvo-a-qualquer-custo" },
      "Você pode gastar uma ação de movimento e PM à escolha (limitados pela Inteligência) para coordenar um ataque contra um oponente em alcance curto. Até o início do seu próximo turno, você e seus aliados recebem bônus igual ao total de PM gastos em testes de ataque, rolagens de dano e margem de ameaça contra ele. Só pode ser usado uma vez contra a mesma criatura por cena. Exige ter liderado um grupo em pelo menos dois combates vitoriosos (o sistema não confere isso).",
    ],
    [
      "corvo-postura-tomada-furtiva",
      "Postura de Combate: Tomada Furtiva",
      {
        all: [
          { trainedSkill: "aim" },
          { power: "corvo-reconhecimento-e-infiltracao" },
        ],
      },
      "Você pode realizar a ação mirar como ação livre, não sofre penalidade em Furtividade por se mover ao deslocamento normal e recebe +2 em testes de ataque e rolagens de dano com ataques à distância; o bônus aumenta em +1 para cada dois outros poderes da distinção.",
    ],
    [
      "corvo-trazemos-a-luz",
      "Trazemos a Luz",
      { power: "corvo-das-trevas" },
      "Uma vez por combate, você pode gastar uma ação de movimento e 3 PM para fazer um teste de Guerra. Recebe PV temporários iguais ao resultado e, a cada 10 pontos, +1 em testes de ataque e rolagens de dano. Com resultado 30 ou mais, ignora a imunidade de seus inimigos a acertos críticos e ataques furtivos. Dura até o fim da cena.",
    ],
  ],
};
