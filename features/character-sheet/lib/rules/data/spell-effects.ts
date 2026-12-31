// O que itens, poderes e habilidades mudam numa magia.
export type SpellEffect = {
  // Soma à CD do teste de resistência.
  difficulty?: number;
  // Soma ao limite de PM.
  limit?: number;
  // Reduz o custo em PM; `stacks` marca a redução que se soma às outras.
  reduction?: number;
  stacks?: boolean;
  halved?: boolean;
  // PM a mais, só para aprimoramentos.
  enhancementMana?: number;
  // Nos dados de dano ou de cura.
  bonus?: number;
  perDie?: number;
  dice?: string;
  // Dados a mais do mesmo tipo.
  sameDice?: number;
  // Categorias que os dados sobem (no máximo d12).
  steps?: number;
};

export type SpellSituation = {
  id: string;
  type: string;
  school: string;
  range?: string;
  classId?: string;
  classPath?: string;
  damages: boolean;
  heals: boolean;
  resistance: string;
  // Tipos de dano citados na magia ("fogo", "frio").
  damageTypes: readonly string[];
  attributeValue: number;
  highestCircle: number;
  tormentaPowers: number;
  grantedPowers: number;
  // Tipo de dano da linhagem dracônica.
  bloodlineDamage?: string;
  bloodlineId?: string;
  // A magia também foi aprendida por outra fonte.
  learnedTwice: boolean;
  has: (id: string) => boolean;
  // O item está em uso (ou basta tê-lo, se não ocupa mão nem corpo).
  uses: (itemId: string) => boolean;
  // Escolas escolhidas num poder.
  schoolsOf: (powerId: string) => readonly string[];
  // Magias escolhidas em Foco em Magia e em Especialização em Magia.
  focusSpellsOf: (powerId: string) => readonly string[];
};

export type SpellRule = {
  id: string;
  label: string;
  applies: (situation: SpellSituation) => boolean;
  effect: SpellEffect | ((situation: SpellSituation) => SpellEffect);
  // Só um esotérico ajuda em cada magia (p. 160).
  esoteric?: boolean;
  // Depende da cena ou de algo que a ficha não guarda: o jogador liga.
  // `on` já vem ligada.
  choice?: "on" | "off";
};

const arcane = ({ type }: SpellSituation) => type === "arcane";
const divine = ({ type }: SpellSituation) => type === "divine";
const inSchool =
  (...schools: string[]) =>
  ({ school }: SpellSituation) =>
    schools.includes(school);
const deals =
  (type: string) =>
  ({ damageTypes }: SpellSituation) =>
    damageTypes.includes(type);
const damages = (situation: SpellSituation) => situation.damages;

// Regra de um item em uso.
const item = (
  id: string,
  label: string,
  effect: SpellRule["effect"],
  when: SpellRule["applies"] = () => true,
  extra: Partial<SpellRule> = {},
): SpellRule => ({
  id,
  label,
  effect,
  applies: (situation) => situation.uses(id) && when(situation),
  ...extra,
});
const esoteric = (
  id: string,
  label: string,
  effect: SpellRule["effect"],
  when?: SpellRule["applies"],
  extra?: Partial<SpellRule>,
) => item(id, label, effect, when, { esoteric: true, ...extra });
// Regra de um poder ou habilidade.
const power = (
  id: string,
  label: string,
  effect: SpellRule["effect"],
  when: SpellRule["applies"] = () => true,
  choice?: SpellRule["choice"],
): SpellRule => ({
  id,
  label,
  effect,
  applies: (situation) => situation.has(id) && when(situation),
  choice,
});

// Poder que melhora uma magia escolhida. Entra sozinho nela. Sem a escolha (poder
// ganho na criação ou ficha antiga), o jogador diz se é esta.
const focusPower = (
  id: string,
  label: string,
  effect: SpellEffect,
): SpellRule[] => [
  power(id, label, effect, (spell) =>
    spell.focusSpellsOf(id).includes(spell.id),
  ),
  power(
    id,
    `${label}: é a magia escolhida`,
    effect,
    ({ focusSpellsOf }) => !focusSpellsOf(id).length,
    "off",
  ),
];

// Itens que lançam a magia: quem já a conhece paga menos.
const SPELL_ITEMS: readonly [string, string, string[], SpellEffect][] = [
  ["anel-de-telecinesia", "Anel de Telecinesia", ["telecinesia"], {}],
  ["manto-da-aranha", "Manto da Aranha", ["teia"], {}],
  [
    "elmo-do-teletransporte",
    "Elmo do Teletransporte",
    ["salto-dimensional", "teletransporte"],
    {},
  ],
  [
    "orbe-das-tempestades",
    "Orbe das Tempestades",
    ["controlar-o-clima", "furia-do-panteao"],
    {},
  ],
  [
    "chifre-de-unicornio",
    "Chifre de Unicórnio",
    ["curar-ferimentos", "purificacao"],
    { stacks: true },
  ],
  ["anel-da-beleza-ilusoria", "Anel da Beleza Ilusória", ["enfeiticar"], {}],
  ["anel-da-chama-dancante", "Anel da Chama Dançante", ["controlar-fogo"], {}],
  ["calice-das-mares", "Cálice das Marés", ["controlar-agua"], {}],
  [
    "gema-da-purificacao",
    "Gema da Purificação",
    ["purificacao"],
    { stacks: true },
  ],
  ["mascara-da-raposa", "Máscara da Raposa", ["imagem-espelhada"], {}],
  [
    "saco-dos-ventos-silenciosos",
    "Saco dos Ventos Silenciosos",
    ["criar-elementos", "queda-suave", "suporte-ambiental"],
    {},
  ],
];

export const spellRules: readonly SpellRule[] = [
  // Magias concedidas dizem: "Se aprender esta magia de novo, –1 PM".
  {
    id: "learned-twice",
    label: "Magia aprendida mais de uma vez",
    applies: ({ learnedTwice }) => learnedTwice,
    effect: { reduction: 1 },
  },
  // Esotéricos
  esoteric(
    "arcane-staff",
    "Cajado arcano",
    { limit: 1, difficulty: 1 },
    arcane,
  ),
  esoteric("crystal-orb", "Orbe cristalino", { limit: 1 }, arcane),
  esoteric("arcane-wand", "Varinha arcana", { difficulty: 1 }, arcane),
  esoteric("hermetic-tome", "Tomo hermético", { difficulty: 2 }, arcane, {
    choice: "on",
  }),
  esoteric(
    "powder-pouch",
    "Bolsa de pó",
    { enhancementMana: 2 },
    inSchool("enchantment", "illusion"),
  ),
  esoteric(
    "war-tome",
    "Tomo de guerra",
    { enhancementMana: 1 },
    inSchool("evocation"),
  ),
  esoteric(
    "silver-medallion",
    "Medalhão de prata",
    { reduction: 1 },
    ({ range }) => range === "pessoal",
  ),
  esoteric(
    "elemental-scepter",
    "Cetro elemental",
    { sameDice: 1 },
    ({ damageTypes }) =>
      ["ácido", "eletricidade", "fogo", "frio"].some((type) =>
        damageTypes.includes(type),
      ),
    { choice: "on" },
  ),
  esoteric("lich-rib", "Costela de lich", { dice: "1d6" }, damages),
  esoteric("prayer-beads", "Rosário", { limit: 1 }, divine),
  esoteric(
    "sanctified-monstrance",
    "Ostensório santificado",
    { reduction: 1, stacks: true },
    undefined,
    { choice: "off" },
  ),
  esoteric(
    "varinha-milenar",
    "Varinha Milenar",
    { difficulty: 4, steps: 1 },
    arcane,
  ),
  esoteric(
    "calice-sagrado",
    "Cálice Sagrado",
    { reduction: 2, perDie: 1 },
    divine,
  ),
  esoteric(
    "pilao-conspurcado",
    "Pilão Conspurcado",
    { reduction: 1, difficulty: 2 },
    inSchool("enchantment", "necromancy"),
  ),
  // Outros itens
  item("stole", "Estola", { difficulty: 2 }, divine, { choice: "off" }),
  item(
    "mystic-flute",
    "Flauta mística",
    { difficulty: 1 },
    ({ classId }) => classId === "bard",
  ),
  item(
    "simbolo-abencoado",
    "Símbolo Abençoado",
    { reduction: 1, stacks: true },
    divine,
  ),
  item("amuleto-do-abutre", "Amuleto do Abutre", { difficulty: 5 }, arcane),
  item(
    "gema-da-profanacao",
    "Gema da Profanação",
    { reduction: 2 },
    deals("trevas"),
  ),
  item(
    "coracao-do-inverno",
    "Coração do Inverno",
    { steps: 1 },
    ({ id }) => id === "raio-polar",
  ),
  item(
    "colar-das-bolas-de-fogo",
    "Colar das Bolas de Fogo",
    { enhancementMana: 2 },
    ({ id }) => id === "bola-de-fogo",
  ),
  item(
    "lampada-da-ilusao-impecavel",
    "Lâmpada da Ilusão Impecável",
    { enhancementMana: 2, difficulty: 5 },
    ({ id }) => id === "criar-ilusao",
  ),
  item(
    "coroa-da-majestade-distorcida",
    "Coroa da Majestade Distorcida",
    { difficulty: 2 },
    ({ id }) => id === "comando",
  ),
  item(
    "monastic-habit",
    "Hábito monástico",
    { difficulty: 2 },
    ({ id }) => id === "tranquilidade",
  ),
  ...SPELL_ITEMS.map(([id, label, spellIds, extra]) =>
    item(id, label, { reduction: 1, ...extra }, (situation) =>
      spellIds.includes(situation.id),
    ),
  ),
  // Linhagens do feiticeiro (Herança Aprimorada)
  power(
    "improved-heritage",
    "Linhagem dracônica",
    { reduction: 1, perDie: 1 },
    ({ bloodlineId, bloodlineDamage, damageTypes, classId }) =>
      classId === "arcanist" &&
      bloodlineId === "draconic" &&
      damageTypes.includes(bloodlineDamage || ""),
  ),
  power(
    "improved-heritage",
    "Linhagem feérica",
    { reduction: 1, difficulty: 2 },
    (situation) =>
      situation.bloodlineId === "fey" &&
      inSchool("enchantment", "illusion")(situation),
  ),
  power(
    "improved-heritage",
    "Linhagem abençoada",
    { reduction: 1 },
    (situation) => situation.bloodlineId === "blessed" && divine(situation),
  ),
  {
    ...power(
      "improved-heritage",
      "Escolhida para a Linhagem Rubra",
      { reduction: 1 },
      ({ bloodlineId }) => bloodlineId === "red",
      "off",
    ),
    id: "red-heritage",
  },
  // Poderes e habilidades de classe
  power(
    "arcane-battle",
    "Arcano de Batalha",
    ({ attributeValue }) => ({
      bonus: Math.max(0, attributeValue),
    }),
    damages,
  ),
  power(
    "arcane-strengthening",
    "Fortalecimento Arcano",
    ({ highestCircle }) => ({ difficulty: highestCircle >= 4 ? 2 : 1 }),
  ),
  power(
    "school-specialist",
    "Especialista em Escola",
    { difficulty: 2 },
    ({ school, schoolsOf }) => schoolsOf("school-specialist").includes(school),
  ),
  power(
    "school-master",
    "Mestre em Escola",
    { reduction: 1 },
    ({ school, schoolsOf }) => schoolsOf("school-specialist").includes(school),
  ),
  power(
    "draconic-apotheosis",
    "Apoteose Dracônica",
    { perDie: 1 },
    ({ bloodlineDamage, damageTypes }) =>
      damageTypes.includes(bloodlineDamage || ""),
  ),
  power(
    "red-apotheosis",
    "Apoteose Rubra",
    ({ tormentaPowers }) => ({ bonus: tormentaPowers }),
    deals("psíquico"),
  ),
  power("mystic-shaman", "Xamã Místico", { difficulty: 1 }),
  power("winter-aspect", "Aspecto do Inverno", { perDie: 1 }, deals("frio")),
  power("force-of-nature", "Força da Natureza", {
    reduction: 2,
    difficulty: 2,
  }),
  {
    ...power(
      "force-of-nature",
      "Em terreno natural (Força da Natureza)",
      { reduction: 2, stacks: true, difficulty: 2 },
      undefined,
      "off",
    ),
    id: "force-of-nature-terrain",
  },
  power(
    "devotion-strength",
    "Força da Devoção",
    ({ grantedPowers }) => ({ difficulty: Math.floor(grantedPowers / 2) }),
    ({ classId }) => classId === "cleric",
  ),
  power(
    "energized-holy-symbol",
    "Símbolo Sagrado Energizado",
    { reduction: 1 },
    divine,
    "on",
  ),
  power(
    "nature-oracle",
    "Oráculo da Natureza",
    { difficulty: 2, enhancementMana: 2 },
    undefined,
    "off",
  ),
  power(
    "dominion-over-death",
    "Domínio Sobre a Morte",
    { halved: true },
    inSchool("necromancy"),
  ),
  power(
    "complete-artist",
    "Sob Inspiração (Artista Completo)",
    { halved: true },
    undefined,
    "off",
  ),
  power(
    "martial-bravado",
    "Gastar 1 carga marcial",
    { reduction: 1 },
    undefined,
    "off",
  ),
  power(
    "land-bond",
    "No terreno do sítio sagrado",
    { reduction: 1, stacks: true },
    undefined,
    "off",
  ),
  power(
    "arcane-high-magic",
    "Alta Arcana",
    { halved: true },
    (situation) => arcane(situation) && Boolean(situation.classId),
  ),
  // Poderes gerais e de raça
  power("magia-ilimitada", "Magia Ilimitada", ({ attributeValue }) => ({
    limit: Math.max(0, attributeValue),
  })),
  ...focusPower("foco-em-magia", "Foco em Magia", {
    reduction: 1,
    stacks: true,
  }),
  ...focusPower("especializacao-em-magia", "Especialização em Magia", {
    difficulty: 2,
  }),
  power(
    "wishes",
    "Alguém pediu esta magia (Desejos)",
    { reduction: 1 },
    undefined,
    "off",
  ),
];

// Catalisadores: de uso único, um por magia (p. 161).
export const catalystRules: readonly SpellRule[] = [
  item("fire-berry", "Baga-de-fogo", { dice: "1d6" }, damages),
  item("dragon-tooth", "Dente-de-dragão", { sameDice: 1 }, damages),
  item("abyssal-essence", "Essência abissal", { steps: 1 }, deals("fogo")),
  item("lilac-lichen", "Líquen lilás", { dice: "1d6" }, damages),
  item("purple-moss", "Musgo púrpura", { difficulty: 2 }, inSchool("illusion")),
  item(
    "monster-bones",
    "Ossos de monstro",
    { difficulty: 2 },
    inSchool("necromancy"),
  ),
  item(
    "crystal-dust",
    "Pó de cristal",
    { reduction: 1, stacks: true },
    inSchool("enchantment"),
  ),
  item(
    "chalk-powder",
    "Pó de giz",
    { reduction: 1, stacks: true },
    inSchool("conjuration"),
  ),
  item(
    "verdant-branch",
    "Ramo verdejante",
    { perDie: 1 },
    ({ heals }) => heals,
  ),
  item("salt-bag", "Saco de sal", { difficulty: 2 }, inSchool("abjuration")),
  item(
    "amber-pebble",
    "Seixo de âmbar",
    { reduction: 1, stacks: true },
    inSchool("transmutation"),
  ),
  item("graveyard-soil", "Terra de cemitério", { dice: "1d6" }, damages),
  item("mineral-corrosive", "Corrosivo mineral", { steps: 1 }, deals("ácido")),
  item("extreme-ice", "Gelo extremo", { steps: 1 }, deals("frio")),
  item(
    "crystallized-ray",
    "Raio cristalizado",
    { steps: 1 },
    deals("eletricidade"),
  ),
  item(
    "tongue-piece",
    "Pedaço de língua",
    { difficulty: 1 },
    ({ resistance }) => resistance.includes("Fortitude"),
  ),
  item(
    "consecrated-ribbon",
    "Fitilho consagrado",
    { enhancementMana: 1 },
    divine,
  ),
  item(
    "sequin",
    "Lantejoula",
    { reduction: 1, stacks: true },
    inSchool("illusion"),
  ),
  item("light-vial", "Frasco de luz", { difficulty: 2 }, deals("luz")),
  item(
    "shadow-stone",
    "Pedra de sombras",
    { reduction: 1, stacks: true },
    deals("trevas"),
  ),
];
