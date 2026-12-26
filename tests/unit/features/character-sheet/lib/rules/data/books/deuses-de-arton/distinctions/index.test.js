import {
  distinctionList,
  distinctionPowers,
  distinctions,
} from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.js";
import {
  classes,
  classPowers,
  classProgressions,
  deities,
  generalPowers,
  grantedPowers,
  races,
  skills,
  spells,
  tormentaPowers,
} from "@/features/character-sheet/lib/rules/data/index.js";

const otherPowerIds = new Set([
  ...Object.keys(generalPowers),
  ...Object.keys(grantedPowers),
  ...Object.keys(tormentaPowers),
  ...Object.values(classPowers).flatMap((powers) => powers.map(({ id }) => id)),
]);

// Condições das folhas de um requisito, com all/any aninhados.
function collectRequirements(requirement) {
  const nested = requirement?.all || requirement?.any;

  return nested
    ? nested.flatMap(collectRequirements)
    : [requirement].filter(Boolean);
}

// Integridade entre os livros: os requisitos comparam ids, então um id repetido
// libera o poder errado e um id inexistente torna o poder impossível.
describe("features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.js", () => {
  describe("distinctionList", () => {
    test("Com ids únicos entre os livros e os outros catálogos de poderes", () => {
      const powerIds = distinctionList.flatMap(({ powers }) =>
        powers.map(([id]) => id),
      );

      expect(Object.keys(distinctions)).toHaveLength(distinctionList.length);
      expect(new Set(powerIds).size).toBe(powerIds.length);
      expect(powerIds.filter((id) => otherPowerIds.has(id))).toEqual([]);
    });
  });

  describe("distinctionPowers", () => {
    test("Com requisitos que citam só ids existentes", () => {
      const spellIds = new Set(spells.map(({ id }) => id));
      const classFeatureIds = new Set([
        "spellcasting",
        ...Object.values(classProgressions).flatMap(({ featuresByLevel }) =>
          Object.values(featuresByLevel).flat(),
        ),
      ]);
      const exists = {
        power: (id) => id in distinctionPowers || otherPowerIds.has(id),
        trainedSkill: (id) => id in skills || id.startsWith("craft-"),
        deity: (id) => id in deities,
        spell: (id) => spellIds.has(id),
        classFeature: (id) => classFeatureIds.has(id),
        classId: (id) => id in classes,
        distinctionId: (id) => id in distinctions,
        races: (ids) => ids.every((id) => id in races),
      };
      const broken = Object.values(distinctionPowers).flatMap((power) =>
        collectRequirements(power.requirements).flatMap((requirement) =>
          Object.entries(requirement)
            .filter(([kind, value]) => exists[kind] && !exists[kind](value))
            .map(([kind, value]) => `${power.id}: ${kind} ${value}`),
        ),
      );

      expect(broken).toEqual([]);
    });

    test("Com dependências só dentro da própria distinção e sem ciclos", () => {
      const requiredPowers = (id) =>
        collectRequirements(distinctionPowers[id].requirements)
          .map(({ power }) => power)
          .filter((power) => distinctionPowers[power]);
      const findBroken = (id, trail = []) =>
        requiredPowers(id).flatMap((power) =>
          [...trail, id].includes(power) ||
          distinctionPowers[power].distinctionId !==
            distinctionPowers[id].distinctionId
            ? [`${id} -> ${power}`]
            : findBroken(power, [...trail, id]),
        );

      expect(
        Object.keys(distinctionPowers).flatMap((id) => findBroken(id)),
      ).toEqual([]);
    });
  });
});
