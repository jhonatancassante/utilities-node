import type { AttributeId } from "./attributes.ts";
import type { SkillBonuses } from "./skills.ts";

export type GrantedPowerEffect = {
  skillBonuses?: SkillBonuses;
  skillBonusFromAttribute?: Record<string, AttributeId>;
  skillAttributes?: Record<string, AttributeId>;
  defenseBonus?: number;
  manaPerTwoLevels?: number;
  resistances?: Record<string, number>;
  damageReductionByType?: Record<string, number>;
  immunities?: string[];
  weaponDamageBonuses?: {
    bonus: number;
    weapons?: string[];
    onlyIfProficient?: boolean;
    label: string;
  }[];
  weaponAttackBonuses?: {
    attack?: number;
    threat?: number;
    weapons?: string[];
    onlyIfProficient?: boolean;
    label: string;
  }[];
  weaponProficiencies?: string[];
  unarmedDamage?: number;
  loadAttribute?: AttributeId;
  darkvision?: boolean;
};

// Efeitos numéricos e passivos dos poderes concedidos (Livro Base e Deuses de
// Arton), no mesmo formato de `getOriginEffects`, para o motor somá-los a
// raça e origem. Poderes ativos, situacionais, que pedem escolha ou que
// dependem de rolagens continuam apenas descritos na ficha.
//
// Campos (todos opcionais):
//   skillBonuses            { perícia: n }
//   skillBonusFromAttribute { perícia: atributo }  soma o atributo (mín. 0)
//   skillAttributes         { perícia: atributo }  usa o atributo no lugar do
//                                                  padrão, se for maior
//   defenseBonus            n
//   manaPerTwoLevels        n   PM a cada nível ímpar (Bênção do Mana)
//   resistances             { alvo: n }  bônus em testes de resistência
//   damageReductionByType   { tipo: n }
//   immunities              [texto]  imunidades a condições e efeitos
//   weaponDamageBonuses     [{ bonus, weapons?, onlyIfProficient?, label }]
//   weaponAttackBonuses     [{ attack?, threat?, weapons?, onlyIfProficient?,
//                              label }]
//   weaponProficiencies     [armas]
//   unarmedDamage           n   dano com armas naturais
//   loadAttribute           atributo da capacidade de carga (se for maior)
//   darkvision              true
export const grantedPowerEffects: Readonly<Record<string, GrantedPowerEffect>> =
  Object.freeze({
    "afinidade-com-a-tormenta": {
      resistances: { tormenta: 10 },
    },
    "astucia-da-serpente": {
      skillBonuses: { deception: 2, stealth: 2, insight: 2 },
    },
    "armas-da-ambicao": {
      weaponAttackBonuses: [
        {
          attack: 1,
          threat: 1,
          onlyIfProficient: true,
          label: "Armas da Ambição",
        },
      ],
    },
    "armas-da-destruicao": {
      weaponDamageBonuses: [
        { bonus: 1, onlyIfProficient: true, label: "Armas da Destruição" },
      ],
    },
    "armas-da-selvageria": { unarmedDamage: 2 },
    "arsenal-das-profundezas": {
      weaponDamageBonuses: [
        {
          bonus: 2,
          weapons: ["javelin", "spear", "trident"],
          label: "Arsenal das Profundezas",
        },
      ],
    },
    "abraco-da-fenix": { immunities: ["fogo"] },
    "andarilho-carregado": { loadAttribute: "wisdom" },
    "bencao-do-mana": { manaPerTwoLevels: 1 },
    "compreender-os-ermos": {
      skillBonuses: { survival: 2 },
      skillAttributes: { animalHandling: "wisdom" },
    },
    "coragem-total": { immunities: ["medo"] },
    "dom-da-esperanca": {
      immunities: ["alquebrado", "esmorecido", "frustrado"],
    },
    "dom-da-furtividade": { skillBonusFromAttribute: { stealth: "wisdom" } },
    "dom-da-vontade": { skillBonuses: { will: 2 } },
    "escamas-draconicas": {
      defenseBonus: 2,
      skillBonuses: { fortitude: 2 },
    },
    "fe-guerreira": { skillAttributes: { war: "wisdom" } },
    "fulgor-solar": { damageReductionByType: { cold: 5, darkness: 5 } },
    "golpista-divino": {
      skillBonuses: { deception: 2, gambling: 2, thievery: 2 },
    },
    "habitante-do-deserto": { damageReductionByType: { fire: 10 } },
    "jurista-divino": { skillAttributes: { nobility: "wisdom" } },
    "mente-analitica": {
      skillBonuses: { insight: 2, investigation: 2, will: 2 },
    },
    "mente-vazia": {
      skillBonuses: { initiative: 2, perception: 2, will: 2 },
    },
    "navegador-sagrado": { skillAttributes: { piloting: "wisdom" } },
    "perceber-farsas": {
      skillBonuses: { insight: 5 },
      immunities: ["ilusão"],
    },
    "rejeicao-divina": { resistances: { divineMagic: 5 } },
    "sangue-ofidico": { resistances: { poison: 5 } },
    "talento-artistico": {
      skillBonuses: { acrobatics: 2, performance: 2, diplomacy: 2 },
    },
    "terror-profundo": { skillBonuses: { intimidation: 2 } },
    "tradicao-de-lin-wu": {
      weaponProficiencies: ["katana"],
      weaponAttackBonuses: [
        {
          threat: 1,
          weapons: ["katana"],
          onlyIfProficient: true,
          label: "Tradição de Lin-Wu",
        },
      ],
    },
    "visao-nas-trevas": { darkvision: true },
  });
