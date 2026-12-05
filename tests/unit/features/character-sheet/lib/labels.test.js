import {
  CRAFT_SPECIALIZATION_LABELS,
  FEATURE_LABELS,
  getFeatureLabel,
  getPowerName,
  getProficiencyLabel,
  getRaceChoiceLabel,
  getRaceChoiceValueLabel,
  PROFICIENCY_LABELS,
  RACE_CHOICE_LABELS,
} from "@/features/character-sheet/lib/labels.js";
import { classFeatureDescriptions } from "@/features/character-sheet/lib/rules/data/class-feature-descriptions.js";
import { classPowers } from "@/features/character-sheet/lib/rules/data/class-powers/index.js";
import { classProgressions } from "@/features/character-sheet/lib/rules/data/class-progressions.js";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";
import { generalPowers } from "@/features/character-sheet/lib/rules/data/general-powers.js";
import { grantedPowers } from "@/features/character-sheet/lib/rules/data/granted-powers.js";
import { originPowers } from "@/features/character-sheet/lib/rules/data/origin-powers.js";
import { origins } from "@/features/character-sheet/lib/rules/data/origins.js";
import { races } from "@/features/character-sheet/lib/rules/data/races.js";
import { tormentaPowers } from "@/features/character-sheet/lib/rules/data/tormenta-powers.js";

function collectRequirementIds(pattern) {
  const catalogs = [
    classPowers,
    generalPowers,
    grantedPowers,
    originPowers,
    tormentaPowers,
  ];
  const text = JSON.stringify(catalogs);

  return [...new Set([...text.matchAll(pattern)].map((match) => match[1]))];
}

describe("features/character-sheet/lib/labels.js", () => {
  describe("FEATURE_LABELS", () => {
    test("Toda habilidade racial tem rótulo", () => {
      const ids = Object.values(races).flatMap((race) => [
        ...(race.features ?? []),
        ...Object.values(race.conditionalFeatures ?? {}).flat(),
      ]);

      expect(ids.filter((id) => !FEATURE_LABELS[id])).toEqual([]);
    });

    test("Toda habilidade de classe de todos os níveis tem rótulo", () => {
      const ids = Object.values(classProgressions).flatMap((progression) =>
        Object.values(progression.featuresByLevel).flat(),
      );

      expect(ids.filter((id) => !FEATURE_LABELS[id])).toEqual([]);
    });

    test("Os nomes seguem o livro (v1.3)", () => {
      expect(FEATURE_LABELS).toMatchObject({
        "duel-2": "Duelo +2",
        eclectic: "Eclético",
        ingenious: "Engenhoso",
        ingenuity: "Engenhosidade",
        "right-person-for-the-job": "A Pessoa Certa para o Trabalho",
        "craft-magic-item-lesser": "Fabricar Item Mágico (menor)",
        "craft-superior-item-1": "Fabricar Item Superior (1 melhoria)",
        "craft-superior-item-2": "Fabricar Item Superior (2 melhorias)",
        "prey-mark-1d4": "Marca da Presa +1d4",
        "sneak-attack-1d6": "Ataque Furtivo +1d6",
        "brawl-1d6": "Briga (1d6)",
        "thick-skin-constitution-1": "Casca Grossa (Con+1)",
        "king-of-the-street-2d10": "Dono da Rua (2d10)",
        "sharp-words-2d6": "Palavras Afiadas (2d6)",
        "divine-strike-1d8": "Golpe Divino (+1d8)",
        "lay-on-hands-1d8-1": "Cura pelas Mãos (1d8+1 PV)",
        spellcasting: "Magias",
        "faithful-devotee": "Devoto Fiel",
      });
    });

    test("Uma habilidade com entradas por classe tem o mesmo nome em todas", () => {
      const namesByFeature = {};

      for (const [key, { name }] of Object.entries(classFeatureDescriptions)) {
        const id = key.split(":").pop();

        (namesByFeature[id] ??= new Set()).add(name);
      }

      const conflicting = Object.entries(namesByFeature)
        .filter(([, names]) => names.size > 1)
        .map(([id]) => id);

      expect(conflicting).toEqual([]);
    });

    test("Toda habilidade citada em pré-requisitos tem rótulo", () => {
      const ids = collectRequirementIds(/habilidade de classe ([a-z0-9-]+)/g);

      expect(ids.filter((id) => !FEATURE_LABELS[id])).toEqual([]);
    });
  });

  describe("PROFICIENCY_LABELS", () => {
    test("Toda proficiência de classe e de pré-requisito tem rótulo", () => {
      const ids = [
        ...Object.values(classes).flatMap(({ proficiencies }) => proficiencies),
        ...collectRequirementIds(/proficiência: ([a-z-]+)/g),
      ];

      expect(ids.filter((id) => !PROFICIENCY_LABELS[id])).toEqual([]);
    });
  });

  describe("RACE_CHOICE_LABELS", () => {
    test("Toda escolha racial tem rótulo e valores fixos reconhecíveis", () => {
      for (const race of Object.values(races)) {
        // Só as escolhas com lista de valores passam pelo rótulo genérico;
        // as demais têm campo próprio na tela.
        for (const [choiceId, allowed] of Object.entries(race.choices ?? {})) {
          if (!Array.isArray(allowed)) {
            continue;
          }

          expect(RACE_CHOICE_LABELS[choiceId]).toBeDefined();

          for (const value of allowed) {
            expect(getRaceChoiceValueLabel(value)).not.toBe(value);
          }
        }
      }
    });
  });

  describe("CRAFT_SPECIALIZATION_LABELS", () => {
    test("Toda especialização de Ofício oferecida pelas origens tem rótulo", () => {
      const ids = Object.values(origins).flatMap(
        ({ specializations }) => specializations ?? [],
      );

      expect(ids.filter((id) => !CRAFT_SPECIALIZATION_LABELS[id])).toEqual([]);
    });
  });

  describe("getters", () => {
    test("Devolvem o rótulo cadastrado", () => {
      expect(getFeatureLabel("rock-knowledge")).toBe("Conhecimento das Rochas");
      expect(getProficiencyLabel("shields")).toBe("Escudos");
      expect(getRaceChoiceLabel("lineage")).toBe("Linhagem");
      expect(getRaceChoiceValueLabel("amedrontar")).toBe("Amedrontar");
      expect(getPowerName("arcane-battle")).toBe("Arcano de Batalha");
    });

    test("Devolvem o próprio id quando não há rótulo, sem inventar texto", () => {
      expect(getFeatureLabel("unknown-feature")).toBe("unknown-feature");
      expect(getPowerName("unknown-power")).toBe("unknown-power");
    });
  });
});
