import {
  DISTINCTION_MINIMUM_LEVEL,
  distinctionList,
  distinctionPowers,
  distinctions,
} from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.js";
import { akzathOuterConcepts } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/exegete-of-akzath.js";
import { classPowers } from "@/features/character-sheet/lib/rules/data/class-powers/index.js";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.js";
import { generalPowers } from "@/features/character-sheet/lib/rules/data/general-powers.js";
import { grantedPowers } from "@/features/character-sheet/lib/rules/data/granted-powers.js";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.js";
import { SOURCE_GODS_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.js";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.js";
import { tormentaPowers } from "@/features/character-sheet/lib/rules/data/tormenta-powers.js";
import { evaluateRequirements } from "@/features/character-sheet/lib/rules/choices.js";
import {
  getDistinctionEffects,
  validateDistinctionPowerOptions,
} from "@/features/character-sheet/lib/rules/distinctions.js";
import { validateCharacterProgression } from "@/features/character-sheet/lib/rules/progression-validation.js";

const godsDistinctions = distinctionList.filter(
  ({ source }) => source === SOURCE_GODS_OF_ARTON,
);
const godsPowers = Object.values(distinctionPowers).filter(
  ({ source }) => source === SOURCE_GODS_OF_ARTON,
);
const allClassPowerIds = new Set(
  Object.values(classPowers)
    .flat()
    .map(({ id }) => id),
);
const classFeatureIds = new Set(["blessed", "divine-strike-1d8", "holy-aura"]);

function collectRequirementReferences(requirement, found = []) {
  if (!requirement || typeof requirement !== "object") {
    return found;
  }
  for (const item of requirement.all || requirement.any || []) {
    collectRequirementReferences(item, found);
  }
  if (!requirement.all && !requirement.any) {
    found.push(requirement);
  }
  return found;
}

describe("features/character-sheet/lib/rules (Deuses de Arton: distinções)", () => {
  describe("catálogo", () => {
    test("traz as 23 distinções do livro e 115 poderes", () => {
      expect(godsDistinctions).toHaveLength(23);
      for (const distinction of godsDistinctions) {
        expect(distinction.powers.length).toBeGreaterThanOrEqual(2);
        expect(distinction.source).toBe(SOURCE_GODS_OF_ARTON);
        expect(distinction.admission.length).toBeGreaterThan(80);
        expect(distinction.mark.description.length).toBeGreaterThan(20);
      }
      expect(godsPowers).toHaveLength(115);
    });

    test("ids são únicos e não colidem com outros catálogos de poderes", () => {
      const ids = distinctionList.flatMap(({ powers }) =>
        powers.map(([id]) => id),
      );

      expect(new Set(ids).size).toBe(ids.length);
      for (const id of ids) {
        expect(generalPowers[id]).toBeUndefined();
        expect(grantedPowers[id]).toBeUndefined();
        expect(tormentaPowers[id]).toBeUndefined();
        expect(allClassPowerIds.has(id)).toBe(false);
      }
    });

    test("todo poder tem descrição, página e exige a distinção e o patamar veterano", () => {
      for (const power of Object.values(distinctionPowers)) {
        expect(power.description.length).toBeGreaterThan(30);
        expect(power.category).toBe("distinction");
        expect(distinctions[power.distinctionId]).toBeDefined();
        const references = collectRequirementReferences(power.requirements);
        expect(references).toContainEqual({
          distinction: power.distinctionId,
        });
        expect(references).toContainEqual({
          minLevel: DISTINCTION_MINIMUM_LEVEL,
        });
      }
    });

    test("pré-requisitos só citam poderes, perícias, divindades e magias que existem", () => {
      const knownPowerIds = new Set([
        ...Object.keys(distinctionPowers),
        ...Object.keys(generalPowers),
        ...Object.keys(grantedPowers),
        ...Object.keys(tormentaPowers),
        ...allClassPowerIds,
      ]);
      const spellIds = new Set(spells.map(({ id }) => id));
      const featureIds = new Set([
        ...classFeatureIds,
        "faithful-devotee",
        "spellcasting",
      ]);
      const invalid = [];

      for (const power of godsPowers) {
        for (const reference of collectRequirementReferences(
          power.requirements,
        )) {
          const checks = [
            [reference.power, knownPowerIds.has(reference.power)],
            [reference.trainedSkill, Boolean(skills[reference.trainedSkill])],
            [reference.deity, Boolean(deities[reference.deity])],
            [reference.spell, spellIds.has(reference.spell)],
            [reference.classFeature, featureIds.has(reference.classFeature)],
            [
              reference.distinctionId,
              Boolean(distinctions[reference.distinctionId]),
            ],
          ];
          for (const [value, valid] of checks) {
            if (value && !valid) {
              invalid.push(`${power.id}: ${value}`);
            }
          }
        }
      }

      expect(invalid).toEqual([]);
    });

    test("poderes de uma distinção dependem só de poderes da própria distinção ou de catálogos gerais", () => {
      const crossed = [];

      for (const power of Object.values(distinctionPowers)) {
        for (const reference of collectRequirementReferences(
          power.requirements,
        )) {
          const target = distinctionPowers[reference.power];
          if (
            target &&
            (target.distinctionId !== power.distinctionId ||
              target.id === power.id)
          ) {
            crossed.push(`${power.id} -> ${target.id}`);
          }
        }
      }

      expect(crossed).toEqual([]);
    });
  });

  describe("requisitos novos", () => {
    test("distinction, distinctionPowers e hasDeity", () => {
      const base = { level: 6, powers: [], distinctionIds: [] };

      expect(
        evaluateRequirements({ distinction: "tibarite" }, base).eligible,
      ).toBe(false);
      expect(
        evaluateRequirements(
          { distinction: "tibarite" },
          { ...base, distinctionIds: ["tibarite"] },
        ).eligible,
      ).toBe(true);
      expect(
        evaluateRequirements(
          { distinctionPowers: 2, distinctionId: "tibarite" },
          { ...base, powers: ["tibarita-faro-para-tesouro"] },
        ).eligible,
      ).toBe(false);
      expect(
        evaluateRequirements(
          { distinctionPowers: 2, distinctionId: "tibarite" },
          {
            ...base,
            powers: [
              "tibarita-faro-para-tesouro",
              "tibarita-o-preco-do-sucesso",
            ],
          },
        ).eligible,
      ).toBe(true);
      expect(evaluateRequirements({ hasDeity: true }, base).eligible).toBe(
        false,
      );
      expect(
        evaluateRequirements({ hasDeity: true }, { ...base, deity: "khalmyr" })
          .eligible,
      ).toBe(true);
    });

    test("minGrantedPowers, powerCategory e spell", () => {
      expect(
        evaluateRequirements(
          { minGrantedPowers: 2 },
          { grantedPowers: ["a", "b"] },
        ).eligible,
      ).toBe(true);
      expect(
        evaluateRequirements({ minGrantedPowers: 2 }, { grantedPowers: ["a"] })
          .eligible,
      ).toBe(false);
      expect(
        evaluateRequirements(
          { powerCategory: "magic", minimum: 2 },
          { powers: ["magia-acelerada", "magia-ampliada"] },
        ).eligible,
      ).toBe(true);
      expect(
        evaluateRequirements(
          { powerCategory: "magic", minimum: 2 },
          { powers: ["magia-acelerada", "comandar"] },
        ).eligible,
      ).toBe(false);
      expect(
        evaluateRequirements(
          { spell: "servo-divino" },
          { knownSpellIds: ["servo-divino"] },
        ).eligible,
      ).toBe(true);
    });
  });

  describe("progressão", () => {
    // Cada nível acima do 1º exige um poder: os níveis 2 a 4 usam poderes
    // gerais sem pré-requisito relevante.
    const fillers = {
      2: { type: "general", id: "sortudo" },
      3: { type: "general", id: "comandar" },
      4: { type: "general", id: "esquiva" },
    };
    const warriorLevels = (count, picks = {}) =>
      Array.from({ length: count }, (_, index) => {
        const level = index + 1;
        const power = picks[level] || (level < 5 ? fillers[level] : undefined);
        return { classId: "warrior", ...(power ? { power } : {}) };
      });
    const run = ({
      count = 5,
      picks = {},
      distinctionIds = ["tibarite"],
      trainedSkills = [],
    }) =>
      validateCharacterProgression({
        levels: warriorLevels(count, picks),
        attributes: {
          strength: 3,
          constitution: 2,
          dexterity: 2,
          charisma: 3,
        },
        trainedSkills,
        distinctionIds,
      });

    test("poder de distinção é aceito no nível 5 com a distinção conquistada", () => {
      const result = run({
        picks: {
          5: { type: "distinction", id: "tibarita-o-preco-do-sucesso" },
        },
      });

      expect(result.errors).toEqual([]);
      expect(result.valid).toBe(true);
    });

    test("exige a distinção conquistada", () => {
      const result = run({
        distinctionIds: [],
        picks: {
          5: { type: "distinction", id: "tibarita-o-preco-do-sucesso" },
        },
      });

      expect(result.valid).toBe(false);
      expect(result.errors.join(" ")).toMatch(/Pré-requisitos/);
    });

    test("distinções exigem nível 5 ou superior", () => {
      const result = run({ count: 4 });

      expect(result.valid).toBe(false);
      expect(result.errors.join(" ")).toMatch(/nível 5/);
    });

    test("pré-requisito de outro poder da distinção é respeitado", () => {
      const without = run({
        count: 6,
        picks: {
          5: { type: "distinction", id: "tibarita-faro-para-tesouro" },
        },
      });
      const withFirst = run({
        count: 6,
        picks: {
          5: { type: "distinction", id: "tibarita-o-preco-do-sucesso" },
          6: { type: "distinction", id: "tibarita-faro-para-tesouro" },
        },
      });

      expect(without.valid).toBe(false);
      expect(withFirst.errors).toEqual([]);
    });

    test("poder de distinção não pode ser repetido (exceto os repetíveis)", () => {
      const result = run({
        count: 6,
        picks: {
          5: { type: "distinction", id: "tibarita-o-preco-do-sucesso" },
          6: { type: "distinction", id: "tibarita-o-preco-do-sucesso" },
        },
      });

      expect(result.valid).toBe(false);
    });

    test("distinção desconhecida ou repetida é rejeitada", () => {
      expect(run({ distinctionIds: ["inexistente"] }).valid).toBe(false);
      expect(run({ distinctionIds: ["tibarite", "tibarite"] }).valid).toBe(
        false,
      );
    });

    test("a Marca da Distinção soma bônus de perícia na ficha", () => {
      const withMark = run({ distinctionIds: ["detective-of-tanna-toh"] });
      const without = run({ distinctionIds: [] });

      expect(withMark.skillScores.insight).toBe(
        without.skillScores.insight + 5,
      );
      expect(withMark.skillScores.investigation).toBe(
        without.skillScores.investigation + 5,
      );
      expect(withMark.skillScores.fight).toBe(without.skillScores.fight);
    });

    test("a Marca do Cavaleiro da Luz soma o Carisma em Guerra e Nobreza", () => {
      const trainedSkills = ["war", "nobility"];
      const withMark = run({
        distinctionIds: ["knight-of-light"],
        trainedSkills,
      });
      const without = run({ distinctionIds: [], trainedSkills });

      expect(withMark.skillScores.war).toBe(without.skillScores.war + 3);
      expect(withMark.skillScores.nobility).toBe(
        without.skillScores.nobility + 3,
      );
    });
  });

  describe("efeitos", () => {
    test("Evolução Espiritual soma PV e PM por poder da distinção", () => {
      const effects = getDistinctionEffects({
        distinctionIds: ["high-priest"],
        distinctionPowerIds: [
          "sumo-protecao-divina",
          "sumo-evolucao-espiritual",
          "sumo-bencao-do-patrono",
        ],
      });

      expect(effects.hitPoints).toBe(15);
      expect(effects.mana).toBe(6);
    });

    test("poderes de distinções não conquistadas não geram efeitos", () => {
      const effects = getDistinctionEffects({
        distinctionIds: [],
        distinctionPowerIds: ["sumo-evolucao-espiritual"],
      });

      expect(effects.hitPoints).toBe(0);
    });

    test("Detectar Anticriação soma o Carisma em Intuição e Percepção", () => {
      const effects = getDistinctionEffects({
        distinctionIds: ["reality-guardian"],
        distinctionPowerIds: ["guardiao-detectar-anticriacao"],
        attributes: { charisma: 3 },
      });

      expect(effects.skillAttributeBonuses.insight).toBe(3);
      expect(effects.skillAttributeBonuses.perception).toBe(3);
      expect(effects.skillBonuses.fortitude).toBe(5);
    });
  });

  describe("Exegeta do Akzath", () => {
    const outer = distinctionPowers["exegeta-circulo-externo"];
    const inner = distinctionPowers["exegeta-circulo-interno"];
    const pick = (id, conceptId) => ({ id, options: { conceptId } });

    test("exige escolher um conceito válido", () => {
      expect(validateDistinctionPowerOptions(outer, {}, [])).toMatch(/Escolha/);
      expect(
        validateDistinctionPowerOptions(outer, { conceptId: "life" }, []),
      ).toBeNull();
    });

    test("no máximo três conceitos externos, diferentes e adjacentes", () => {
      const first = [pick(outer.id, "life")];

      expect(
        validateDistinctionPowerOptions(outer, { conceptId: "life" }, first),
      ).toMatch(/diferentes/);
      expect(
        validateDistinctionPowerOptions(outer, { conceptId: "end" }, first),
      ).toMatch(/adjacente/);
      expect(
        validateDistinctionPowerOptions(
          outer,
          { conceptId: "ignorance" },
          first,
        ),
      ).toBeNull();
      // O círculo é fechado: Começo é adjacente a Vida.
      expect(
        validateDistinctionPowerOptions(
          outer,
          { conceptId: "beginning" },
          first,
        ),
      ).toBeNull();

      const three = [
        pick(outer.id, "life"),
        pick(outer.id, "ignorance"),
        pick(outer.id, "change"),
      ];
      expect(
        validateDistinctionPowerOptions(outer, { conceptId: "end" }, three),
      ).toMatch(/no máximo 3/);
    });

    test("conceito interno exige o externo correspondente", () => {
      expect(
        validateDistinctionPowerOptions(inner, { conceptId: "us" }, []),
      ).toMatch(/Círculo Externo/);
      expect(
        validateDistinctionPowerOptions(inner, { conceptId: "us" }, [
          pick(outer.id, "life"),
        ]),
      ).toBeNull();
      expect(
        validateDistinctionPowerOptions(inner, { conceptId: "within" }, [
          pick(outer.id, "life"),
        ]),
      ).toMatch(/Círculo Externo/);
    });

    test("os conceitos do catálogo têm descrição", () => {
      expect(akzathOuterConcepts).toHaveLength(8);
      expect(outer.optionRule.choices).toHaveLength(8);
      expect(inner.optionRule.choices).toHaveLength(8);
    });
  });
});
