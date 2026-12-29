import type { DeityEntry } from "@/features/character-sheet/lib/rules/data/deities.ts";

// Deuses menores apresentados no capítulo 3 (pp. 228–233): Gwendolynn,
// Mauziell e Tibar. Texto parafraseado. As raças `duende`, `eiradaan`,
// `galokk` e `satyr` são de Heróis de Arton e ainda não existem no criador
// (ids reservados em `heroes-devotees.ts`); as demais listas usam ids reais.
//
// `divineStatus` (1 a 5) mede o poder do deus. Devotos de classes divinas
// recebem 1 PM por status (+1), limitados ao nível, no lugar do segundo poder
// concedido. O círculo máximo de magias de cada deus menor (p. 231) não consta
// do capítulo 3; fica em `maxSpellCircle` quando um suplemento o informar.
export const DIVINE_NATURES: Readonly<Record<string, string>> = Object.freeze({
  "living-concept": "Conceito vivo",
  "primordial-entity": "Entidade primordial",
  "ascended-mortal": "Mortal ascendido",
  "awakened-object": "Objeto desperto",
  "dragon-king": "Dragão-Real",
});

export const minorDeities: Readonly<Record<string, DeityEntry>> = Object.freeze(
  {
    gwendolynn: {
      id: "gwendolynn",
      name: "Gwendolynn",
      title: "Deusa da Liberdade",
      minor: true,
      nature: "ascended-mortal",
      divineStatus: 3,
      energy: "positive",
      favoredWeapon: null,
      favoredWeaponLabel: "Cajado de batalha (Guia de NPCs, p. 17)",
      allowedRaces: [
        "dahllan",
        "duende",
        "elf",
        "sea-elf",
        "eiradaan",
        "galokk",
        "goblin",
        "lefou",
        "minotaur",
        "qareen",
        "kliren",
        "satyr",
        "sylph",
        "velocis",
      ],
      allowedClasses: ["bard", "buccaneer", "inventor", "rogue", "paladin"],
      beliefs:
        "Libertar escravos e mentes, transformar sistemas rígidos e antiquados, lutar contra qualquer submissão involuntária e pregar a independência.",
      holySymbol: "Um elo de corrente partido ao meio.",
      grantedPowers: ["liberdade-irrestrita"],
      obligationsAndRestrictions:
        "Devotos de Gwendolynn jamais podem recusar uma missão que envolva a libertação de escravos, exceto quando isso significa a morte ou a ruína de seus próprios aliados.",
      sourcePage: 231,
    },
    mauziell: {
      id: "mauziell",
      name: "Mauziell",
      title: "Deusa das Avós",
      minor: true,
      nature: "primordial-entity",
      divineStatus: 4,
      energy: "positive",
      favoredWeapon: "club",
      favoredWeaponLabel: "Bengala (conta como uma clava)",
      allowedRaces: [
        "dwarf",
        "centaur",
        "duende",
        "elf",
        "gnoll",
        "lefou",
        "qareen",
        "hynne",
        "satyr",
        "tengu",
      ],
      allowedClasses: [
        "arcanist",
        "bard",
        "hunter",
        "knight",
        "warrior",
        "noble",
        "paladin",
      ],
      beliefs:
        "Cuidar dos outros como se fossem netos, guardar coisas para que não se percam, instigar pessoas a agir de forma adequada e servir como exemplo.",
      holySymbol: "Uma cesta de piquenique.",
      grantedPowers: ["guardei-para-voce"],
      obligationsAndRestrictions:
        "Um devoto de Mauziell é, para todos os efeitos, uma avó e precisa da ajuda de seus “netos” em tarefas, como abrir potes de geleia ou carregar coisas pesadas. Deve pedir a ajuda de uma criatura pelo menos uma vez por dia (ou por sessão, o que demorar mais): a criatura precisa passar em um teste de perícia aplicável com CD mínima 15 + metade do seu nível.",
      sourcePage: 231,
    },
    tibar: {
      id: "tibar",
      name: "Tibar",
      title: "Deus do Comércio",
      minor: true,
      nature: "ascended-mortal",
      divineStatus: 5,
      energy: "any",
      favoredWeapon: null,
      favoredWeaponLabel: "Nenhuma",
      cannotCastSpiritualWeapon: true,
      allowedRaces: [
        "dwarf",
        "elf",
        "golem",
        "hynne",
        "kallyanach",
        "kliren",
        "minotaur",
        "nagah",
      ],
      allowedClasses: [
        "arcanist",
        "bard",
        "buccaneer",
        "hunter",
        "warrior",
        "inventor",
        "noble",
      ],
      beliefs:
        "Realizar negócios, completar transações, incentivar a troca de bens, criar e proteger caravanas comerciais, comprar e vender e fomentar a prosperidade.",
      holySymbol: "Um tibar.",
      grantedPowers: ["incentivador-da-economia"],
      obligationsAndRestrictions:
        "Um devoto de Tibar nunca pode deixar de comercializar: sempre deve barganhar em qualquer transação financeira de que participar e, uma vez por semana, gastar pelo menos T$ 50 por patamar em itens ou serviços. Não pode usar a magia Arma Espiritual e similares.",
      sourcePage: 233,
    },
  },
);

// Poder concedido único de cada deus menor: [id, nome, deuses, descrição].
export const minorGrantedPowerEntries: [
  id: string,
  name: string,
  deities: string[],
  description: string,
][] = [
  [
    "liberdade-irrestrita",
    "Liberdade Irrestrita",
    ["gwendolynn"],
    "Você recebe +2 em testes de manobra para evitar ser agarrado e em testes de resistência contra efeitos mentais, de medo, de metamorfose e de movimento. Se falhar em um desses testes, pode rolá-lo de novo; se ainda assim falhar, no início de cada um de seus turnos pode repeti-lo como ação livre, com bônus cumulativo de +2, até se libertar.",
  ],
  [
    "guardei-para-voce",
    "Guardei para Você",
    ["mauziell"],
    "Com uma ação de movimento e 1 PM, você produz uma lembrança, na forma de memória ou de objeto, para um aliado em alcance curto. Uma memória dá +1d4 em um teste de perícia até o fim da cena; um objeto é uma versão mundana e não superior de um item não consumível à sua escolha, que dura até o fim da cena ou até ser largado. Só uma lembrança por aliado na mesma cena.",
  ],
  [
    "incentivador-da-economia",
    "Incentivador da Economia",
    ["tibar"],
    "A cada T$ 50 x seu nível que gastar em uma aventura, você recebe +1 PM cumulativo até o fim da aventura.",
  ],
];
