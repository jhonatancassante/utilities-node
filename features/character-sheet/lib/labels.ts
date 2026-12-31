import type { Adjustment } from "@/features/character-sheet/lib/vitals.ts";
import { heroesOfArtonRacePowers } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/race-powers.ts";
import { divineGifts } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/divine-gifts.ts";
import {
  distinctionPowers,
  distinctions,
} from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";
import { suraggelHeritages } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/suraggel-heritages.ts";
import { CRAFT_OPTIONS } from "@/features/character-sheet/lib/rules/craft.ts";
import { classFeatureDescriptions } from "@/features/character-sheet/lib/rules/data/class-feature-descriptions.ts";
import { classPowers } from "@/features/character-sheet/lib/rules/data/class-powers/index.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.ts";
import { generalPowers } from "@/features/character-sheet/lib/rules/data/general-powers.ts";
import { grantedPowers } from "@/features/character-sheet/lib/rules/data/granted-powers.ts";
import { originPowers } from "@/features/character-sheet/lib/rules/data/origin-powers.ts";
import { racePowers } from "@/features/character-sheet/lib/rules/data/race-powers.ts";
import { raceFeatureDescriptions } from "@/features/character-sheet/lib/rules/data/race-feature-descriptions.ts";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.ts";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.ts";
import { tormentaPowers } from "@/features/character-sheet/lib/rules/data/tormenta-powers.ts";
import { weapons } from "@/features/character-sheet/lib/rules/data/weapons.ts";

// Rótulos em português usados pela interface. Os ids ficam em inglês. Um id
// sem rótulo volta como o próprio id (nunca um texto inventado);
// `labels.test.ts` garante que nenhum id usado fica sem rótulo.

// Os nomes de habilidades vêm dos catálogos (`name`), que seguem o livro. As
// entradas específicas de uma classe usam a chave `classe:habilidade`.
function namesById(descriptions: Readonly<Record<string, { name: string }>>) {
  return Object.fromEntries(
    Object.entries(descriptions).map(([key, { name }]) => [
      key.split(":").pop()!,
      name,
    ]),
  );
}

export const FEATURE_LABELS: Readonly<Record<string, string>> = Object.freeze({
  ...namesById(raceFeatureDescriptions),
  ...namesById(classFeatureDescriptions),
});

export const PROFICIENCY_LABELS: Readonly<Record<string, string>> =
  Object.freeze({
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
export const CRAFT_SPECIALIZATION_LABELS: Readonly<Record<string, string>> =
  Object.freeze(
    Object.fromEntries(CRAFT_OPTIONS.map(({ id, name }) => [id, name])),
  );

// Especialização de perícia citada em pré-requisitos (ex.: Ofício (Alquimia)).
export const SKILL_REQUIREMENT_SPECIALIZATION_LABELS: Readonly<
  Record<string, string>
> = Object.freeze({
  alchemist: "Alquimia",
  armorer: "Armeiro",
  artisan: "Artesão",
  cook: "Culinária",
  engineer: "Engenhoqueiro",
  scribe: "Escriba",
});

// Escolhas raciais (chave da escolha e, quando fixos, seus valores).
export const RACE_CHOICE_LABELS: Readonly<Record<string, string>> =
  Object.freeze({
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

export const RACE_CHOICE_VALUE_LABELS: Readonly<Record<string, string>> =
  Object.freeze({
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

const labelOf = (labels: Readonly<Record<string, string>>, id: string) =>
  labels[id] ?? id;

export const getFeatureLabel = (id: string) => labelOf(FEATURE_LABELS, id);

// Além das categorias, o personagem pode ter proficiência com uma arma só.
export const getProficiencyLabel = (id: string) =>
  PROFICIENCY_LABELS[id] ??
  weapons.find((weapon) => weapon.id === id)?.name ??
  id;

export const getRaceChoiceLabel = (choiceId: string) =>
  labelOf(RACE_CHOICE_LABELS, choiceId);

export function getRaceChoiceValueLabel(value: string) {
  return (
    RACE_CHOICE_VALUE_LABELS[value] ??
    spells.find(({ id }) => id === value)?.name ??
    value
  );
}

export const getSkillName = (id: string) => skills[id]?.name ?? id;

export const getClassName = (id: string) => classes[id]?.name ?? id;

export const getDeityName = (id: string) => deities[id]?.name ?? id;

const allClassPowers = Object.values(classPowers).flat();

// Nome de qualquer poder (de origem, geral, concedido, da Tormenta, de classe)
// ou magia citado em pré-requisitos e seleções.
export function getPowerName(id: string) {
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

export function getDistinctionName(id: string) {
  return distinctions[id]?.name ?? id;
}

// Títulos dos grupos de poderes gerais nas listas de escolha.
export const POWER_CATEGORY_LABELS: Readonly<Record<string, string>> = {
  combat: "Poderes de combate",
  destiny: "Poderes de destino",
  magic: "Poderes de magia",
};

// "+3", "-1" ou "0".
export const signed = (value: number) =>
  value > 0 ? `+${value}` : String(value);

// Como o "Desfazer" chama um ajuste: "+3 PV" ou "PV em 20".
export const describeAdjustment = (
  { amount, replaces }: Adjustment,
  unit: string,
) => (replaces ? `${unit} em ${amount}` : `${signed(amount)} ${unit}`);
