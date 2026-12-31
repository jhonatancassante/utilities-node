import {
  getAuraHealing,
  lastingEffectRules,
} from "@/features/character-sheet/lib/rules/data/lasting-effects.ts";
import type { AttributeModifiers } from "@/features/character-sheet/lib/rules/data/attributes.ts";

// O que uma habilidade muda no ataque. `dice` são dados extras, que o crítico
// não multiplica; `steps` são passos no dano da arma (Tabela 3-2).
export type AttackEffect = {
  attack?: number;
  damage?: number;
  dice?: string;
  steps?: number;
  threat?: number;
  multiplier?: number;
  // O que uma habilidade que dura a cena muda fora do ataque.
  defense?: number;
  // Por perícia, por atributo-chave, em todas (`all`) ou em todas menos os testes
  // de ataque (`nonAttack`).
  skills?: Readonly<Record<string, number>>;
  attributes?: AttributeModifiers;
  temporaryHitPoints?: number;
  temporaryMana?: number;
  // PV que recupera, e PV temporários que recebe, no início de cada turno.
  turnHitPoints?: number;
  turnTemporaryHitPoints?: number;
  // O que a ficha não soma, como redução de dano.
  note?: string;
};

// A arma e a situação do golpe, para a regra decidir se vale e quanto dá.
export type AttackSituation = {
  // Nome da arma sem acento, com o da arma comum que ela imita.
  name: string;
  melee: boolean;
  thrown: boolean;
  firing: boolean;
  natural: boolean;
  unarmed: boolean;
  // Arma leve ou ágil.
  agile: boolean;
  twoHanded: boolean;
  oneHandFree: boolean;
  firearm: boolean;
  magic: boolean;
  shield: boolean;
  heavyArmor: boolean;
  // Veste armadura, de qualquer tipo.
  armored: boolean;
  // "slashing", "piercing", "slashing/piercing"…
  damageType: string;
  // Lados do dado da arma (o 8 de "1d8").
  dieSides: number;
  attributes: AttributeModifiers;
  classLevels: Readonly<Record<string, number>>;
  // 1 (iniciante) a 4 (lenda).
  characterTier: number;
  highestCircle: number;
  // PM a gastar em Ataque Especial.
  specialAttackMana: number;
  // Quantos poderes da Tormenta o personagem tem.
  tormentaPowers: number;
  // Maior número no fim da habilidade: 3 para `rage-3`, 0 se não tiver.
  rank: (prefix: string) => number;
  // Dados da habilidade: "2d8" para `divine-strike-2d8`.
  diceOf: (prefix: string) => string | undefined;
  // Quantos poderes começam com `prefix`.
  count: (prefix: string) => number;
  // Tem o poder ou a habilidade.
  has: (id: string) => boolean;
  // Está com a habilidade ligada neste golpe.
  isActive: (id: string) => boolean;
};

export type AttackRule = {
  // Poder ou habilidade que dá o efeito; `rage-` vale para `rage-2`, `rage-3`…
  source?: string;
  label: string;
  applies?: (situation: AttackSituation) => boolean;
  effect: AttackEffect | ((situation: AttackSituation) => AttackEffect);
};

// Só vale quando o jogador liga: custa PM ou depende da cena.
export type ActiveAttackRule = AttackRule & {
  id: string;
  mana?: number | ((situation: AttackSituation) => number);
  // Dura a cena (ou mais): paga uma vez, ao ligar, e vale em todos os ataques.
  lasts?: boolean;
  // Mantida com 1 PM no início de cada turno (p. 227).
  sustained?: boolean;
  // Acaba no início do próximo turno.
  oneTurn?: boolean;
  // A ficha sabe quando vale; o jogador não liga nem desliga.
  automatic?: boolean;
};

const SWORD =
  /espada|florete|montante|cimitarra|katana|alfange|gladio|lamina da luz/;
const TRIDENT_GROUP = /azagaia|tridente|\blanca\b(?! montada| de justa)/;
const LANCE = /\blanca\b(?! montada| de justa)/;

const isSword = (name: string) => SWORD.test(name);

// Poderes que tornam ágeis armas que não são.
export const isAgileByPower = (name: string, has: (id: string) => boolean) =>
  (has("esgrima-elfica") && isSword(name)) ||
  (has("pirata-oceanico") && (TRIDENT_GROUP.test(name) || /arpao/.test(name)));

const constitution = ({ attributes }: AttackSituation) =>
  attributes.constitution || 0;
const charisma = ({ attributes }: AttackSituation) =>
  Math.max(0, attributes.charisma || 0);
const intelligence = ({ attributes }: AttackSituation) =>
  Math.max(0, attributes.intelligence || 0);
const isMelee = ({ melee }: AttackSituation) => melee;
const isNatural = ({ natural }: AttackSituation) => natural;
const isFirearm = ({ firearm }: AttackSituation) => firearm;
const meleeOrThrown = ({ melee, thrown }: AttackSituation) => melee || thrown;

// Somam sozinhos, sempre que a arma serve.
export const passiveAttackRules: readonly AttackRule[] = [
  // Raças
  {
    source: "master-of-the-trident",
    label: "Mestre do Tridente",
    applies: ({ name }) => TRIDENT_GROUP.test(name),
    effect: { damage: 2 },
  },
  {
    source: "sea-elf-ocean-arsenal",
    label: "Arsenal do Oceano",
    applies: ({ name }) => /arpao|tridente|\brede\b/.test(name),
    effect: { attack: 2 },
  },
  {
    source: "half-orc-orc-blood",
    label: "Sangue Orc",
    applies: meleeOrThrown,
    effect: { damage: 1 },
  },
  {
    source: "orc-ferocious",
    label: "Feroz",
    applies: meleeOrThrown,
    effect: { damage: 2 },
  },
  // Habilidades e poderes de classe
  {
    source: "wild-instinct-",
    label: "Instinto Selvagem",
    effect: ({ rank }) => ({ damage: rank("wild-instinct-") }),
  },
  {
    source: "cavalry-weapons",
    label: "Armas da Cavalaria",
    applies: ({ name }) =>
      /espada longa|espada bastarda|escudo leve|escudo pesado|lanca montada|lanca de justa|\bmaca\b|alabarda/.test(
        name,
      ),
    effect: { attack: 2, damage: 2 },
  },
  {
    source: "squire",
    label: "Escudeiro",
    applies: ({ natural }) => !natural,
    effect: { damage: 1 },
  },
  {
    source: "sharp-fangs",
    label: "Presas Afiadas",
    applies: isNatural,
    effect: { threat: 2 },
  },
  {
    source: "red-mage",
    label: "Mago Vermelho",
    applies: ({ agile, natural }) => agile && !natural,
    effect: ({ highestCircle }) => ({
      attack: highestCircle,
      damage: highestCircle,
    }),
  },
  {
    source: "toughened",
    label: "Trincado",
    applies: ({ unarmed }) => unarmed,
    effect: (situation) => ({ damage: constitution(situation) }),
  },
  {
    source: "cruel-blow",
    label: "Golpe Cruel",
    applies: ({ unarmed }) => unarmed,
    effect: { threat: 1 },
  },
  {
    source: "violent-blow",
    label: "Golpe Violento",
    applies: ({ unarmed }) => unarmed,
    effect: { multiplier: 1 },
  },
  { source: "champion", label: "Campeão", effect: { steps: 1 } },
  {
    // Escola Clássica: uma arma em uma mão e nada na outra.
    source: "duel-school:classic",
    label: "Escola Clássica",
    applies: ({ melee, natural, oneHandFree }) =>
      melee && !natural && oneHandFree,
    effect: ({ has }) => ({ damage: has("advanced-technique") ? 5 : 2 }),
  },
  {
    source: "lancer",
    label: "Lanceiro",
    applies: ({ name }) => LANCE.test(name),
    effect: ({ twoHanded }) => ({
      attack: 2,
      damage: 2,
      steps: twoHanded ? 1 : 0,
    }),
  },
  {
    source: "steel-enigma",
    label: "Enigma do Aço",
    applies: ({ natural, magic }) => !natural && !magic,
    effect: ({ dieSides }) => ({
      attack: 5,
      dice: dieSides ? `2d${dieSides}` : undefined,
    }),
  },
  // Poderes gerais e de raça
  { source: "precisao-letal", label: "Precisão Letal", effect: { threat: 1 } },
  {
    source: "arquearia-elfica",
    label: "Arquearia Élfica",
    applies: ({ name }) => /\barco\b/.test(name),
    effect: { damage: 2 },
  },
  {
    source: "atracao-pela-polvora",
    label: "Atração pela Pólvora",
    applies: isFirearm,
    effect: { attack: 1, damage: 2 },
  },
  {
    source: "esgrima-elfica",
    label: "Esgrima Élfica",
    applies: ({ name }) => isSword(name),
    effect: { attack: 1 },
  },
  {
    source: "estilo-classico",
    label: "Estilo Clássico",
    applies: ({ name, shield }) => isSword(name) && shield,
    effect: { damage: 2 },
  },
  {
    source: "ossos-afiados",
    label: "Ossos Afiados",
    applies: isNatural,
    effect: { damage: 2 },
  },
  {
    source: "arma-natural-aprimorada",
    label: "Arma Natural Aprimorada",
    applies: ({ natural, unarmed }) => natural && !unarmed,
    effect: { steps: 1, threat: 1 },
  },
  {
    source: "pirata-oceanico",
    label: "Pirata Oceânico",
    applies: ({ name }) => TRIDENT_GROUP.test(name) || /arpao/.test(name),
    effect: { attack: 2 },
  },
  {
    source: "arsenal-do-oceano",
    label: "Arsenal do Oceano",
    applies: ({ name }) => /tridente/.test(name),
    effect: { attack: 1, threat: 1 },
  },
];

// Ataque Especial: +4 por PM, no ataque ou no dano. Nos dois ao mesmo tempo, divide
// o bônus por igual e paga uma vez só.
const specialAttack = ({ specialAttackMana, isActive }: AttackSituation) =>
  (4 * specialAttackMana) /
  (isActive("special-attack") && isActive("special-damage") ? 2 : 1);

export const activeAttackRules: readonly ActiveAttackRule[] = [
  // De qualquer personagem
  {
    id: "flanking",
    label: "Flanqueando",
    // Desarmado, só com Briga ou Estilo Desarmado (p. 235).
    // O Código de Honra do cavaleiro proíbe.
    applies: ({ melee, unarmed, rank, has }) =>
      melee &&
      !has("code-of-honor") &&
      (!unarmed || has("estilo-desarmado") || rank("brawl-") > 0),
    effect: ({ has }) => ({
      attack: 2,
      damage:
        (has("espirito-da-alcateia") ? 2 : 0) +
        (has("moreau-wolf-pack") ? 2 : 0),
      threat: has("moreau-wolf-pack") ? 2 : 0,
    }),
  },
  {
    id: "charge",
    label: "Investida",
    applies: isMelee,
    effect: { attack: 2 },
  },
  // Classe
  {
    id: "rage",
    source: "rage-",
    label: "Fúria",
    applies: isMelee,
    mana: ({ rank }) => rank("rage-"),
    lasts: true,
    effect: ({ rank, has, natural, isActive }) => {
      const bonus = rank("rage-") * (has("titanic-rage") ? 2 : 1);
      const savage = natural && has("furia-natural") ? 1 : 0;

      const rigidity = has("savage-rigidity") ? bonus : 0;

      return {
        attack: bonus,
        damage: bonus,
        steps: savage,
        threat: savage,
        defense: rigidity,
        skills: { fortitude: rigidity },
        turnHitPoints:
          has("supernatural-regeneration") && isActive("under-half") ? 5 : 0,
        note: rigidity ? `redução de dano ${rigidity}` : undefined,
      };
    },
  },
  {
    id: "divine-strike",
    source: "divine-strike-",
    label: "Golpe Divino",
    applies: isMelee,
    mana: ({ rank, isActive }) => {
      const cost = rank("divine-strike-") + 1;

      return isActive("holy-avenger") ? Math.floor(cost / 2) : cost;
    },
    effect: (situation) => ({
      attack: charisma(situation),
      dice: situation.diceOf("divine-strike-"),
    }),
  },
  {
    id: "holy-avenger",
    source: "holy-avenger",
    label: "Vingador Sagrado",
    applies: isMelee,
    mana: 10,
    lasts: true,
    // Mais dois dados no Golpe Divino, que também custa metade.
    effect: ({ isActive }) =>
      isActive("divine-strike") ? { dice: "2d8" } : {},
  },
  {
    id: "duel",
    source: "duel-",
    label: "Duelo",
    mana: ({ rank, has }) =>
      Math.max(1, rank("duel-") - (has("um-contra-um") ? 1 : 0)),
    lasts: true,
    effect: ({ rank }) => ({ attack: rank("duel-"), damage: rank("duel-") }),
  },
  {
    id: "special-attack",
    source: "special-attack-",
    label: "Ataque Especial no ataque",
    mana: ({ specialAttackMana, isActive }) =>
      isActive("special-damage") && !isActive("special-attack")
        ? 0
        : specialAttackMana,
    effect: (situation) => ({ attack: specialAttack(situation) }),
  },
  {
    id: "special-damage",
    source: "special-attack-",
    label: "Ataque Especial no dano",
    mana: ({ specialAttackMana, isActive }) =>
      isActive("special-attack") ? 0 : specialAttackMana,
    effect: (situation) => ({ damage: specialAttack(situation) }),
  },
  {
    id: "sneak-attack",
    source: "sneak-attack-",
    label: "Ataque Furtivo",
    effect: ({ diceOf, has }) => ({
      dice: diceOf("sneak-attack-"),
      threat: has("sneaky-precision") ? 2 : 0,
    }),
  },
  {
    id: "prey-mark",
    source: "prey-mark-",
    label: "Marca da Presa",
    // 1 PM no 1º nível e +1 a cada quatro, um para cada dado da progressão.
    mana: ({ diceOf }) =>
      ["1d4", "1d8", "1d12", "2d8", "2d10"].indexOf(
        diceOf("prey-mark-") || "",
      ) + 1,
    lasts: true,
    effect: ({ diceOf, has }) => ({
      dice: diceOf("prey-mark-"),
      threat: has("weak-point") ? 2 : 0,
    }),
  },
  {
    id: "favored-enemy",
    source: "favored-enemy",
    label: "Marca da Presa contra o seu Inimigo",
    applies: ({ isActive }) => isActive("prey-mark"),
    // Dobra os dados da Marca e o bônus de Ponto Fraco.
    effect: ({ diceOf, has }) => ({
      dice: diceOf("prey-mark-"),
      threat: has("weak-point") ? 2 : 0,
    }),
  },
  {
    id: "inspiration",
    source: "inspiration-",
    label: "Inspiração",
    mana: ({ rank }) => rank("inspiration-") * 2,
    lasts: true,
    effect: ({ rank, has }) => ({
      attack: rank("inspiration-"),
      damage: has("martial-inspiration") ? rank("inspiration-") : 0,
      defense: has("resolute-inspiration") ? rank("inspiration-") : 0,
      skills: { all: rank("inspiration-") },
      temporaryHitPoints: has("invigorating-inspiration")
        ? 5 * rank("inspiration-")
        : 0,
    }),
  },
  {
    id: "magification",
    source: "magification-",
    label: "Magificação",
    lasts: true,
    effect: ({ rank }) => ({
      attack: rank("magification-"),
      damage: rank("magification-"),
    }),
  },
  {
    id: "martial-bravado",
    source: "martial-bravado",
    label: "Bravado Magimarcial (1 carga arcana)",
    effect: { dice: "1d6" },
  },
  {
    id: "combat-litany",
    source: "combat-litany-",
    label: "Ladainha de Combate",
    mana: ({ rank }) => rank("combat-litany-") * 2,
    lasts: true,
    sustained: true,
    // Conta como Aura Sagrada para os poderes de paladino.
    effect: (situation) => ({
      attack: situation.rank("combat-litany-"),
      damage: situation.rank("combat-litany-"),
      defense: situation.rank("combat-litany-"),
      turnHitPoints: getAuraHealing(situation),
    }),
  },
  {
    id: "special-sequence",
    source: "special-sequence-",
    label: "Sequência Especial completa",
    applies: ({ natural }) => !natural,
    mana: ({ rank }) => rank("special-sequence-") / 2 + 1,
    lasts: true,
    effect: ({ rank }) => ({
      attack: rank("special-sequence-"),
      damage: rank("special-sequence-"),
    }),
  },
  {
    id: "find-weakness",
    source: "find-weakness",
    label: "Encontrar Fraqueza",
    mana: 2,
    lasts: true,
    effect: { attack: 2 },
  },
  {
    id: "executor",
    source: "executor",
    label: "Executor (alvo com menos da metade dos PV)",
    effect: ({ classLevels }) => ({
      dice: ["1d6", "1d8", "1d10", "1d12", "2d8"][
        Math.min(4, Math.floor(((classLevels.warrior || 1) - 1) / 4))
      ],
    }),
  },
  {
    id: "skirmish",
    source: "skirmish",
    label: "Escaramuça",
    applies: ({ heavyArmor }) => !heavyArmor,
    effect: { dice: "1d8" },
  },
  {
    id: "first-blood",
    source: "first-blood",
    label: "Primeiro Sangue (1ª rodada)",
    effect: { attack: 2, steps: 2 },
  },
  {
    id: "killing-shot",
    source: "killing-shot",
    label: "Tiro de Abate (mirar)",
    applies: ({ melee }) => !melee,
    effect: { attack: 2, threat: 2 },
  },
  {
    id: "brave-mount",
    source: "brave-mount",
    label: "Montaria Corajosa",
    applies: isMelee,
    effect: { dice: "1d6" },
  },
  {
    id: "armed-tower",
    source: "armed-tower",
    label: "Torre Armada",
    mana: 1,
    lasts: true,
    oneTurn: true,
    effect: { damage: 5 },
  },
  {
    id: "convinced-charge",
    source: "convinced-charge",
    label: "Investida com Convicção",
    applies: ({ isActive }) => isActive("charge"),
    mana: 1,
    effect: (situation) => ({
      attack: charisma(situation),
      damage: charisma(situation),
    }),
  },
  {
    id: "stance-heavy-armament",
    source: "stance-heavy-armament",
    label: "Postura: Armamento Pesado",
    applies: ({ melee, twoHanded }) => melee && twoHanded,
    mana: ({ has }) => (has("stance-master") ? 1 : 2),
    lasts: true,
    effect: { damage: 2, skills: { fortitude: 2 } },
  },
  {
    id: "avenging-aura",
    source: "avenging-aura",
    label: "Aura Vingadora",
    // Vale enquanto a aura estiver ativa.
    applies: ({ melee, isActive }) =>
      melee && (isActive("holy-aura") || isActive("combat-litany")),
    automatic: true,
    effect: { dice: "1d6" },
  },
  {
    id: "martial-liturgy",
    source: "martial-liturgy",
    label: "Liturgia Marcial",
    applies: isMelee,
    effect: { attack: 2, damage: 2 },
  },
  {
    id: "ruthless",
    source: "ruthless",
    label: "Alvo vulnerável (Impiedoso)",
    effect: { attack: 2, damage: 2 },
  },
  {
    id: "warm-up",
    source: "warm-up",
    label: "Aquecimento",
    applies: ({ unarmed }) => unarmed,
    lasts: true,
    effect: (situation) => ({
      attack: Math.min(
        constitution(situation),
        situation.classLevels.fighter || 1,
      ),
    }),
  },
  {
    id: "en-garde",
    source: "en-garde",
    label: "En Garde",
    applies: ({ agile, natural }) => agile && !natural,
    mana: 1,
    lasts: true,
    effect: { threat: 2, defense: 2 },
  },
  {
    id: "touche",
    source: "touche",
    label: "Touché",
    applies: ({ melee, agile, natural }) => melee && agile && !natural,
    mana: 2,
    effect: { steps: 1, threat: 5 },
  },
  {
    id: "reckless-bravado",
    source: "reckless-bravado",
    label: "Bravata Imprudente vencida",
    lasts: true,
    effect: { attack: 2, threat: 2 },
  },
  {
    id: "whetstone",
    source: "whetstone",
    label: "Pedra de Amolar",
    applies: ({ melee, natural }) => melee && !natural,
    mana: intelligence,
    lasts: true,
    effect: (situation) => ({ damage: intelligence(situation) }),
  },
  {
    id: "aim-adjustment",
    source: "aim-adjustment",
    label: "Ajuste de Mira",
    applies: ({ melee }) => !melee,
    mana: intelligence,
    lasts: true,
    effect: (situation) => ({ damage: intelligence(situation) }),
  },
  {
    id: "field-workshop",
    source: "field-workshop",
    label: "Oficina de Campo",
    applies: ({ natural }) => !natural,
    mana: 2,
    lasts: true,
    effect: { attack: 1 },
  },
  // Poderes gerais
  {
    id: "ataque-poderoso",
    source: "ataque-poderoso",
    label: "Ataque Poderoso",
    applies: ({ melee, thrown, has }) =>
      melee || (thrown && has("arremesso-potente")),
    effect: { attack: -2, damage: 5 },
  },
  {
    id: "mira-apurada",
    source: "mira-apurada",
    label: "Mira Apurada (mirar)",
    applies: ({ melee }) => !melee,
    effect: { attack: 2, threat: 2 },
  },
  {
    id: "bravura-indomita",
    source: "bravura-indomita",
    label: "Dois ou mais inimigos adjacentes",
    effect: { attack: 2, threat: 2 },
  },
  {
    id: "mobilidade",
    source: "mobilidade",
    label: "Mobilidade (andou 6 m)",
    effect: { attack: 2 },
  },
  {
    id: "matador-de-monstros",
    source: "matador-de-monstros",
    label: "Alvo Grande ou maior",
    effect: { dice: "1d10" },
  },
  {
    id: "golpe-no-joelho",
    source: "golpe-no-joelho",
    label: "Golpe no Joelho",
    applies: isMelee,
    effect: { steps: 1, threat: 2 },
  },
  {
    id: "arma-amada",
    source: "arma-amada",
    label: "É a sua arma amada",
    applies: ({ natural }) => !natural,
    effect: { damage: 2 },
  },
  // Raças
  {
    id: "orc-ferocious-hurt",
    source: "orc-ferocious",
    label: "Sofreu dano (Feroz)",
    applies: meleeOrThrown,
    effect: { damage: 2 },
  },
  {
    id: "moreau-hyena-fearless",
    source: "moreau-hyena-fearless",
    label: "Alvo maior que você",
    effect: { damage: 2 },
  },
  {
    id: "gnoll-opportunist",
    source: "gnoll-opportunist",
    label: "Alvo ferido por outra criatura",
    effect: { damage: 2 },
  },
  // Poderes concedidos e da Tormenta
  {
    id: "furia-divina",
    source: "furia-divina",
    label: "Fúria Divina",
    applies: isMelee,
    mana: 2,
    lasts: true,
    effect: { attack: 2, damage: 2 },
  },
  {
    id: "um-contra-um",
    source: "um-contra-um",
    label: "Um Contra Um",
    // Quem tem Duelo só paga menos por ele.
    applies: ({ rank }) => rank("duel-") === 0,
    mana: 2,
    lasts: true,
    effect: { attack: 2, damage: 2 },
  },
  {
    id: "sangue-de-ferro",
    source: "sangue-de-ferro",
    label: "Sangue de Ferro",
    mana: 3,
    lasts: true,
    effect: { damage: 2 },
  },
  {
    id: "urro-divino",
    source: "urro-divino",
    label: "Urro Divino",
    mana: 1,
    effect: (situation) => ({ damage: Math.max(1, constitution(situation)) }),
  },
  {
    id: "inimigo-de-tenebra",
    source: "inimigo-de-tenebra",
    label: "Alvo morto-vivo",
    effect: { dice: "1d6" },
  },
  {
    id: "revoada-de-texugos",
    source: "revoada-de-texugos",
    label: "Revoada de Texugos",
    applies: isMelee,
    mana: 3,
    lasts: true,
    effect: { damage: 2 },
  },
  {
    id: "polvora-sagrada",
    source: "polvora-sagrada",
    label: "Pólvora Sagrada",
    applies: isFirearm,
    mana: 1,
    lasts: true,
    effect: { damage: 2, threat: 1 },
  },
  {
    id: "ginete-altivo",
    source: "ginete-altivo",
    label: "Montado em um cavalo",
    effect: { attack: 2 },
  },
  {
    id: "visco-rubro",
    source: "visco-rubro",
    label: "Visco Rubro",
    applies: isMelee,
    mana: 1,
    lasts: true,
    effect: ({ tormentaPowers }) => ({
      damage: 1 + Math.floor(Math.max(0, tormentaPowers - 1) / 2),
    }),
  },
  // Bônus em testes de perícia também valem no teste de ataque.
  {
    id: "coragem-aguerrida",
    source: "coragem-aguerrida",
    label: "Com metade dos PV ou menos (Coragem Aguerrida)",
    automatic: true,
    effect: { attack: 2, defense: 2, skills: { all: 2 } },
  },
  {
    id: "conviccao-ambiciosa",
    source: "conviccao-ambiciosa",
    label: "Em desvantagem (Convicção Ambiciosa)",
    effect: { attack: 2 },
  },
  ...lastingEffectRules,
];
