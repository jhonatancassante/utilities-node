import type { Requirement } from "@/features/character-sheet/lib/rules/choices.ts";

export type MagicPowerRules = {
  requirements: Requirement;
  effect: Record<string, string | number | boolean | string[]>;
  description: string;
};

export const magicPowers: Readonly<Record<string, MagicPowerRules>> =
  Object.freeze({
    "celebrar-ritual": {
      requirements: {
        all: [
          { minLevel: 8 },
          { classFeature: "spellcasting" },
          {
            any: [{ trainedSkill: "mysticism" }, { trainedSkill: "religion" }],
          },
        ],
      },
      effect: {
        spellManaLimitMultiplier: 2,
        executionMinutes: 60,
        executionTimeRule: "one-hour-or-double-normal-time-whichever-is-longer",
        materialCostPerManaPoint: 10,
        cannotStoreInMagicItems: true,
      },
      description:
        "Dobra o limite de PM da magia, mas a execução passa a exigir uma hora ou o dobro do tempo normal, o que for maior, e T$ 10 por PM gasto. Magias lançadas como ritual não podem ser armazenadas em itens.",
    },
    "escrever-pergaminho": {
      requirements: {
        classFeature: "spellcasting",
        trainedSkill: "craft-scribe",
      },
      effect: { craftScrollsOfKnownSpells: true },
      description:
        "Permite fabricar pergaminhos com magias conhecidas usando Ofício (escriba).",
    },
    "foco-em-magia": {
      requirements: { classFeature: "spellcasting" },
      repeatable: true,
      effect: {
        selectedSpellManaCost: -1,
        cumulativeWithOtherReductions: true,
      },
      description:
        "Escolhe uma magia que possa lançar; o custo dela diminui em 1 PM. Pode ser escolhido novamente para outra magia.",
    },
    "magia-acelerada": {
      requirements: { spellCircle: 2 },
      effect: {
        execution: "free",
        manaCost: 4,
        maxFreeSpellsPerRound: 1,
        allowedOriginalExecutions: ["movement", "standard", "full"],
      },
      description:
        "Muda a execução para ação livre; custa +4 PM, exige acesso ao 2º círculo e permite apenas uma magia como ação livre por rodada.",
    },
    "magia-ampliada": {
      requirements: { classFeature: "spellcasting" },
      effect: { rangeStepIncrease: 1, orAreaMultiplier: 2, manaCost: 2 },
      description:
        "Aumenta o alcance em uma categoria ou dobra a área de efeito; custa +2 PM.",
    },
    "magia-discreta": {
      requirements: { classFeature: "spellcasting" },
      effect: {
        removesVerbalAndSomaticComponents: true,
        bypassesArcaneArmorCheck: true,
        manaCost: 2,
        detectionCheckDc: 20,
      },
      description:
        "Permite lançar sem gestos e palavras, inclusive com mãos presas ou amordaçado; também elimina o teste de Misticismo por armadura arcana. Custa +2 PM.",
    },
    "magia-ilimitada": {
      requirements: { classFeature: "spellcasting" },
      effect: { spellManaLimitAttributeBonus: "key-attribute" },
      description:
        "Soma o atributo-chave ao limite de PM que pode gastar em uma magia.",
    },
    "preparar-pocao": {
      requirements: {
        classFeature: "spellcasting",
        trainedSkill: "craft-alchemist",
      },
      effect: { craftPotionsOfKnownSpells: true, maximumCircle: 2 },
      description:
        "Permite fabricar poções com magias conhecidas de 1º ou 2º círculo usando Ofício (alquimista).",
    },
  });

export const bardMusicRules = Object.freeze({
  requiresTrainedPerformance: true,
  requiresMusicalInstrument: true,
  activation: { action: "standard", manaCost: 1 },
  range: "short",
});
