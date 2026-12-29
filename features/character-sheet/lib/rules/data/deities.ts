import {
  SOURCE_BASE_BOOK,
  SOURCE_GODS_OF_ARTON,
  type SourceId,
} from "./sources.ts";
import { minorDeities } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/minor-deities.ts";
import {
  minorGodsDeities,
  minorGodsGrantedPowerEntries,
} from "@/features/character-sheet/lib/rules/data/books/deuses-menores/minor-deities.ts";
import {
  heroesClassDevotees,
  heroesRaceDevotees,
} from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/heroes-devotees.ts";
import { godsOfArtonGrantedPowerEntries } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/granted-powers.ts";

export type Deity = {
  id: string;
  source: SourceId;
  sourcePage: number;
  name: string;
  energy: "positive" | "negative" | "any";
  favoredWeapon: string | null;
  favoredWeaponLabel?: string;
  favoredWeaponNote?: string;
  allowedRaces: "any" | string[];
  allowedClasses: "any" | string[];
  allowedRaceLineages?: string[];
  excludedClasses?: string[];
  specialDevoteeGroup?: string;
  restrictions?: { gender: string[]; clericMustHaveGivenBirth: boolean };
  cannotCastSpiritualWeapon?: boolean;
  grantedPowers: string[];
  obligationsAndRestrictions: string;
  // Só dos deuses menores.
  minor?: boolean;
  title?: string;
  nature?: string;
  divineStatus?: number;
  beliefs?: string;
  holySymbol?: string;
};

// Deus como cada livro o escreve: a fonte pode vir do catálogo.
export type DeityEntry = Omit<Deity, "source"> & { source?: SourceId };

// Poderes concedidos de Deuses de Arton, agrupados por divindade.
const godsOfArtonPowersByDeity: Record<string, string[]> = {};

for (const [powerId, , deityIds] of [
  ...godsOfArtonGrantedPowerEntries,
  ...minorGodsGrantedPowerEntries,
]) {
  for (const deityId of deityIds) {
    (godsOfArtonPowersByDeity[deityId] ||= []).push(powerId);
  }
}

// Soma às listas de devotos as raças e classes de Heróis de Arton (ids
// reservados em `heroes-devotees.ts`), sem mexer em "any".
function withHeroes(
  list: "any" | string[],
  deityId: string,
  devoteesById: Readonly<Record<string, string[]>>,
) {
  if (!Array.isArray(list)) {
    return list;
  }

  const extra = Object.entries(devoteesById)
    .filter(([, deityIds]) => deityIds.includes(deityId))
    .map(([id]) => id);

  return [...new Set([...list, ...extra])];
}

const baseDeities: Record<string, DeityEntry> = {
  aharadak: {
    id: "aharadak",
    name: "Aharadak",
    energy: "negative",
    favoredWeapon: "spiked-chain",
    allowedRaces: "any",
    allowedClasses: "any",
    grantedPowers: [
      "afinidade-com-a-tormenta",
      "extase-da-loucura",
      "percepcao-temporal",
      "rejeicao-divina",
    ],
    obligationsAndRestrictions:
      "No início de cada cena de ação, role 1d6. Com resultado ímpar, você fica fascinado durante a primeira rodada, mesmo que seja imune a essa condição.",
    sourcePage: 96,
  },
  allihanna: {
    id: "allihanna",
    name: "Allihanna",
    energy: "positive",
    favoredWeapon: "quarterstaff",
    allowedRaces: ["dahllan", "elf", "sylph"],
    allowedClasses: ["barbarian", "hunter", "druid"],
    grantedPowers: [
      "compreender-os-ermos",
      "dedo-verde",
      "descanso-natural",
      "voz-da-natureza",
    ],
    obligationsAndRestrictions:
      "Não pode usar armaduras ou escudos de metal: apenas armadura acolchoada, de couro ou de peles, escudo leve ou materiais especiais não metálicos. Não recupera PV ou PM ao descansar em comunidades maiores que aldeias, embora não perca seus poderes.",
    sourcePage: 97,
  },
  arsenal: {
    id: "arsenal",
    name: "Arsenal",
    energy: "any",
    favoredWeapon: "warhammer",
    allowedRaces: ["dwarf", "minotaur"],
    allowedClasses: ["barbarian", "knight", "warrior", "fighter"],
    grantedPowers: [
      "conjurar-arma",
      "coragem-total",
      "fe-guerreira",
      "sangue-de-ferro",
    ],
    obligationsAndRestrictions:
      "Não pode ser derrotado em nenhum combate ou disputa. A derrota do grupo também viola esta obrigação.",
    sourcePage: 97,
  },
  azgher: {
    id: "azgher",
    name: "Azgher",
    energy: "positive",
    favoredWeapon: "scimitar",
    allowedRaces: ["suraggel", "qareen"],
    allowedRaceLineages: ["aggelus"],
    allowedClasses: [
      "arcanist",
      "barbarian",
      "hunter",
      "knight",
      "warrior",
      "noble",
      "paladin",
    ],
    grantedPowers: [
      "espada-solar",
      "fulgor-solar",
      "habitante-do-deserto",
      "inimigo-de-tenebra",
    ],
    obligationsAndRestrictions:
      "Deve manter o rosto coberto, revelando-o apenas ao sumo-sacerdote ou no próprio funeral. Deve doar à igreja 20% de todo tesouro obtido, em moedas ou itens de ouro.",
    sourcePage: 97,
  },
  hyninn: {
    id: "hyninn",
    name: "Hyninn",
    energy: "any",
    favoredWeapon: "dagger",
    allowedRaces: ["hynne", "goblin", "sylph"],
    allowedClasses: ["bard", "buccaneer", "rogue", "inventor", "noble"],
    grantedPowers: [
      "apostar-com-o-trapaceiro",
      "farsa-do-fingidor",
      "forma-de-macaco",
      "golpista-divino",
    ],
    obligationsAndRestrictions:
      "Não pode recusar participar de golpes, trapaças ou artimanhas, exceto quando prejudicarem seus aliados. Além disso, deve realizar diariamente — ou por sessão, se durar mais — um ato furtivo, ousado ou proibido, com teste de Enganação ou Ladinagem de CD mínima 15 + metade do nível.",
    sourcePage: 98,
  },
  kallyadranoch: {
    id: "kallyadranoch",
    name: "Kallyadranoch",
    energy: "negative",
    favoredWeapon: "spear",
    allowedRaces: ["elf", "medusa", "suraggel"],
    allowedRaceLineages: ["sulfure"],
    allowedClasses: ["arcanist", "knight", "warrior", "fighter", "noble"],
    grantedPowers: [
      "aura-de-medo",
      "escamas-draconicas",
      "presas-primordiais",
      "servos-do-dragao",
    ],
    obligationsAndRestrictions:
      "Para subir de nível, além do XP necessário, deve oferecer tesouro equivalente a 20% da diferença entre o dinheiro inicial do novo nível e o do nível atual. Sacrifícios de vítimas são descritos para cultistas malignos, mas não são permitidos a personagens jogadores.",
    sourcePage: 98,
  },
  khalmyr: {
    id: "khalmyr",
    name: "Khalmyr",
    energy: "positive",
    favoredWeapon: "longsword",
    allowedRaces: ["suraggel", "dwarf"],
    allowedRaceLineages: ["aggelus"],
    allowedClasses: ["knight", "warrior", "noble", "paladin"],
    grantedPowers: [
      "coragem-total",
      "dom-da-verdade",
      "espada-justiceira",
      "reparar-injustica",
    ],
    obligationsAndRestrictions:
      "Não pode recusar pedidos de ajuda de inocentes, deve cumprir ordens de superiores na hierarquia da igreja e só pode usar itens mágicos permanentes criados por devotos de Khalmyr.",
    sourcePage: 98,
  },
  lena: {
    id: "lena",
    name: "Lena",
    energy: "positive",
    favoredWeapon: null,
    cannotCastSpiritualWeapon: true,
    allowedRaces: ["dahllan", "qareen"],
    allowedClasses: ["noble", "paladin"],
    grantedPowers: [
      "ataque-piedoso",
      "aura-restauradora",
      "cura-gentil",
      "curandeira-perfeita",
    ],
    restrictions: {
      gender: ["female", "paladin-male-exception"],
      clericMustHaveGivenBirth: true,
    },
    obligationsAndRestrictions:
      "Não pode causar dano letal nem perda de PV a criaturas vivas, ou conceder bônus a dano letal. Pode causar dano não letal e impor condições, desde que não cause perda de PV. Apenas mulheres podem ser devotas; uma clériga precisa ter dado à luz ao menos uma vez antes de receber poderes divinos. Paladinos podem ser homens ou mulheres.",
    sourcePage: 99,
  },
  linwu: {
    id: "linwu",
    name: "Lin-Wu",
    energy: "any",
    favoredWeapon: "katana",
    allowedRaces: ["dwarf"],
    allowedClasses: ["knight", "warrior", "noble", "paladin"],
    grantedPowers: [
      "coragem-total",
      "kiai-divino",
      "mente-vazia",
      "tradicao-de-lin-wu",
    ],
    obligationsAndRestrictions:
      "Deve agir com honra, sem mentiras ou subterfúgios. Não pode tentar ações que exijam testes de Enganação, Furtividade ou Ladinagem.",
    sourcePage: 99,
  },
  marah: {
    id: "marah",
    name: "Marah",
    energy: "positive",
    favoredWeapon: null,
    cannotCastSpiritualWeapon: true,
    allowedRaces: ["suraggel", "elf", "hynne", "qareen"],
    allowedRaceLineages: ["aggelus"],
    allowedClasses: ["bard", "noble", "paladin"],
    grantedPowers: [
      "aura-de-paz",
      "dom-da-esperanca",
      "palavras-de-bondade",
      "talento-artistico",
    ],
    obligationsAndRestrictions:
      "Não pode causar dano, perda de PV ou condições a criaturas, exceto enfeitiçado, fascinado e pasmo; também não pode conceder bônus a dano. Em combate, só pode proteger, curar, fugir, render-se ou aceitar a morte. Nunca pode recorrer à violência, nem mesmo para se salvar.",
    sourcePage: 99,
  },
  megalokk: {
    id: "megalokk",
    name: "Megalokk",
    energy: "negative",
    favoredWeapon: "mace",
    allowedRaces: ["goblin", "medusa", "minotaur", "suraggel", "trog"],
    allowedRaceLineages: ["sulfure"],
    allowedClasses: ["barbarian", "hunter", "druid", "fighter"],
    grantedPowers: [
      "olhar-amedrontador",
      "presas-primordiais",
      "urro-divino",
      "voz-dos-monstros",
    ],
    obligationsAndRestrictions:
      "Não pode usar perícias baseadas em Inteligência ou Carisma, exceto Adestramento e Intimidação. Também não pode preparar ações, escolher 10 ou 20 em testes ou sustentar efeitos.",
    sourcePage: 100,
  },
  nimb: {
    id: "nimb",
    name: "Nimb",
    energy: "any",
    favoredWeapon: "any",
    favoredWeaponNote:
      "Qualquer arma ou outro objeto pode aparecer, a critério do mestre.",
    allowedRaces: ["goblin", "qareen", "sylph"],
    allowedClasses: [
      "arcanist",
      "barbarian",
      "bard",
      "buccaneer",
      "inventor",
      "rogue",
    ],
    grantedPowers: [
      "extase-da-loucura",
      "poder-oculto",
      "sorte-dos-loucos",
      "transmissao-da-loucura",
    ],
    obligationsAndRestrictions:
      "Não possui obrigações cuja violação cause perda de PM. Como restrições, sofre –5 em testes de perícias baseadas em Carisma e, no início de cada cena de ação, rola 1d6; com resultado 1, fica confuso, mesmo que seja imune à condição.",
    sourcePage: 100,
  },
  oceano: {
    id: "oceano",
    name: "Oceano",
    energy: "any",
    favoredWeapon: "trident",
    allowedRaces: ["dahllan", "hynne", "minotaur", "merfolk"],
    allowedClasses: ["barbarian", "buccaneer", "hunter", "druid"],
    grantedPowers: [
      "anfibio",
      "arsenal-das-profundezas",
      "mestre-dos-mares",
      "sopro-do-mar",
    ],
    obligationsAndRestrictions:
      "Só pode usar azagaia, lança, tridente ou rede e apenas armaduras leves. Não pode permanecer afastado do oceano por mais de um mês.",
    sourcePage: 100,
  },
  sszzaas: {
    id: "sszzaas",
    name: "Sszzaas",
    energy: "negative",
    favoredWeapon: "dagger",
    allowedRaces: ["medusa"],
    allowedClasses: [
      "arcanist",
      "bard",
      "buccaneer",
      "inventor",
      "rogue",
      "noble",
    ],
    grantedPowers: [
      "astucia-da-serpente",
      "familiar-ofidico",
      "presas-venenosas",
      "sangue-ofidico",
    ],
    obligationsAndRestrictions:
      "Deve realizar diariamente — ou por sessão, se durar mais — um ato de traição, intriga ou corrupção como oferenda. A ação exige teste de Enganação com CD mínima 15 + metade do nível.",
    sourcePage: 101,
  },
  tannaToh: {
    id: "tannaToh",
    name: "Tanna-Toh",
    energy: "any",
    favoredWeapon: "quarterstaff",
    allowedRaces: ["golem", "kliren"],
    allowedClasses: ["arcanist", "bard", "inventor", "noble", "paladin"],
    grantedPowers: [
      "conhecimento-enciclopedico",
      "mente-analitica",
      "pesquisa-abencoada",
      "voz-da-civilizacao",
    ],
    obligationsAndRestrictions:
      "Não pode recusar missões que envolvam buscar conhecimento ou informação. Deve sempre dizer a verdade, responder a perguntas diretas e nunca esconder conhecimento.",
    sourcePage: 101,
  },
  tenebra: {
    id: "tenebra",
    name: "Tenebra",
    energy: "negative",
    favoredWeapon: "dagger",
    allowedRaces: ["dwarf", "medusa", "qareen", "osteon", "suraggel", "trog"],
    allowedRaceLineages: ["sulfure"],
    allowedClasses: ["arcanist", "bard", "druid", "rogue"],
    grantedPowers: [
      "caricia-sombria",
      "manto-da-penumbra",
      "visao-nas-trevas",
      "zumbificar",
    ],
    obligationsAndRestrictions:
      "Deve manter o corpo inteiramente coberto durante o dia, sem expor qualquer parte da pele à luz solar.",
    sourcePage: 102,
  },
  thwor: {
    id: "thwor",
    name: "Thwor",
    energy: "any",
    favoredWeapon: "greataxe",
    allowedRaces: "any",
    allowedClasses: "any",
    excludedClasses: ["druid", "paladin"],
    specialDevoteeGroup: "duyshidakk",
    grantedPowers: [
      "almejar-o-impossivel",
      "furia-divina",
      "olhar-amedrontador",
      "tropas-duyshidakk",
    ],
    obligationsAndRestrictions:
      "Deve ser duyshidakk, independentemente da raça, esforçar-se para levar o Mundo Como Deve Ser ao continente, buscar alianças com goblinoides e só lutar contra eles em último caso.",
    sourcePage: 102,
  },
  thyatis: {
    id: "thyatis",
    name: "Thyatis",
    energy: "positive",
    favoredWeapon: "longsword",
    allowedRaces: ["suraggel"],
    allowedRaceLineages: ["aggelus"],
    allowedClasses: ["knight", "warrior", "inventor", "fighter", "paladin"],
    grantedPowers: [
      "ataque-piedoso",
      "dom-da-imortalidade",
      "dom-da-profecia",
      "dom-da-ressurreicao",
    ],
    obligationsAndRestrictions:
      "Não pode matar criaturas inteligentes (Int –3 ou maior). Pode atacar e causar dano, mas nunca levar uma dessas criaturas à morte; por isso, prefere ataques incapacitantes ou não letais.",
    sourcePage: 103,
  },
  valkaria: {
    id: "valkaria",
    name: "Valkaria",
    energy: "positive",
    favoredWeapon: "flail",
    allowedRaces: "any",
    allowedClasses: "any",
    excludedClasses: ["druid"],
    grantedPowers: [
      "almejar-o-impossivel",
      "armas-da-ambicao",
      "coragem-total",
      "liberdade-divina",
    ],
    obligationsAndRestrictions:
      "Não pode permanecer mais de 2d10+10 dias na mesma cidade ou povoado, nem mais de 1d4+2 meses no mesmo reino. Também não pode se casar ou formar união estável.",
    sourcePage: 103,
  },
  wynna: {
    id: "wynna",
    name: "Wynna",
    energy: "any",
    favoredWeapon: "dagger",
    allowedRaces: ["elf", "golem", "qareen", "sylph"],
    allowedClasses: ["arcanist", "bard"],
    grantedPowers: [
      "bencao-do-mana",
      "centelha-magica",
      "escudo-magico",
      "teurgista-mistico",
    ],
    obligationsAndRestrictions:
      "Deve praticar a bondade e a generosidade, sem recusar pedidos de ajuda de inocentes. Não pode matar seres mágicos — como elfos, qareen e sílfides, além de outros definidos pelo mestre — nem conjuradores arcanos.",
    sourcePage: 104,
  },
};

export const deities: Readonly<Record<string, Deity>> = Object.freeze(
  Object.fromEntries(
    Object.entries({
      ...baseDeities,
      ...minorDeities,
      ...minorGodsDeities,
    }).map(([id, deity]) => [
      id,
      {
        source: deity.minor ? SOURCE_GODS_OF_ARTON : SOURCE_BASE_BOOK,
        ...deity,
        allowedRaces: withHeroes(deity.allowedRaces, id, heroesRaceDevotees),
        allowedClasses: withHeroes(
          deity.allowedClasses,
          id,
          heroesClassDevotees,
        ),
        grantedPowers: [
          ...new Set([
            ...deity.grantedPowers,
            ...(godsOfArtonPowersByDeity[id] || []),
          ]),
        ],
      },
    ]),
  ),
);
