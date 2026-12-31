import type {
  ActiveAttackRule,
  AttackSituation,
} from "@/features/character-sheet/lib/rules/data/attack-effects.ts";

const RESISTANCES = ["fortitude", "reflexes", "will"];

const resistances = (bonus: number) =>
  Object.fromEntries(RESISTANCES.map((id) => [id, bonus]));
const positive = (value = 0) => Math.max(0, value);
const charisma = ({ attributes }: AttackSituation) =>
  positive(attributes.charisma);
const totalLevel = ({ classLevels }: AttackSituation) =>
  Object.values(classLevels).reduce((sum, level) => sum + level, 0);
// Poderes da distinção além do que dá o efeito.
const others = ({ count }: AttackSituation, prefix: string) =>
  Math.max(0, count(prefix) - 1);
const isWeapon = ({ natural }: AttackSituation) => !natural;

type LastingRule = Omit<ActiveAttackRule, "lasts" | "id" | "source"> & {
  id: string;
  source?: string;
};

// Aura de Cura: 5 + Carisma no início de cada turno.
export const getAuraHealing = (situation: AttackSituation) =>
  situation.has("healing-aura") ? 5 + charisma(situation) : 0;

// Uma postura por vez (Mestre das Posturas permite duas e tira 1 PM do custo).
const stanceMana = ({ has }: AttackSituation) => (has("stance-master") ? 1 : 2);

const rules: readonly LastingRule[] = [
  // Classe
  {
    id: "bulwark",
    source: "bulwark-",
    label: "Baluarte (até o seu próximo turno)",
    mana: ({ rank }) => rank("bulwark-") / 2,
    oneTurn: true,
    effect: ({ rank }) => ({
      defense: rank("bulwark-"),
      skills: resistances(rank("bulwark-")),
    }),
  },
  {
    id: "holy-aura",
    label: "Aura Sagrada",
    mana: 1,
    sustained: true,
    effect: (situation) => ({
      skills: resistances(charisma(situation)),
      turnHitPoints: getAuraHealing(situation),
    }),
  },
  {
    id: "justice-blessing",
    label: "Égide Sagrada (se foi a sua bênção)",
    mana: 2,
    effect: (situation) => ({ defense: charisma(situation) }),
  },
  {
    id: "sacred-shield",
    label: "Escudo Sagrado",
    applies: ({ shield }) => shield,
    mana: 1,
    sustained: true,
    effect: (situation) => ({ note: `redução de dano ${charisma(situation)}` }),
  },
  {
    id: "paladin-virtue-patience",
    label: "Paciência (meditou uma rodada)",
    effect: { attack: 2, defense: 2, skills: { all: 2 } },
  },
  {
    id: "virtue-humility",
    label: "Humildade (rezou na 1ª rodada)",
    effect: (situation) => ({ temporaryMana: charisma(situation) }),
  },
  {
    id: "stance-impassable-wall",
    label: "Postura: Muralha Intransponível",
    applies: ({ shield }) => shield,
    mana: stanceMana,
    effect: { defense: 1, skills: { reflexes: 1 }, note: "deslocamento 3 m" },
  },
  {
    id: "stance-unshakable-tower",
    label: "Postura: Torre Inabalável",
    mana: stanceMana,
    effect: ({ attributes }) => ({
      defense: positive(attributes.constitution),
      note: "não pode se deslocar",
    }),
  },
  {
    id: "stance-spellbreaker",
    label: "Postura: Quebra-Magia",
    mana: stanceMana,
    effect: { note: "resistência a magia +2" },
  },
  {
    id: "wall-presence",
    label: "Presença de Muralha",
    mana: 1,
    sustained: true,
    effect: { note: "aura de 9 m" },
  },
  {
    id: "rustic-rage",
    label: "Fúria Rústica",
    applies: ({ isActive }) => isActive("rage"),
    mana: 5,
    effect: { turnHitPoints: 10 },
  },
  {
    id: "philosophers-stone",
    label: "Está com a Pedra Filosofal",
    effect: { turnHitPoints: 10 },
  },
  {
    id: "fungal-protection",
    label: "Proteção Fúngica",
    mana: 1,
    sustained: true,
    effect: { note: "1d8 de veneno em quem o atacar corpo a corpo" },
  },
  {
    id: "passion-loyalty",
    label: "Paixão: Lealdade (passou no teste)",
    effect: ({ rank }) => ({ attack: rank("duel-"), damage: rank("duel-") }),
  },
  {
    id: "passion-hospitality",
    label: "Paixão: Hospitalidade (passou no teste)",
    effect: ({ rank }) => ({
      defense: rank("duel-"),
      skills: resistances(rank("duel-")),
    }),
  },
  {
    id: "martial-dance",
    label: "Dança Marcial",
    // +1 (e +1 PM) no 6º, no 11º e no 16º nível de lutador.
    mana: (situation) => 2 + martialDanceSteps(situation),
    effect: (situation) => {
      const bonus = 2 + martialDanceSteps(situation);

      return {
        defense: bonus,
        skills: { acrobatics: bonus },
        note: `${bonus} em Enganação para fintar`,
      };
    },
  },
  {
    id: "arena-name",
    label: "Nome na Arena (passou no teste)",
    effect: { skills: { charisma: 2 }, note: "+2 a cada 10 acima da CD" },
  },
  {
    id: "battle-chess",
    label: "Xadrez de Batalha",
    mana: 1,
    effect: ({ has }) => {
      const bonus =
        2 +
        ["create-opportunity", "engagement-orders"].filter((id) => has(id))
          .length;

      return { defense: bonus, skills: { reflexes: bonus } };
    },
  },
  {
    id: "formidable-escape",
    label: "Fuga Formidável",
    mana: 1,
    effect: { skills: { acrobatics: 5, athletics: 5 }, note: "+3 m" },
  },
  {
    id: "warm-introduction",
    label: "Introdução Calorosa completa",
    effect: { damage: 2, skills: { charisma: 2 }, temporaryMana: 1 },
  },
  {
    id: "faith-gift",
    label: "Dádiva da Fé: Cólera Divina",
    applies: ({ has }) => has("energy:negative") || has("energy:any"),
    mana: ({ highestCircle }) => 2 * highestCircle,
    effect: ({ highestCircle }) => ({ damage: highestCircle }),
  },
  {
    id: "faith-gift-protection",
    source: "faith-gift",
    label: "Dádiva da Fé: Proteção Sagrada",
    applies: ({ has }) => has("energy:positive") || has("energy:any"),
    mana: ({ highestCircle }) => 2 * highestCircle,
    effect: ({ highestCircle }) => ({
      note: `redução de dano ${highestCircle}`,
    }),
  },
  {
    id: "sanctuary-of-resilience",
    label: "Sacrário da Resiliência",
    mana: 3,
    effect: { defense: 2, skills: resistances(2) },
  },
  {
    id: "twilight-auspice",
    label: "Auspício do Crepúsculo",
    applies: isWeapon,
    mana: 1,
    effect: { dice: "1d6" },
  },
  {
    id: "wild-feast",
    label: "Banquete Selvagem (em Forma Selvagem)",
    effect: (situation) => ({
      attributes: { strength: 2 },
      skills: { intimidation: 5 },
      temporaryHitPoints: 2 * totalLevel(situation),
    }),
  },
  // Distinções
  {
    id: "amazona-predadora",
    label: "Predadora",
    mana: (situation) => 2 + others(situation, "amazona-"),
    effect: (situation) => {
      const bonus = 1 + others(situation, "amazona-");

      return { attack: bonus, damage: bonus, skills: { all: bonus } };
    },
  },
  {
    id: "detetive-tracar-perfil",
    label: "Traçar Perfil",
    mana: 2,
    effect: ({ count }) => ({
      attack: count("detetive-"),
      skills: { all: count("detetive-") },
    }),
  },
  {
    id: "cacador-dragoes-destemor-inflamado",
    label: "Destemor Inflamado (sofreu efeito de medo)",
    effect: (situation) => {
      const bonus = 2 + Math.floor(others(situation, "cacador-dragoes-") / 2);

      return { attack: bonus, damage: bonus, skills: { all: bonus } };
    },
  },
  {
    id: "tirano-ira-draconica",
    label: "Ira Dracônica",
    mana: 3,
    effect: { attack: 2, damage: 2, note: "redução de dano 5" },
  },
  {
    id: "campeao-dojo-golpe-concentrado",
    label: "Golpe Concentrado",
    applies: ({ unarmed }) => unarmed,
    mana: 2,
    effect: { dice: "1d8" },
  },
  {
    id: "feerico-arma-da-floresta",
    label: "Arma da Floresta",
    applies: ({ name }) => /espada longa|florete/.test(name),
    mana: 1,
    effect: { steps: 1 },
  },
  {
    id: "pacificador-presenca-do-bem",
    label: "Presença do Bem",
    mana: 1,
    effect: { defense: 2, skills: resistances(2) },
  },
  {
    id: "khalmyr-manto-da-justica",
    label: "Manto da Justiça",
    mana: 3,
    sustained: true,
    effect: ({ attributes }) => ({
      note: `redução de dano ${positive(attributes.wisdom)}`,
    }),
  },
  {
    id: "marah-transe-dancante",
    label: "Transe Dançante",
    mana: 3,
    effect: (situation) => {
      const bonus = 2 + Math.floor(others(situation, "marah-") / 2);

      return {
        defense: bonus,
        skills: resistances(bonus),
        turnTemporaryHitPoints: situation.has("marah-contrapasso-do-espirito")
          ? 5 + charisma(situation)
          : 0,
      };
    },
  },
  // Raças
  {
    id: "allihanna-armor",
    label: "Armadura de Allihanna",
    mana: 1,
    effect: (situation) => ({
      defense:
        2 +
        (situation.has("arsenal-de-lisandra") ? situation.characterTier : 0),
    }),
  },
  {
    id: "elemental-weapon",
    label: "Arma Elemental",
    applies: isWeapon,
    mana: 2,
    effect: { dice: "1d6" },
  },
  {
    id: "improved-legs",
    label: "Pernas Aprimoradas",
    mana: 2,
    effect: { skills: { athletics: 5 }, note: "+6 m" },
  },
  {
    id: "camuflagem-mimetica",
    label: "Camuflagem Mimética",
    mana: 2,
    effect: ({ armored, heavyArmor }) => ({
      skills: { stealth: heavyArmor ? 2 : armored ? 5 : 10 },
      note: "menos com dois ou mais itens vestidos",
    }),
  },
  {
    id: "coro-sibilante",
    label: "Coro Sibilante",
    mana: 1,
    effect: { skills: { charisma: 2 } },
  },
  {
    id: "manipulacao-esqueletica",
    label: "Manipulação Esquelética: pilha de ossos",
    mana: 1,
    effect: { skills: { stealth: 5 } },
  },
  {
    id: "saliva-corrosiva",
    label: "Saliva Corrosiva (até acertar)",
    applies: isWeapon,
    effect: { dice: "1d6" },
  },
  // Poderes gerais
  {
    id: "lobo-solitario",
    label: "Sem aliados por perto (Lobo Solitário)",
    effect: { attack: 1, defense: 1, skills: { all: 1 } },
  },
  {
    id: "torcida",
    label: "Torcida",
    effect: { attack: 2, defense: 2, skills: { all: 2 } },
  },
  {
    id: "andarilho-urbano",
    label: "Está em uma cidade (Andarilho Urbano)",
    effect: { defense: 2, skills: { deception: 2, investigation: 2 } },
  },
  {
    id: "parede-de-escudos",
    label: "Parede de Escudos",
    applies: ({ shield }) => shield,
    effect: { defense: 5, note: "redução de dano 5" },
  },
  // Poderes concedidos
  {
    id: "percepcao-temporal",
    label: "Percepção Temporal",
    mana: 3,
    effect: (situation) => {
      const bonus = Math.min(
        positive(situation.attributes.wisdom),
        totalLevel(situation),
      );

      return { attack: bonus, defense: bonus, skills: { reflexes: bonus } };
    },
  },
  {
    id: "dom-da-verdade",
    label: "Dom da Verdade",
    mana: 2,
    effect: {
      skills: { insight: 5 },
      note: "+5 em Percepção contra Enganação e Furtividade",
    },
  },
  {
    id: "pilar-de-heredrimm",
    label: "Pilar de Heredrimm",
    mana: 2,
    effect: { defense: 2, note: "redução de dano 5, metade do deslocamento" },
  },
  {
    id: "barreira-de-coral",
    label: "Barreira de Coral",
    mana: 3,
    effect: { defense: 5 },
  },
  {
    id: "armadura-de-ossos",
    label: "Armadura de Ossos",
    mana: 2,
    effect: {
      defense: 2,
      skills: { intimidation: 2 },
      note: "redução de corte, frio e trevas 5",
    },
  },
  {
    id: "cancioneiro-da-esperanca",
    label: "Cancioneiro da Esperança",
    mana: 2,
    effect: { skills: { nonAttack: 2 }, note: "+3 m" },
  },
  {
    id: "exaltar-honra",
    label: "Exaltar Honra",
    mana: 2,
    effect: { skills: { diplomacy: 5, nobility: 5 } },
  },
  {
    id: "mar-revolto",
    label: "Mar Revolto",
    mana: 1,
    sustained: true,
    effect: { note: "aura de 6 m" },
  },
  {
    id: "espirito-animal",
    label: "Espírito Animal",
    mana: 2,
    effect: { temporaryHitPoints: 10 },
  },
  {
    id: "conjurar-arma",
    label: "Conjurar Arma",
    applies: ({ natural, melee, thrown }) => !natural && (melee || thrown),
    mana: 1,
    effect: { attack: 1, damage: 1 },
  },
  {
    id: "espada-justiceira",
    label: "Espada Justiceira",
    applies: ({ melee, natural, damageType }) =>
      melee && !natural && damageType.includes("slashing"),
    mana: 1,
    effect: { steps: 1 },
  },
  {
    id: "adaga-noturna",
    label: "Adaga Noturna",
    applies: ({ natural, damageType }) =>
      !natural && damageType.includes("piercing"),
    mana: 1,
    effect: { dice: "1d6" },
  },
  {
    id: "imolacao-sagrada",
    label: "Imolação Sagrada",
    applies: ({ melee }) => melee,
    mana: 1,
    sustained: true,
    effect: { dice: "1d6" },
  },
  // Poder Oculto: o d6 diz qual atributo aumenta.
  {
    id: "poder-oculto-forca",
    source: "poder-oculto",
    label: "Poder Oculto: 1 ou 2 no dado",
    mana: 2,
    effect: { attributes: { strength: 2 } },
  },
  {
    id: "poder-oculto-destreza",
    source: "poder-oculto",
    label: "Poder Oculto: 3 ou 4 no dado",
    mana: 2,
    effect: ({ heavyArmor }) => ({
      attributes: { dexterity: 2 },
      defense: heavyArmor ? 0 : 2,
    }),
  },
  {
    id: "poder-oculto-constituicao",
    source: "poder-oculto",
    label: "Poder Oculto: 5 ou 6 no dado",
    mana: 2,
    effect: { attributes: { constitution: 2 } },
  },
  {
    id: "despertar-do-gigante",
    label: "Despertar do Gigante",
    mana: 3,
    effect: { attributes: { strength: 1 } },
  },
  // Poderes da Tormenta
  {
    id: "empunhadura-rubra",
    label: "Empunhadura Rubra",
    mana: 1,
    // Vale em Luta: nos ataques à distância não entra.
    effect: ({ melee, tormentaPowers }) => {
      const bonus = 1 + Math.floor(Math.max(0, tormentaPowers - 1) / 2);

      return { attack: melee ? bonus : 0, skills: { fight: bonus } };
    },
  },
  {
    id: "armamento-aberrante",
    label: "Armamento Aberrante",
    applies: ({ natural, melee, thrown }) => !natural && (melee || thrown),
    mana: 1,
    effect: ({ tormentaPowers }) => ({
      steps: Math.floor(Math.max(0, tormentaPowers - 1) / 2),
    }),
  },
];

function martialDanceSteps({ classLevels }: AttackSituation) {
  return [6, 11, 16].filter((level) => (classLevels.fighter || 0) >= level)
    .length;
}

// Habilidades que ficam ligadas e mudam a ficha: ataque, dano, Defesa e perícias.
export const lastingEffectRules: readonly ActiveAttackRule[] = rules.map(
  (rule) => ({ source: rule.id, ...rule, lasts: true }),
);
