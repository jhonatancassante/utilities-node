import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Taumaturgista (pp. 130–132). Texto parafraseado.
export const thaumaturgist: DistinctionSource = {
  id: "thaumaturgist",
  name: "Taumaturgista",
  sourcePage: 130,
  summary:
    "Conjurador que invoca criaturas de outros Planos e barganha com elas, tomando o que têm de mais valioso.",
  admission:
    "Nunca se fala abertamente do desejo de ser taumaturgista. O candidato obtém tomos raríssimos (ao menos um de origem nardmyr, exigindo uma expedição às ruínas de Lamnor), invoca um extraplanar de poder considerável e firma um acordo, levando a melhor (enganando, convencendo ou intimidando). Por fim, visita o Plano desse extraplanar, negocia em território dele com seu superior e consegue trazer o menos poderoso a Arton como servo ou aliado, sem perder nada valioso, fazendo o superior assinar um contrato que o prejudica.",
  mark: {
    id: "divine-aide",
    name: "Auxiliar Divino",
    description:
      "Você aprende e pode lançar uma das magias a seguir como magia divina: Conjurar Monstro, Montaria Arcana ou Servos Invisíveis. A cada dois poderes da distinção, aprende e pode lançar outra delas (se aprender de novo uma delas, o custo diminui em –1 PM).",
    effects: {},
  },
  powers: [
    [
      "taumaturgista-amigo-de-outro-mundo",
      "Amigo de Outro Mundo",
      {
        all: [
          { trainedSkill: "religion" },
          { spellCircle: 3 },
          { spell: "servo-divino" },
        ],
      },
      "Você tem um amigo extraplanar para invocar em momentos de necessidade. Escolha (sem poder mudar) um parceiro entre os parceiros básicos ou um pilly, luminar, pégaso ou dragonete. Com ação de movimento e 2 PM, ele aparece ao seu lado até o fim da cena ou até ser destruído (não pode ser invocado de novo por 1 dia). É um parceiro iniciante e sobe um nível (veterano, depois mestre) para cada dois outros poderes da distinção. Exige magias divinas de 3º círculo.",
    ],
    [
      "taumaturgista-barganha-planar",
      "Barganha Planar",
      { power: "taumaturgista-amigo-de-outro-mundo" },
      "Escolha um efeito (a escolha não muda): ao invocar seu amigo, ele traz uma fração de poder extraplanar. Abissal: criaturas à sua escolha em 6m do amigo sofrem 2d8+2 de dano de trevas e ficam abaladas por 1 rodada (Vontade CD Sab reduz à metade e evita a condição). Celestial: criaturas à sua escolha em 6m recebem 4d8+4 PV temporários. Elemental (ácido, eletricidade, fogo ou frio): 2d12+2 de dano do tipo, Reflexos CD Sab reduz à metade. Feérico: –2 em Vontade por 1 rodada.",
    ],
    [
      "taumaturgista-contrato-planar",
      "Contrato Planar",
      { power: "taumaturgista-barganha-planar" },
      "Você tem um segundo amigo de outro mundo e escolhe um efeito de Barganha Planar para ele (se for igual ao do primeiro, é cumulativo).",
    ],
    [
      "taumaturgista-invocacao-corrompida",
      "Invocação Corrompida",
      {
        all: [
          { power: "taumaturgista-amigo-de-outro-mundo" },
          { minPowers: 2 },
        ],
      },
      "Um ou mais dos seus amigos de outro mundo se corrompem pela Tormenta: ao serem invocados, criaturas à sua escolha em 6m perdem 2d4 PM (CD Sab reduz à metade); se zerar os PM, a criatura fica confusa. Enquanto o amigo estiver presente, você recebe +5 em Percepção e não pode ser flanqueado. Exige dois poderes da Tormenta.",
    ],
    [
      "taumaturgista-titereiro-planar",
      "Titereiro Planar",
      {
        all: [
          { spell: "conjurar-monstro" },
          { power: "taumaturgista-amigo-de-outro-mundo" },
        ],
      },
      "Ao lançar Conjurar Monstro, você pode dar ordens ao monstro com ação de movimento (em vez de padrão) e a magia não conta no limite de magias que você pode sustentar em um turno.",
    ],
  ],
};
