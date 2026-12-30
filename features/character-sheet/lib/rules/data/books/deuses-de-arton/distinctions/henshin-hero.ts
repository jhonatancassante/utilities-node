import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Herói Henshin (pp. 98–101). Texto parafraseado.
export const henshinHero: DistinctionSource = {
  id: "henshin-hero",
  name: "Herói Henshin",
  sourcePage: 98,
  summary:
    "Campeão da virtude com identidade dupla: uma forma comum, mais fraca, e uma forma heroica com traje e montaria especiais.",
  admission:
    "Não há receita: a transformação deve “acontecer” ao candidato. Ele precisa ter uma identidade dupla (vida cotidiana e vida de aventuras), uma montaria fiel ou veículo extraordinário que só ele saiba operar e algo que promova a transformação (um bracelete mágico, um fantasma ancestral, uma organização secreta, uma entidade do éter divino...), aceitando o chamado. É testado moralmente, sem saber, e depois mais duas vezes (salvar inocentes, abrir mão de tesouros, sacrificar-se por estranhos), lutando com honra e abnegação. Sua forma comum fica mais fraca do que antes.",
  mark: {
    id: "special-armor",
    name: "Armadura Especial",
    description:
      "Você transforma uma armadura ou item de vestuário em seu traje de combate. Para você, ele fornece +1 na Defesa (ou aumenta em +1 o bônus que já fornece) e sua penalidade de armadura (se houver) é reduzida em –1. Se perder o traje, transforma outro item com um dia de trabalho e T$ 100.",
    effects: {},
  },
  powers: [
    [
      "henshin-sequencia-de-transformacao",
      "Sequência de Transformação",
      { power: "vontade-de-ferro" },
      "Escolha uma arma, escudo ou esotérico: ele e seu traje de combate recebem, cada um, uma melhoria à escolha (exceto material especial) que não conta no limite de melhorias. Com uma ação de movimento você executa uma sequência de transformação: a armadura surge vestida em você e o item escolhido aparece em sua mão, não importa onde estejam.",
    ],
    [
      "henshin-forma-final",
      "Forma Final",
      { distinctionPowers: 4, distinctionId: "henshin-hero" },
      "Ao usar a Sequência de Transformação, você pode gastar 5 PM: os itens invocados recebem um encanto cada, que não conta no limite de encantos e dura até o fim da cena.",
    ],
    [
      "henshin-pose-de-combate",
      "Pose de Combate",
      {
        all: [
          { trainedSkill: "fight" },
          { power: "henshin-sequencia-de-transformacao" },
        ],
      },
      "Escolha uma pose de combate (a escolha não muda) e receba outra a cada outro poder da distinção. Assumir uma pose exige o traje de combate, ação de movimento e 2 PM; dura até o fim da cena ou até assumir outra. Poses: Acrobacia Espalhafatosa (inimigos em alcance curto ficam vulneráveis por 1 rodada, +3m de deslocamento, +5 em Acrobacia); Calor do Combate (+2 em ataque e dano, –2 na Defesa; +1 a cada dois outros poderes); Coordenação de Coreografia (você vira o último na iniciativa e recebe +1 de dano por aliado que atacou desde seu último turno); Defender o Sonho (aliados com +2 em perícias, exceto ataque; +1 a cada dois outros poderes); Julgamento Heroico (+1d8 de luz contra um inimigo, –2 em ataques contra outros; o dado sobe um passo a cada dois outros poderes); Poder da Amizade (aliados recebem 5 + poderes da distinção em PV temporários ao assumir e a cada turno seu); Terror dos Injustos (criatura em alcance curto que faça ação hostil fica abalada, Von CD Car evita).",
    ],
    [
      "henshin-montaria-especial",
      "Montaria Especial",
      {
        all: [
          { any: [{ trainedSkill: "ride" }, { trainedSkill: "piloting" }] },
          { power: "henshin-sequencia-de-transformacao" },
        ],
      },
      "Com ação de movimento e 2 PM você invoca sua montaria especial, que fica até o fim da cena: um parceiro montaria veterano de um tipo aprovado pelo mestre ou um birrotor henshin (veículo Grande, deslocamento 15m, Defesa 10 + Des do condutor, PV iguais à metade dos seus, carrega 2 criaturas Médias ou 40 espaços; permite investidas como montaria). Se já tem montaria de outra habilidade, pode invocá-la com este poder e ela vira também uma montaria iniciante de outro tipo. Exige a Sequência de Transformação.",
    ],
    [
      "henshin-pose-complexa",
      "Pose Complexa",
      {
        all: [
          { power: "henshin-pose-de-combate" },
          { distinctionPowers: 2, distinctionId: "henshin-hero" },
        ],
      },
      "Você pode ativar duas poses de combate ao mesmo tempo (exige duas poses de combate).",
    ],
  ],
};
