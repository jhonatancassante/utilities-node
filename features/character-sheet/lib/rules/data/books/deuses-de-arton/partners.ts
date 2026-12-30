// Parceiros e montarias de Deuses de Arton.
// Cada nível é cumulativo em relação ao anterior; `effects` traz só o que muda
// números da ficha (Defesa, testes de resistência e perícias). O restante fica
// descritivo em `levels`.
import type {
  Partner,
  PartnerEntry,
} from "@/features/character-sheet/lib/rules/data/partners.ts";
import { SOURCE_GODS_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.ts";

export const godsPartners: Partner[] = (
  [
    {
      id: "paladino-unico",
      originOnly: true,
      name: "Paladino único",
      kind: "special",
      requirement: {
        divineStatus: true,
      },
      requirementText: "Apenas para quem joga como deus menor.",
      sourcePage: 236,
      levels: {
        beginner: "+2 em testes de ataque e na Defesa.",
        veteran: "Pode usar Golpe Divino* como paladino de nível igual ao seu.",
        master:
          "Muda para +3 em testes de ataque e na Defesa e pode usar Cura pelas Mãos* como paladino de nível igual ao seu. (*Se já tiver a habilidade, o custo dela diminui –1 PM.)",
      },
      effects: {
        beginner: {
          defense: 2,
        },
        veteran: {
          defense: 2,
        },
        master: {
          defense: 3,
        },
      },
    },
    {
      id: "devotos-fervorosos",
      originOnly: true,
      name: "Devotos fervorosos",
      kind: "group",
      requirement: {
        divineStatus: true,
      },
      requirementText: "Apenas para quem joga como deus menor.",
      sourcePage: 236,
      levels: {
        beginner:
          "Seis devotos (deslocamento 9m, Defesa 10 + Sabedoria, 1 PV, dano 1d6+1 de perfuração cada).",
        veteran: "O grupo aumenta para sete devotos.",
        master:
          "O grupo aumenta para nove devotos e o dano deles se torna 1d8+1.",
      },
    },
    {
      id: "pilly",
      name: "Pilly",
      kind: "special",
      sourcePage: 275,
      levels: {
        beginner: "Reduz o custo de magias divinas de encantamento em -1 PM.",
        veteran: "Como acima, e você ganha deslocamento de voo 9m.",
        master:
          "Como acima, mas muda a redução de custode magias de encantamento para –2 PM.",
      },
    },
    {
      id: "luminar",
      name: "Luminar",
      kind: "special",
      sourcePage: 275,
      levels: {
        beginner:
          "1×/rodada, pode gastar 1 PM para curar 2d4 PV por luz ou causar 2d4 pontos de dano não letal de luz em uma criatura em alcance curto.",
        veteran:
          "Como acima, mas você também pode gastar 2 PM para conceder um bônus de +2 em seus testes de ataque e de resistência, e nos de seus aliados em alcance curto, por 1 rodada.",
        master:
          "Como acima, mas pode gastar 3 PM para curar 6d4 PV ou causar 6d4 pontos de dano não letal de luz.",
      },
    },
    {
      id: "pegaso",
      name: "Pégaso",
      kind: "mount",
      size: "Grande",
      requirement: {
        paladinDeity: true,
      },
      requirementText: "Apenas devotos de deuses que possuem paladinos.",
      sourcePage: 280,
      levels: {
        beginner:
          "Recebe +2 em Intuição e deslocamento 15m (um pégaso iniciante ainda não consegue voar com um cavaleiro).",
        veteran: "Como acima, mas deslocamento voo 15m e recebe +2 em Vontade.",
        master:
          "Recebe ação de movimento extra (só deslocamento) e +2 em testes de ataque.",
      },
      effects: {
        beginner: {
          skills: {
            insight: 2,
          },
        },
        veteran: {
          skills: {
            insight: 2,
            will: 2,
          },
        },
        master: {
          skills: {
            insight: 2,
            will: 2,
          },
        },
      },
    },
    {
      id: "dragonete",
      name: "Dragonete",
      kind: "special",
      sourcePage: 289,
      levels: {
        beginner:
          "Diminuiu o custo de magias de encantamento e ilusão em –1 PM.",
        veteran:
          "Aumenta o alcance de magias de encantamento e ilusão em um passo (de curto para médio e de médio para longo).",
        master:
          "A redução de custo em magias de encantamento e ilusão se torna cumulativa com outras reduções e você fica sempre sob o efeito básico da magia Visão Mística.",
      },
    },
    {
      id: "gamo",
      name: "Gamo",
      kind: "mount",
      size: "Grande",
      sourcePage: 297,
      levels: {
        beginner: "Deslocamento 12m e você ignora terreno difícil.",
        veteran: "Você ganha deslocamento de voo 12m.",
        master:
          "Pode gastar uma ação completa e 10 PM para transportar você e o gamo para o Plano etéreo (como o efeito básico da magia Forma Etérea), com duração sustentada.",
      },
    },
    {
      id: "yazzu",
      name: "Yazzu",
      kind: "special",
      sourcePage: 300,
      levels: {
        beginner:
          "Recebe +2 em testes contra manobras de combate e efeitos de movimento.",
        veteran:
          "1×/rodada, pode gastar uma ação de movimento e 4 PM para criar uma onda mágica de água em um cubo de 4,5m em alcance curto. Criaturas nessa área sofrem 4d4 pontos de dano de impacto e ficam caídas.",
        master:
          "Como acima, mas o bônus em testes aumenta para +4 e o dano da onda aumenta para 4d6.",
      },
    },
    {
      id: "jairuan",
      name: "Jairuan",
      kind: "special",
      sourcePage: 300,
      levels: {
        beginner:
          "Pode lançar uma magia de encantamento ou ilusão de 1º círculo (definida pelo jairuan; atributo-chave Carisma).",
        veteran: "Deslocamento 12m (normal e de voo).",
        master:
          "Deslocamento normal e de voo 18m e, ao voar, pode carregar uma criatura Média ou menor sem penalidades por carga.",
      },
    },
    {
      id: "gizzehi",
      name: "Gizzehi",
      kind: "special",
      sourcePage: 302,
      levels: {
        beginner: "Seus ataques corpo a corpo deixam o alvo em chamas mágicas.",
        veteran:
          "Quando você deixa uma criatura em chamas, o dano dessa condição aumenta para 1d8.",
        master:
          "Quando você deixa uma criatura em chamas, ela precisa gastar uma ação completa (em vez de uma ação padrão) para tentar apagar o fogo.",
      },
    },
    {
      id: "allaraz",
      name: "Allaraz",
      kind: "special",
      sourcePage: 303,
      levels: {
        beginner:
          "Pode lançar uma magia de ilusão ou evocação de 1º círculo (definida pelo allaraz; atributo-chave Carisma).",
        veteran: "Pode lançar Campo de Força.",
        master:
          "1×/rodada, pode gastar 4 PM para curar 5d8+5 PV em uma criatura em alcance curto.",
      },
    },
    {
      id: "kemooz",
      name: "Kemooz",
      kind: "special",
      sourcePage: 304,
      levels: {
        beginner:
          "1×/rodada, pode criar um cubo de terra de 1,5m de lado em um espaço desocupado a até 9m. O cubo tem RD 5 e 30 PV e dura até o fim da cena ou até você acumular 4 cubos.",
        veteran: "Recebe +2 na Defesa.",
        master: "Pode lançar Controlar Terra (atributo-chave Carisma).",
      },
      effects: {
        veteran: {
          defense: 2,
        },
        master: {
          defense: 2,
        },
      },
    },
  ] satisfies PartnerEntry[] as PartnerEntry[]
).map((entry) => ({ ...entry, source: SOURCE_GODS_OF_ARTON }));
