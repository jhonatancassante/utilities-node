import {
  DISTINCTION_MINIMUM_LEVEL,
  distinctionList,
  distinctionPowers,
  distinctions,
} from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.js";
import { classPowers } from "@/features/character-sheet/lib/rules/data/class-powers/index.js";
import { classProgressions } from "@/features/character-sheet/lib/rules/data/class-progressions.js";
import { generalPowers } from "@/features/character-sheet/lib/rules/data/general-powers.js";
import { grantedPowers } from "@/features/character-sheet/lib/rules/data/granted-powers.js";
import { races } from "@/features/character-sheet/lib/rules/data/races.js";
import { getGrantedSpells } from "@/features/character-sheet/lib/rules/granted-spells.js";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.js";
import {
  SOURCE_GODS_OF_ARTON,
  SOURCE_HEROES_OF_ARTON,
} from "@/features/character-sheet/lib/rules/data/sources.js";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.js";
import { tormentaPowers } from "@/features/character-sheet/lib/rules/data/tormenta-powers.js";
import { formatGeneralPowerRequirement } from "@/features/character-sheet/lib/requirement-descriptions.js";
import { evaluateRequirements } from "@/features/character-sheet/lib/rules/choices.js";

const heroesDistinctions = distinctionList.filter(
  ({ source }) => source === SOURCE_HEROES_OF_ARTON,
);
const heroesPowers = Object.values(distinctionPowers).filter(
  ({ source }) => source === SOURCE_HEROES_OF_ARTON,
);
const allClassPowerIds = new Set(
  Object.values(classPowers)
    .flat()
    .map(({ id }) => id),
);
const classFeatureIds = new Set(
  Object.values(classProgressions).flatMap(({ featuresByLevel = {} }) =>
    Object.values(featuresByLevel).flat(),
  ),
);

function collect(requirement, found = []) {
  if (!requirement || typeof requirement !== "object") {
    return found;
  }
  for (const item of requirement.all || requirement.any || []) {
    collect(item, found);
  }
  if (!requirement.all && !requirement.any) {
    found.push(requirement);
  }
  return found;
}

describe("features/character-sheet/lib/rules (Heróis de Arton: distinções)", () => {
  test("traz as 36 distinções do livro e 191 poderes", () => {
    expect(heroesDistinctions).toHaveLength(36);
    expect(heroesPowers).toHaveLength(191);
    for (const distinction of heroesDistinctions) {
      expect(distinction.powers.length).toBeGreaterThanOrEqual(4);
      expect(distinction.admission.length).toBeGreaterThan(80);
      expect(distinction.mark.description.length).toBeGreaterThan(20);
      expect(distinction.sourcePage).toBeGreaterThanOrEqual(106);
      expect(distinction.sourcePage).toBeLessThanOrEqual(213);
    }
  });

  test("as distinções de Deuses e Heróis convivem sem colisão de ids", () => {
    const ids = distinctionList.map(({ id }) => id);
    const powerIds = distinctionList.flatMap(({ powers }) =>
      powers.map(([id]) => id),
    );

    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(powerIds).size).toBe(powerIds.length);
    for (const id of powerIds) {
      expect(generalPowers[id]).toBeUndefined();
      expect(grantedPowers[id]).toBeUndefined();
      expect(tormentaPowers[id]).toBeUndefined();
      expect(allClassPowerIds.has(id)).toBe(false);
    }
    expect(
      distinctionList.filter(({ source }) => source === SOURCE_GODS_OF_ARTON),
    ).toHaveLength(23);
  });

  test("a lista mostra Deuses antes de Heróis, cada um por página", () => {
    const sources = distinctionList.map(({ source }) => source);
    const firstHeroes = sources.indexOf(SOURCE_HEROES_OF_ARTON);

    expect(
      sources.slice(0, firstHeroes).every((s) => s === SOURCE_GODS_OF_ARTON),
    ).toBe(true);
    expect(
      sources.slice(firstHeroes).every((s) => s === SOURCE_HEROES_OF_ARTON),
    ).toBe(true);
    const pages = heroesDistinctions.map(({ sourcePage }) => sourcePage);
    expect(pages).toEqual([...pages].sort((a, b) => a - b));
  });

  test("todo poder exige a distinção e o patamar veterano", () => {
    for (const power of heroesPowers) {
      expect(power.description.length).toBeGreaterThan(30);
      expect(power.category).toBe("distinction");
      expect(distinctions[power.distinctionId]).toBeDefined();
      const references = collect(power.requirements);
      expect(references).toContainEqual({ distinction: power.distinctionId });
      expect(references).toContainEqual({
        minLevel: DISTINCTION_MINIMUM_LEVEL,
      });
    }
  });

  test("os pré-requisitos só citam ids que existem", () => {
    const knownPowerIds = new Set([
      ...Object.keys(distinctionPowers),
      ...Object.keys(generalPowers),
      ...Object.keys(grantedPowers),
      ...Object.keys(tormentaPowers),
      ...allClassPowerIds,
    ]);
    const spellIds = new Set(spells.map(({ id }) => id));
    const invalid = [];

    for (const power of heroesPowers) {
      for (const reference of collect(power.requirements)) {
        const checks = [
          [reference.power, knownPowerIds.has(reference.power)],
          [
            reference.trainedSkill,
            Boolean(
              skills[reference.trainedSkill] ||
              reference.trainedSkill?.startsWith("craft-"),
            ),
          ],
          [reference.spell, spellIds.has(reference.spell)],
          [
            reference.classFeature,
            classFeatureIds.has(reference.classFeature) ||
              reference.classFeature === "spellcasting",
          ],
          [reference.classId, Boolean(classProgressions[reference.classId])],
          [
            reference.distinctionId,
            Boolean(distinctions[reference.distinctionId]),
          ],
          ...(reference.races || []).map((id) => [id, Boolean(races[id])]),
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

  test("os bônus de perícia das marcas e dos poderes citam perícias reais", () => {
    for (const distinction of heroesDistinctions) {
      for (const skillId of Object.keys(
        distinction.mark.effects.skillBonuses || {},
      )) {
        expect(skills[skillId]).toBeDefined();
      }
    }
    for (const power of heroesPowers) {
      for (const skillId of Object.keys(power.effects?.skillBonuses || {})) {
        expect(skills[skillId]).toBeDefined();
      }
    }
  });

  test("a dependência entre poderes é sempre da própria distinção ou de catálogos gerais, sem ciclos", () => {
    const crossed = [];

    for (const power of heroesPowers) {
      for (const reference of collect(power.requirements)) {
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

    for (const distinction of heroesDistinctions) {
      const depends = Object.fromEntries(
        distinction.powers.map(([id, , requirements]) => [
          id,
          collect(requirements)
            .map(({ power }) => power)
            .filter((power) => distinctionPowers[power]),
        ]),
      );
      const visit = (id, trail = []) => {
        expect(trail).not.toContain(id);
        for (const next of depends[id]) {
          visit(next, [...trail, id]);
        }
      };
      Object.keys(depends).forEach((id) => visit(id));
    }
  });

  test("a distinção só libera poderes a partir do 5º nível e depois de conquistada", () => {
    const power = distinctionPowers["campeao-dojo-golpe-concentrado"];
    const character = {
      level: 5,
      distinctionIds: ["dojo-champion"],
      attributes: { wisdom: 2 },
      powers: ["brawling"],
    };

    expect(evaluateRequirements(power.requirements, character).eligible).toBe(
      true,
    );
    expect(
      evaluateRequirements(power.requirements, { ...character, level: 4 })
        .eligible,
    ).toBe(false);
    expect(
      evaluateRequirements(power.requirements, {
        ...character,
        distinctionIds: [],
      }).eligible,
    ).toBe(false);
    expect(
      evaluateRequirements(power.requirements, { ...character, powers: [] })
        .eligible,
    ).toBe(false);
  });

  test("os novos requisitos de Caminho de classe e povo funcionam", () => {
    const warlock =
      distinctionPowers["bruxo-tormenta-conjuracao-insana"].requirements;
    const base = {
      level: 8,
      distinctionIds: ["tormenta-warlock"],
      attributes: { intelligence: 2 },
      classPaths: { arcanist: "wizard" },
      tormentaPowers: ["anatomia-insana"],
    };
    const hunter =
      distinctionPowers["cacador-cabecas-predador-alfa"].requirements;

    expect(
      formatGeneralPowerRequirement("caminho arcanist: wizard ou witch"),
    ).toBe("Caminho do Arcanista: Mago ou Bruxo");
    expect(formatGeneralPowerRequirement("povo duyshidakk")).toBe(
      "Povo Duyshidakk",
    );
    expect(evaluateRequirements(warlock, base).eligible).toBe(true);
    expect(
      evaluateRequirements(warlock, {
        ...base,
        classPaths: { arcanist: "sorcerer" },
      }).eligible,
    ).toBe(false);
    expect(
      evaluateRequirements(hunter, {
        level: 8,
        distinctionIds: ["headhunter"],
        trainedSkills: ["stealth"],
        powers: ["lobo-solitario"],
        specialDevoteeGroup: "duyshidakk",
      }).eligible,
    ).toBe(true);
    expect(
      evaluateRequirements(hunter, {
        level: 8,
        distinctionIds: ["headhunter"],
        trainedSkills: ["stealth"],
        powers: ["lobo-solitario"],
      }).eligible,
    ).toBe(false);
  });
});

describe("magias concedidas por poderes de distinção", () => {
  it("Criar Armadilha Mágica concede Conjurar Armadilha", () => {
    const trap = spells.find(({ id }) => id === "conjurar-armadilha");

    expect(trap).toMatchObject({ type: "arcane", circle: 2, sourcePage: 252 });

    const granted = getGrantedSpells({
      distinctionPowerIds: ["infiltrador-criar-armadilha-magica"],
    });

    expect(granted.map(({ spellId }) => spellId)).toEqual([
      "conjurar-armadilha",
    ]);
    expect(getGrantedSpells({ distinctionPowerIds: [] })).toEqual([]);
  });
});
