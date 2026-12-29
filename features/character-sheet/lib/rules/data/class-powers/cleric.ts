import type { ClassPowerEntry } from "./index.ts";

export const clericPowers: ClassPowerEntry[] = [
  {
    id: "attribute-increase",
    name: "Aumento de Atributo",
    requirements: [],
    repeatable: true,
    effect: { attributeBonus: 1, limit: "once-per-tier" },
    effectDescription:
      "Aumenta um atributo em 1. O mesmo atributo só pode receber este aumento uma vez por patamar: Iniciante (1º ao 4º nível), Veterano (5º ao 10º), Campeão (11º ao 16º) e Lenda (17º ao 20º).",
  },
  {
    id: "ecclesiastical-authority",
    name: "Autoridade Eclesiástica",
    requirements: ["class-level:5", "major-deity-devotee"],
    effect: {
      diplomacyOrIntimidationBonus: 5,
      templeAlchemicalPriceMultiplier: 0.5,
    },
    effectDescription:
      "Concede +5 em Diplomacia ou Intimidação contra devotos da divindade e metade do preço em itens alquímicos, poções e serviços nos templos dela.",
  },
  {
    id: "bless-weapon",
    name: "Abençoar Arma",
    requirements: [],
    effect: {
      deityFavoredWeaponProficiency: true,
      action: "movement",
      manaCost: 3,
      duration: "scene",
      weaponIsMagic: true,
      weaponDamageStep: 1,
      attackAndDamageAttribute: "wisdom",
    },
    effectDescription:
      "Concede proficiência na arma preferida da divindade e pode imbuí-la para torná-la mágica, aumentar o dano em um passo e usar Sabedoria em ataques e dano.",
  },
  {
    id: "channel-positive-negative",
    name: "Canalizar Energia Positiva/Negativa",
    requirements: [],
    effect: {
      action: "standard",
      targetRange: "short",
      healingOrDamagePerMana: "1d6",
      save: "will-half",
    },
    effectDescription:
      "Libera energia em alcance curto; cada PM cura vivos e fere mortos-vivos, ou faz o inverso se canalizar energia negativa.",
  },
  {
    id: "channel-wide",
    name: "Canalizar Amplo",
    requirements: ["power:channel-positive-negative"],
    effect: { additionalManaCost: 2, range: "medium" },
    effectDescription:
      "Aumenta o alcance de Canalizar Energia para médio mediante +2 PM.",
  },
  {
    id: "vital-communion",
    name: "Comunhão Vital",
    requirements: [],
    effect: {
      healingSpellSecondaryTarget: "short",
      secondaryHealingFraction: 0.5,
      additionalManaCost: 2,
    },
    effectDescription:
      "Ao lançar magia de cura, pode gastar +2 PM para curar outra criatura em alcance curto em metade do valor original.",
  },
  {
    id: "magical-knowledge",
    name: "Conhecimento Mágico",
    requirements: [],
    repeatable: true,
    effect: { additionalKnownSpells: 2, spellType: "divine" },
    effectDescription:
      "Aprende duas magias divinas de qualquer círculo que possa lançar; pode ser escolhido várias vezes.",
  },
  {
    id: "turn-or-command-undead",
    name: "Expulsar/Comandar Mortos-Vivos",
    requirements: ["power:channel-positive-negative"],
    effect: {
      action: "standard",
      manaCost: 3,
      range: "short",
      save: "will-negates",
      positiveEnergy: "frightened-1d6-rounds",
      negativeEnergy: "command-nonintelligent-or-fascinate-intelligent",
    },
    effectDescription:
      "Expulsa mortos-vivos com energia positiva ou comanda-os com energia negativa; Vontade contra CD de Sabedoria evita o efeito.",
  },
  {
    id: "magic-liturgy",
    name: "Liturgia Mágica",
    requirements: [],
    effect: { action: "movement", increasesNextClericAbilitySaveDc: 2 },
    effectDescription:
      "Executa uma breve liturgia para aumentar em +2 a CD da próxima habilidade de clérigo usada até o fim do próximo turno.",
  },
  {
    id: "holy-profane-magic",
    name: "Magia Sagrada/Profana",
    requirements: [],
    effect: {
      divineDamageSpellType: "positive-energy-type",
      additionalManaCost: 1,
    },
    effectDescription:
      "Ao lançar magia divina que causa dano, pode gastar +1 PM para mudar o dano para luz ou trevas, conforme a energia canalizada.",
  },
  {
    id: "master-celebrant",
    name: "Mestre Celebrante",
    requirements: ["any-mass-power", "class-level:12"],
    effect: { massParticipantsMultiplier: 10, massBenefitsMultiplier: 2 },
    effectDescription:
      "Multiplica por dez o número de participantes de suas Missas e dobra os benefícios.",
  },
  {
    id: "mass-life-blessing",
    name: "Missa: Bênção da Vida",
    requirements: [],
    effect: { temporaryHitPoints: "class-level + wisdom" },
    effectDescription:
      "Concede PV temporários iguais ao nível do clérigo + Sabedoria aos participantes.",
  },
  {
    id: "mass-call-to-arms",
    name: "Missa: Chamado às Armas",
    requirements: [],
    effect: { attackAndDamageBonus: 1 },
    effectDescription:
      "Concede +1 em testes de ataque e rolagens de dano aos participantes.",
  },
  {
    id: "mass-spirit-elevation",
    name: "Missa: Elevação do Espírito",
    requirements: [],
    effect: { temporaryMana: "wisdom" },
    effectDescription:
      "Concede PM temporários iguais à Sabedoria aos participantes.",
  },
  {
    id: "mass-divine-shield",
    name: "Missa: Escudo Divino",
    requirements: [],
    effect: { defenseAndSavingThrowBonus: 1 },
    effectDescription:
      "Concede +1 na Defesa e nos testes de resistência aos participantes.",
  },
  {
    id: "mass-overcome-limitations",
    name: "Missa: Superar as Limitações",
    requirements: [],
    effect: { oneTestBonus: "1d6", canApplyAfterRoll: true },
    effectDescription:
      "Concede +1d6 a um teste escolhido e permite aplicar o bônus depois de rolar o dado.",
  },
  {
    id: "combat-prayer",
    name: "Prece de Combate",
    requirements: [],
    effect: {
      selfTargetStandardDivineSpellAsMovement: true,
      additionalManaCost: 2,
    },
    effectDescription:
      "Permite lançar em si mesmo como ação de movimento uma magia divina de execução padrão, pagando +2 PM.",
  },
  {
    id: "energized-holy-symbol",
    name: "Símbolo Sagrado Energizado",
    requirements: [],
    effect: {
      action: "movement",
      manaCost: 1,
      duration: "scene",
      divineSpellCostReduction: 1,
    },
    effectDescription:
      "Energiza o símbolo sagrado e reduz em 1 PM o custo das magias divinas enquanto o empunhar.",
  },
];

export const clericMassRules = Object.freeze({
  durationHours: 1,
  baseMaterialCost: 25,
  additionalMassPowerCost: 25,
  maximumParticipants: "1 + wisdom",
  participantsMustRemainPresent: true,
  effectDurationDays: 1,
  sameMassPerCreaturePerDay: 1,
});
