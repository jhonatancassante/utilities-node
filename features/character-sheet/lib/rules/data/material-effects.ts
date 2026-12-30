type PieceMaterialEffects = {
  ignoreExtraDamageChance?: number;
  damageReduction?: number;
  damageReductionByType?: Record<string, number>;
  attackFailureChance?: number;
  armorPenaltyReduction?: number;
  maxDexterityInDefense?: number;
  magicResistance?: number;
};

export type MaterialEffects = {
  light?: PieceMaterialEffects;
  heavy?: PieceMaterialEffects;
  shield?: PieceMaterialEffects;
  any?: { charismaSkillPenalty?: number; spaceReduction?: number };
};

// Efeitos numéricos de materiais especiais em armaduras e escudos (pp. 166–167).
// Chaves: `light` (armadura leve), `heavy` (armadura pesada) e `shield`.
//
// - ignoreExtraDamageChance: % de chance de ignorar dano extra de crítico/furtivo
// - damageReduction: RD geral; damageReductionByType: RD por tipo de dano
// - attackFailureChance: % de falha em cada ataque contra o usuário
// - armorPenaltyReduction: redução da penalidade de armadura
// - maxDexterityInDefense: limite de Destreza na Defesa (armadura pesada)
// - magicResistance: bônus de resistência a magia
// Efeitos de qualquer item do material: `charismaSkillPenalty` (perícias de
// Carisma exceto Intimidação) e `spaceReduction` (mínimo de 1 espaço).
export const materialEffects: Readonly<Record<string, MaterialEffects>> =
  Object.freeze({
    "ruby-steel": {
      light: { ignoreExtraDamageChance: 25 },
      heavy: { ignoreExtraDamageChance: 50 },
      shield: { ignoreExtraDamageChance: 25 },
    },
    adamant: {
      light: { damageReduction: 2 },
      heavy: { damageReduction: 5 },
      shield: { damageReduction: 2 },
    },
    "eternal-ice": {
      light: { damageReductionByType: { fire: 5 } },
      heavy: { damageReductionByType: { fire: 10 } },
      shield: { damageReductionByType: { fire: 5 } },
    },
    "tollon-wood": {
      shield: { magicResistance: 2 },
    },
    "red-matter": {
      light: { attackFailureChance: 10 },
      heavy: { attackFailureChance: 25 },
      shield: { attackFailureChance: 10 },
      any: { charismaSkillPenalty: 2 },
    },
    mithral: {
      light: { armorPenaltyReduction: 2 },
      heavy: { armorPenaltyReduction: 2, maxDexterityInDefense: 2 },
      shield: { armorPenaltyReduction: 2 },
      any: { spaceReduction: 1 },
    },
    // Ameaças de Arton (pp. 399–401). Só os efeitos numéricos incondicionais
    // entram aqui; os condicionais (RD/mágico, contra mortos-vivos etc.) ficam
    // no texto do material.
    "monster-shell": {
      light: { armorPenaltyReduction: 1 },
      heavy: { armorPenaltyReduction: 1, maxDexterityInDefense: 1 },
      shield: { armorPenaltyReduction: 1 },
    },
    lanajuste: {
      light: { damageReductionByType: { cutting: 5 } },
      heavy: { damageReductionByType: { cutting: 10 } },
      shield: { damageReductionByType: { cutting: 5 } },
    },
    "bulette-hide": {
      light: { damageReductionByType: { acid: 5 } },
      heavy: { damageReductionByType: { acid: 10 } },
    },
    // Efeitos condicionais (RD/mágico, contra mortos-vivos, esotéricos etc.):
    // ficam só no texto do material.
    "kaiju-carapace": {},
    "kraken-quill": {},
    "razza-chitin": {},
    silver: {},
    "sun-crystal": {},
  });
