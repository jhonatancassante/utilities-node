import type { OriginEffects } from "@/features/character-sheet/lib/rules/data/origins.ts";

// Efeitos passivos de combate das origens regionais (resistências, redução de
// dano, proficiências e bônus por arma). Ficam separados de `origins.ts` para
// deixar claro o que o motor calcula; o texto completo continua em `benefit`.
//
//   resistances               { alvo: n }   bônus em testes de resistência contra
//                                           o alvo (medo, espíritos, magia, ...)
//   damageReductionByType     { tipo: n }   redução de dano por tipo
//   whenNoHeavyArmor          { damageReduction, weaponDamage }
//                                           só valem sem armadura pesada
//   weaponProficiencies       [armas]       proficiência com armas específicas
//   weaponDamageBonuses       [{ bonus, weapons?, onlyIfProficient?, label }]
//   weaponConditionals        [{ weapon, withShield, attack?, threat?, defense?,
//                                label }]    bônus se empunhar a arma e o escudo
//   unarmedDamage             n             dano com armas naturais e desarmado
//   shieldDefenseIfProficient n             +n na Defesa do escudo se a classe
//                                           já tinha proficiência com escudos
//   darknessVisionOrPerception n            visão no escuro; se já tiver, +n em
//                                           Percepção (requer `hasDarkvision`)
//   skillBonuses              { perícia: n }
export const atlasOriginCombatEffects: Readonly<Record<string, OriginEffects>> =
  Object.freeze({
    "anao-de-armas": {
      weaponDamageBonuses: [
        {
          bonus: 2,
          weapons: [
            "handaxe",
            "battleaxe",
            "greataxe",
            "dwarven-axe",
            "warhammer",
            "maul",
            "pick",
          ],
          label: "armas tradicionais anãs",
        },
      ],
    },
    "andarilho-ubaneri": { shieldDefenseIfProficient: 1 },
    "bandoleiro-da-fortaleza": { resistances: { fear: 5 } },
    "cativo-das-fadas": { resistances: { spirits: 2, magic: 2 } },
    "desertor-da-supremacia": {
      weaponProficiencies: ["bastard-sword"],
      weaponConditionals: [
        {
          weapon: "bastard-sword",
          withShield: "heavy-shield",
          attack: 2,
          label: "com escudo pesado",
        },
      ],
    },
    "guardiao-glacial": {
      damageReductionByType: { cold: 5 },
      weaponProficiencies: ["longbow", "battleaxe"],
      weaponDamageBonuses: [
        {
          bonus: 2,
          weapons: ["longbow", "battleaxe"],
          onlyIfProficient: true,
          label: "proficiência já possuída",
        },
      ],
    },
    legionario: {
      weaponProficiencies: ["gladius"],
      weaponConditionals: [
        {
          weapon: "gladius",
          withShield: "heavy-shield",
          threat: 1,
          defense: 1,
          label: "com escudo pesado",
        },
      ],
    },
    "lenhador-de-tollon": {
      weaponProficiencies: ["handaxe", "battleaxe"],
      weaponDamageBonuses: [
        {
          bonus: 2,
          weapons: ["handaxe", "battleaxe"],
          onlyIfProficient: true,
          label: "proficiência já possuída",
        },
      ],
    },
    nitamuraniano: {
      weaponProficiencies: ["katana", "longbow"],
      weaponDamageBonuses: [
        {
          bonus: 2,
          weapons: ["katana", "longbow"],
          onlyIfProficient: true,
          label: "proficiência já possuída",
        },
      ],
    },
    "nomade-sar-allan": {
      weaponDamageBonuses: [
        {
          bonus: 2,
          weapons: ["falchion", "shortbow", "scimitar"],
          label: "alfanjes, arcos curtos e cimitarras",
        },
      ],
    },
    "prisioneiro-das-catacumbas": { resistances: { traps: 5, movement: 5 } },
    "procurado-vivo-ou-morto": { skillBonuses: { intimidation: 5 } },
    "querido-filho": {
      damageReductionByType: { cold: 5, darkness: 5 },
      darkvisionOrPerception: 2,
    },
    "recruta-da-fenix": { damageReductionByType: { fire: 5 } },
    "selvagem-sanguinario": {
      whenNoHeavyArmor: { damageReduction: 1, weaponDamage: 1 },
    },
    "tocado-pelo-indomavel": { unarmedDamage: 2 },
    "turista-da-academia": { resistances: { magic: 2 } },
  });
