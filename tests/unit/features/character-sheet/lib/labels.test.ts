import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";
import { origins } from "@/features/character-sheet/lib/rules/data/origins.ts";
import { races } from "@/features/character-sheet/lib/rules/data/races.ts";
import {
  CRAFT_SPECIALIZATION_LABELS,
  FEATURE_LABELS,
  getFeatureLabel,
  getPowerName,
  getRaceChoiceValueLabel,
  PROFICIENCY_LABELS,
  RACE_CHOICE_LABELS,
} from "@/features/character-sheet/lib/labels.ts";
import { classFeatureDescriptions } from "@/features/character-sheet/lib/rules/data/class-feature-descriptions.ts";
import { classPowers } from "@/features/character-sheet/lib/rules/data/class-powers/index.ts";
import { classProgressions } from "@/features/character-sheet/lib/rules/data/class-progressions.ts";
import { generalPowers } from "@/features/character-sheet/lib/rules/data/general-powers.ts";
import { grantedPowers } from "@/features/character-sheet/lib/rules/data/granted-powers.ts";
import { originPowers } from "@/features/character-sheet/lib/rules/data/origin-powers.ts";
import { tormentaPowers } from "@/features/character-sheet/lib/rules/data/tormenta-powers.ts";

function collectRequirementIds(pattern: RegExp) {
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

describe("features/character-sheet/lib/labels.ts", () => {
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

    test("Uma habilidade com entradas por classe tem o mesmo nome em todas", () => {
      const namesByFeature: Record<string, Set<string>> = {};

      for (const [key, { name }] of Object.entries(classFeatureDescriptions)) {
        const id = key.split(":").pop();

        (namesByFeature[id!] ??= new Set()).add(name);
      }

      const conflicting = Object.entries(namesByFeature)
        .filter(([, names]) => names.size > 1)
        .map(([id]) => id);

      expect(conflicting).toEqual([]);
    });

    test("Toda habilidade citada em pré-requisitos tem rótulo", () => {
      const ids = collectRequirementIds(/habilidade de classe ([a-z0-9-]+)/g);

      expect(ids.filter((id) => !FEATURE_LABELS[id!])).toEqual([]);
    });
  });

  describe("PROFICIENCY_LABELS", () => {
    test("Toda proficiência de classe e de pré-requisito tem rótulo", () => {
      const ids = [
        ...Object.values(classes).flatMap(({ proficiencies }) => proficiencies),
        ...collectRequirementIds(/proficiência: ([a-z-]+)/g),
      ];

      expect(ids.filter((id) => !PROFICIENCY_LABELS[id!])).toEqual([]);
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

  describe(".getRaceChoiceValueLabel()", () => {
    test("Com magia, devolve o nome dela", () => {
      expect(getRaceChoiceValueLabel("arma-magica")).toBe("Arma Mágica");
    });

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

  describe(".getFeatureLabel()", () => {
    test("Com e sem rótulo cadastrado", () => {
      expect(getFeatureLabel("rock-knowledge")).toBe("Conhecimento das Rochas");
      expect(getFeatureLabel("unknown-feature")).toBe("unknown-feature");
    });
  });

  describe(".getPowerName()", () => {
    test("Com poder de classe, magia e id desconhecido", () => {
      expect(getPowerName("arcane-battle")).toBe("Arcano de Batalha");
      expect(getPowerName("alarme")).toBe("Alarme");
      expect(getPowerName("unknown-power")).toBe("unknown-power");
    });
  });
});
