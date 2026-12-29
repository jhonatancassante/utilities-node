import type {
  EquipmentItem,
  ItemEffects,
} from "@/features/character-sheet/lib/rules/data/items.ts";
import { SOURCE_HEROES_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.ts";

// Artefatos de Heróis de Arton (pp. 274–277). São itens únicos, sem preço. Só
// o que vale sempre para quem os usa é calculado (bônus em testes de
// resistência do Escudo Impérvio). O restante depende de condição, de ação ou
// de cena e fica no texto, como nos artefatos de Deuses de Arton.
const rows: [
  id: string,
  name: string,
  kind: string,
  sourcePage: number,
  effect: string,
  mechanics?: ItemEffects,
][] = [
  [
    "black-skull-armor",
    "Armadura de Crânio Negro",
    "armor",
    274,
    "Armadura completa fortificada guardiã macabra que parece se mover sozinha. Apesar do peso, não atrapalha os movimentos: conta como armadura leve com penalidade de armadura 0. Bombardeia o usuário com pensamentos de um membro do Esquadrão do Inferno: no início de cada combate, teste de Vontade (CD 25) ou fica atordoado por 1 rodada.",
    {},
  ],
  [
    "impervious-shield",
    "Escudo Impérvio",
    "shield",
    274,
    "Escudo pesado de adamante e mitral que fornece +8 na Defesa, +5 em testes de resistência e redução de dano 30.",
    {
      slot: "held",
      hands: 1,
      skillBonuses: { fortitude: 5, reflexes: 5, will: 5 },
    },
  ],
  [
    "kailash",
    "Kailash",
    "weapon",
    275,
    "Boleadeira precisa de arremesso dilacerante flamejante magnífica. Captura: ao agarrar à distância, o cordão forma um laço ou rede, com +5 no teste de manobra, e pode agarrar criaturas Pequenas ou menores adjacentes ao alvo (um único teste contra todas). Arrastar: após agarrar, ação de movimento para novo teste de agarrar e arrastar as criaturas até 9m. Nova Arma: sob comando, vira uma maça-estrela anticriatura (mortos-vivos), picareta anticriatura (gigantes) ou lança anticriatura (dragões), mantendo os demais encantos e poderes.",
    { slot: "held", hands: 1 },
  ],
  [
    "lord-swarm",
    "Lorde Enxame",
    "weapon",
    275,
    "Espada longa certeira cruel anticriatura (humanoides) magnífica venenosa. O usuário pode lançar Legião (CD Car), mas só em criaturas de natureza insetoide (a critério do mestre). Arma inteligente: artefato (nível 20); Ego 39, Int 5, Sab 2, Car 4 e 31 PM; Conhecimento +21, Enganação +20, Percepção +18; Compreensão, Enxame de Pestes e Visão Mística (CD 25, atributo-chave Inteligência). Fala e tem percepção às cegas (médio).",
    { slot: "held", hands: 1 },
  ],
  [
    "monocle-of-truth",
    "Monóculo da Verdade",
    "accessory",
    276,
    "O usuário recebe +10 PM (só após um dia de uso) e +10 em Iniciativa, Intuição e Percepção. Pode lançar Orientação e Visão da Verdade e usar seus aprimoramentos como se tivesse acesso aos mesmos círculos de magia que um clérigo de seu nível.",
    {
      slot: "worn",
      skillBonuses: { initiative: 10, insight: 10, perception: 10 },
    },
  ],
  [
    "slash-calliber",
    "Slash Calliber",
    "weapon",
    276,
    "Espada longa certeira cruel elétrica formidável. Você pode lançar Relâmpago (se já puder, o custo diminui em –1 PM). Arma inteligente: artefato (nível 20); Ego 31, Int 1, Sab –1, Car 5 e 25 PM; Enganação +21, Intimidação +21, Intuição +18, Percepção +18; Compreensão e Relâmpago (CD 25, atributo-chave Carisma). Fala (mais do que devia) e tem visão no escuro.",
    { slot: "held", hands: 1 },
  ],
  [
    "khinlanas-vengeance",
    "Vingança de Khinlanas",
    "weapon",
    277,
    "Arco longo atroz preciso pungente magnífico. Se você for elfo e/ou devoto de Glórienn, recebe bônus cumulativo de +1 em testes de ataque e rolagens de dano (+2 se for ambos). Além disso, você soma seu Carisma ao dano.",
    { slot: "held", hands: 2 },
  ],
  [
    "wakizashi-of-death",
    "Wakizashi da Morte",
    "weapon",
    277,
    "Espada curta formidável. Qualquer criatura inteligente (Int –3 ou maior) que veja seu reflexo na lâmina enxerga o momento da própria morte e recebe +2 na Defesa e em testes de resistência. Quando o evento profetizado se aproxima, sofre –10 na Defesa e em testes de resistência, e qualquer ataque que a acerte é crítico automático. Se a morte não envolve combate, os efeitos mudam (ex.: +5 em Fortitude para quem morreria de doença, mas falha automática ao contato com a peste). Se o condenado eliminar por completo a causa da morte, o futuro muda.",
    { slot: "held", hands: 1 },
  ],
];

export const heroesArtifacts: readonly EquipmentItem[] = Object.freeze(
  rows.map(([id, name, kind, sourcePage, effect, mechanics]) => ({
    id,
    name,
    source: SOURCE_HEROES_OF_ARTON,
    sourcePage,
    category: "artifact",
    kind,
    price: 0,
    spaces: 1,
    effect,
    ...mechanics,
  })),
);
