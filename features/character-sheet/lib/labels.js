import { heroesOfArtonRacePowers } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/race-powers.js";
import { divineGifts } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/divine-gifts.js";
import {
  distinctionPowers,
  distinctions,
} from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.js";
import { suraggelHeritages } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/suraggel-heritages.js";
import { CRAFT_OPTIONS } from "@/features/character-sheet/lib/rules/craft.js";
import { classFeatureDescriptions } from "@/features/character-sheet/lib/rules/data/class-feature-descriptions.js";
import { classPowers } from "@/features/character-sheet/lib/rules/data/class-powers/index.js";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.js";
import { generalPowers } from "@/features/character-sheet/lib/rules/data/general-powers.js";
import { grantedPowers } from "@/features/character-sheet/lib/rules/data/granted-powers.js";
import { originPowers } from "@/features/character-sheet/lib/rules/data/origin-powers.js";
import { racePowers } from "@/features/character-sheet/lib/rules/data/race-powers.js";
import { raceFeatureDescriptions } from "@/features/character-sheet/lib/rules/data/race-feature-descriptions.js";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.js";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.js";
import { tormentaPowers } from "@/features/character-sheet/lib/rules/data/tormenta-powers.js";
import { weapons } from "@/features/character-sheet/lib/rules/data/weapons.js";

// Rótulos em português usados pela interface. Os ids ficam em inglês. Um id
// sem rótulo volta como o próprio id (nunca um texto inventado);
// `labels.test.js` garante que nenhum id usado fica sem rótulo.

// Os nomes de habilidades vêm dos catálogos (`name`), que seguem o livro. As
// entradas específicas de uma classe usam a chave `classe:habilidade`.
function namesById(descriptions) {
  return Object.fromEntries(
    Object.entries(descriptions).map(([key, { name }]) => [
      key.split(":").pop(),
      name,
    ]),
  );
}

export const FEATURE_LABELS = Object.freeze({
  ...namesById(raceFeatureDescriptions),
  ...namesById(classFeatureDescriptions),
});

export const PROFICIENCY_LABELS = Object.freeze({
  "simple-weapons": "Armas Simples",
  "martial-weapons": "Armas Marciais",
  "exotic-weapons": "Armas Exóticas",
  firearms: "Armas de Fogo",
  "light-armor": "Armaduras Leves",
  "heavy-armor": "Armaduras Pesadas",
  shields: "Escudos",
  "stone-axe-weapons":
    "Armas do Machado de Pedra (adaga, azagaia, clava, funda, lança, machadinha e tacape)",
  "chosen-weapon": "Arma Escolhida",
});

// Especialização de Ofício escolhida na ficha.
export const CRAFT_SPECIALIZATION_LABELS = Object.freeze(
  Object.fromEntries(CRAFT_OPTIONS.map(({ id, name }) => [id, name])),
);

// Especialização de perícia citada em pré-requisitos (ex.: Ofício (Alquimia)).
export const SKILL_REQUIREMENT_SPECIALIZATION_LABELS = Object.freeze({
  alchemist: "Alquimia",
  armorer: "Armeiro",
  artisan: "Artesão",
  cook: "Culinária",
  engineer: "Engenhoqueiro",
  scribe: "Escriba",
});

// Escolhas raciais (chave da escolha e, quando fixos, seus valores).
export const RACE_CHOICE_LABELS = Object.freeze({
  lineage: "Linhagem",
  heritage: "Herança planar (Deuses de Arton)",
  elementalResistance: "Resistência Elemental",
  elementalSource: "Fonte Elemental",
  posthumousMemory: "Memória Póstuma",
  songOfTheSeas: "Canto dos Mares",
  faerieMagic: "Magia das Fadas",
  dragonHeritage: "Herança Dracônica",
  dragonBlessings: "Bênção de Kallyadranoch",
  flockTalents: "Talentos do Bando",
  attributeSet: "Gênero",
  mechanicalWonder: "Maravilha Mecânica (no lugar de uma perícia)",
  energySource: "Fonte de Energia",
  chassis: "Chassi (Golens Despertos)",
  golemSize: "Tamanho (Golens Despertos)",
  familiarId: "Tipo de familiar",
  automatonType: "Tipo do autômato",
  partnerType: "Tipo do parceiro",
  sacredSpell: "Magia da Fonte Sagrada",
  duendeNature: "Natureza do duende",
  duendeSize: "Tamanho do duende",
  animalAttribute: "Atributo da natureza animal (+1)",
  fairyGifts: "Presentes de Magia e de Caos",
});

export const RACE_CHOICE_VALUE_LABELS = Object.freeze({
  ...Object.fromEntries(
    Object.values(heroesOfArtonRacePowers).map(({ id, name }) => [id, name]),
  ),
  animal: "Animal",
  vegetable: "Vegetal",
  mineral: "Mineral",
  tiny: "Minúsculo",
  strength: "Força",
  dexterity: "Destreza",
  constitution: "Constituição",
  intelligence: "Inteligência",
  wisdom: "Sabedoria",
  charisma: "Carisma",
  ...Object.fromEntries(suraggelHeritages.map(({ id, name }) => [id, name])),
  aggelus: "Aggelus",
  sulfure: "Sulfure",
  cold: "Frio",
  electricity: "Eletricidade",
  fire: "Fogo",
  acid: "Ácido",
  light: "Luz",
  darkness: "Trevas",
  water: "Água",
  air: "Ar",
  earth: "Terra",
  "trained-skill": "Perícia treinada",
  "general-power": "Poder geral",
  "humanoid-race-feature": "Habilidade de raça humanoide",
  // Nagah
  male: "Macho",
  female: "Fêmea",
  // Moreau (heranças)
  owl: "Coruja",
  hyena: "Hiena",
  fox: "Raposa",
  snake: "Serpente",
  buffalo: "Búfalo",
  rabbit: "Coelho",
  crocodile: "Crocodilo",
  cat: "Gato",
  lion: "Leão",
  wolf: "Lobo",
  bat: "Morcego",
  bear: "Urso",
  // Kallyanach (bênçãos)
  armament: "Armamento Kallyanach",
  "draconic-wings": "Asas Dracônicas",
  "elemental-scales": "Escamas Elementais",
  "arcane-practice": "Prática Arcana",
  "draconic-senses": "Sentidos Dracônicos",
  "dragon-breath": "Sopro de Dragão",
  // Mashin (fonte de energia)
  alchemical: "Alquímica",
  barro: "Barro",
  bronze: "Bronze",
  carne: "Carne",
  espelhos: "Espelhos",
  ferro: "Ferro",
  "gelo-eterno": "Gelo Eterno",
  pedra: "Pedra",
  sucata: "Sucata",
  small: "Pequeno",
  medium: "Médio",
  large: "Grande",
  elemental: "Elemental",
  sacred: "Sagrada",
  steam: "Vapor",
  // Mashin (maravilhas mecânicas)
  "elemental-adaptation": "Adaptação Elemental",
  "integrated-weapon": "Arma Acoplada",
  "elemental-weapon": "Arma Elemental",
  "aiming-aid": "Auxílio de Mira",
  "path-of-perfection": "Caminho da Perfeição",
  "repair-channeling": "Canalizar Reparos",
  "energy-cannon": "Canhão Energético",
  "alchemical-reservoir": "Reservatório Alquímico",
  "mana-dynamo": "Dínamo de Mana",
  "improved-legs": "Pernas Aprimoradas",
  // Kallyanach (arma natural do Armamento)
  tail: "Cauda",
  horns: "Chifres",
  bite: "Mordida",
  // Kobolds (talentos do bando)
  amontoados: "Amontoados",
  "armadilha-terrivel": "Armadilha Terrível",
  diferentao: "Diferentão",
  "ex-familiar": "Ex-Familiar",
  "o-ousado": "O Ousado",
  "os-do-fundo": "Os do Fundo",
  organizadinhos: "Organizadinhos",
  "pestes-oportunistas": "Pestes Oportunistas",
  "somos-explosivos": "Somos Explosivos",
  "tatica-de-enxame": "Tática de Enxame",
});

const labelOf = (labels, id) => labels[id] ?? id;

export const getFeatureLabel = (id) => labelOf(FEATURE_LABELS, id);

// Além das categorias, o personagem pode ter proficiência com uma arma só.
export const getProficiencyLabel = (id) =>
  PROFICIENCY_LABELS[id] ??
  weapons.find((weapon) => weapon.id === id)?.name ??
  id;

export const getCraftSpecializationLabel = (id) =>
  labelOf(CRAFT_SPECIALIZATION_LABELS, id);

export const getRaceChoiceLabel = (choiceId) =>
  labelOf(RACE_CHOICE_LABELS, choiceId);

export function getRaceChoiceValueLabel(value) {
  return (
    RACE_CHOICE_VALUE_LABELS[value] ??
    spells.find(({ id }) => id === value)?.name ??
    value
  );
}

export const getSkillName = (id) => skills[id]?.name ?? id;

export const getClassName = (id) => classes[id]?.name ?? id;

export const getDeityName = (id) => deities[id]?.name ?? id;

const allClassPowers = Object.values(classPowers).flat();

// Nome de qualquer poder (de origem, geral, concedido, da Tormenta, de classe)
// ou magia citado em pré-requisitos e seleções.
export function getPowerName(id) {
  return (
    originPowers[id]?.name ??
    racePowers[id]?.name ??
    generalPowers[id]?.name ??
    grantedPowers[id]?.name ??
    tormentaPowers[id]?.name ??
    distinctionPowers[id]?.name ??
    divineGifts[id]?.name ??
    allClassPowers.find((power) => power.id === id)?.name ??
    spells.find((spell) => spell.id === id)?.name ??
    id
  );
}

export function getDistinctionName(id) {
  return distinctions[id]?.name ?? id;
}
