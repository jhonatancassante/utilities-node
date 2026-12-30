import type { ItemEffects } from "./items.ts";
import { threatsOfArtonItemEffects } from "@/features/character-sheet/lib/rules/data/books/ameacas-de-arton/item-effects.ts";

// Efeitos de itens gerais (Tabela 3-6 e descrições, pp. 157–161 do livro).
//
// - `slot`: "worn" (precisa ser vestido) ou "held" (precisa ser empunhado,
//   com `hands` mãos). Só itens com benefício mecânico entram nos limites de
//   uso (4 vestidos, 2 empunhados).
// - `skillBonuses`: bônus fixos aplicados à ficha enquanto o item está em uso
//   (testes de resistência também são perícias: fortitude, reflexes, will).
// - `manaBonus`: PM extra, só para as classes listadas em `classIds`.
// - `requiresDeity`: o benefício só vale para quem é devoto de uma divindade.
// - `effect`: texto do efeito, parafraseado do livro. Efeitos condicionais ou
//   de magia ficam só no texto, pois dependem da situação de jogo.
const SAVES = { fortitude: 1, reflexes: 1, will: 1 };

const baseItemEffects: Record<string, ItemEffects> = {
  // Equipamento de aventura
  "holy-symbol": {
    slot: "worn",
    skillBonuses: SAVES,
    requiresDeity: true,
    effect:
      "Vestido ou empunhado, concede +1 em testes de resistência a devotos da divindade do símbolo.",
  },

  // Ferramentas
  "elven-lute": {
    slot: "held",
    hands: 2,
    effect:
      "Empunhado, permite usar Inspiração como ação de movimento. Conta como instrumento musical (duas mãos).",
  },
  "mystic-flute": {
    slot: "held",
    hands: 2,
    effect:
      "Empunhada por um bardo, aumenta em +1 a CD das magias dele. Conta como instrumento musical (duas mãos).",
  },
  "deep-drum": {
    slot: "held",
    hands: 2,
    effect:
      "Empunhado, dobra o alcance de Inspiração e das Músicas de Bardo. Conta como instrumento musical (duas mãos).",
  },
  "musical-instrument": {
    slot: "held",
    hands: 2,
    effect:
      "Precisa ser empunhado com as duas mãos para dar benefícios e para usar Músicas de Bardo.",
  },
  "travel-equipment": {
    effect: "Sem este item, –5 em Sobrevivência para fazer acampamento.",
  },
  "disguise-kit": {
    effect: "Sem este item, –5 em Enganação para disfarce.",
  },
  lockpicks: {
    effect: "Sem este item, –5 em Ladinagem para abrir fechaduras.",
  },
  "craft-tools": {
    effect: "Sem os instrumentos do Ofício, –5 nessa perícia.",
  },
  "medicine-kit": { effect: "Sem este item, –5 em Cura." },
  spyglass: {
    effect: "+5 em Percepção para observar coisas em alcance longo ou além.",
  },
  saddle: {
    effect:
      "Montado sem sela, –5 em Cavalgar. Usada no animal, não ocupa espaço de carga.",
  },

  // Vestuário (todos precisam ser vestidos)
  "peasant-rags": {
    slot: "worn",
    effect:
      "+2 em Investigação para interrogar; –2 em perícias de Carisma contra quem valoriza classe social.",
  },
  bandana: {
    slot: "worn",
    skillBonuses: { intimidation: 1 },
    effect: "+1 em Intimidação.",
  },
  "reinforced-boots": {
    slot: "worn",
    effect:
      "Aumentam o deslocamento em +1,5m se ele for reduzido por terreno difícil.",
  },
  "puffy-shirt": {
    slot: "worn",
    skillBonuses: { performance: 1 },
    effect: "+1 em Atuação.",
  },
  "flowing-cape": {
    slot: "worn",
    skillBonuses: { deception: 1 },
    effect: "+1 em Enganação.",
  },
  "heavy-cape": {
    slot: "worn",
    skillBonuses: { fortitude: 1 },
    effect: "+1 em Fortitude.",
  },
  "long-coat": {
    slot: "worn",
    armorPenalty: -2,
    effect: "+5 em Fortitude contra frio, mas penalidade de armadura de –2.",
  },
  "arcane-hat": {
    slot: "worn",
    manaBonus: { amount: 1, classIds: ["arcanist"] },
    effect: "+1 PM, apenas para quem possui o Caminho do Arcanista.",
  },
  "helmet-ornament": {
    slot: "worn",
    effect: "Resistência a medo +2.",
  },
  "hermit-rags": {
    slot: "worn",
    skillBonuses: { animalHandling: 2 },
    effect:
      "+2 em Adestramento; –2 em Diplomacia e em Investigação para interrogar.",
  },
  "herb-hat": {
    slot: "worn",
    skillBonuses: { will: 1 },
    effect: "+1 em Vontade.",
  },
  "kid-gloves": {
    slot: "worn",
    skillBonuses: { thievery: 1 },
    effect: "+1 em Ladinagem.",
  },
  gauntlet: {
    slot: "worn",
    effect:
      "Torna letal o dano de ataques desarmados e conta como arma para melhorias e encantos.",
  },
  "camouflage-cloak": {
    slot: "worn",
    effect: "+2 em Furtividade no terreno para o qual foi feito.",
  },
  "ecclesiastical-cloak": {
    slot: "worn",
    skillBonuses: { religion: 1 },
    effect: "+1 em Religião.",
  },
  "mystic-robe": {
    slot: "worn",
    skillBonuses: { mysticism: 1 },
    effect: "+1 em Misticismo.",
  },
  "suede-shoes": {
    slot: "worn",
    skillBonuses: { acrobatics: 1 },
    effect: "+1 em Acrobacia.",
  },
  tabard: {
    slot: "worn",
    skillBonuses: { diplomacy: 1 },
    effect: "+1 em Diplomacia.",
  },
  "court-attire": {
    slot: "worn",
    effect:
      "Em ambientes da nobreza, quem não o veste sofre –5 em perícias de Carisma.",
  },
  "silk-robe": {
    slot: "worn",
    skillBonuses: { reflexes: 1 },
    effect: "+1 em Reflexos.",
  },

  // Esotéricos (empunhados com a mão que gesticula; uma magia só recebe o
  // benefício de um esotérico por vez)
  "powder-pouch": {
    slot: "held",
    hands: 1,
    effect:
      "Em magias de encantamento ou ilusão, +2 PM para gastar em aprimoramentos.",
  },
  "arcane-staff": {
    slot: "held",
    hands: 2,
    effect:
      "Aumenta em +1 o limite de PM e a CD das magias arcanas. Empunhado com duas mãos; funciona como bordão.",
  },
  "elemental-scepter": {
    slot: "held",
    hands: 1,
    effect:
      "Magias que causam dano do tipo da pedra (ácido, eletricidade, fogo ou frio) causam um dado extra do mesmo tipo.",
  },
  "lich-rib": {
    slot: "held",
    hands: 1,
    effect:
      "Magias causam +1d6 de dano de trevas, mas você não recupera PV por efeitos mágicos de cura enquanto o empunha.",
  },
  "ent-finger": {
    slot: "held",
    hands: 1,
    effect:
      "Ao gastar ao menos 1 PM em uma magia, role 1d4: com 4, recupera 1 PM.",
  },
  "iron-glove": {
    slot: "held",
    hands: 1,
    effect:
      "Magias arcanas pessoais que dão bônus na Defesa ou em resistências têm o bônus aumentado em +1.",
  },
  "silver-medallion": {
    slot: "held",
    hands: 1,
    effect: "Reduz em –1 PM o custo de magias de alcance pessoal.",
  },
  "crystal-orb": {
    slot: "held",
    hands: 1,
    effect: "Aumenta em +1 o limite de PM gasto em magias arcanas.",
  },
  "hermetic-tome": {
    slot: "held",
    hands: 1,
    effect: "+2 na CD das magias arcanas de uma escola específica.",
  },
  "arcane-wand": {
    slot: "held",
    hands: 1,
    effect: "+1 na CD das magias arcanas.",
  },
};

export const itemEffects: Readonly<Record<string, ItemEffects>> = Object.freeze(
  {
    ...baseItemEffects,
    ...threatsOfArtonItemEffects,
  },
);
