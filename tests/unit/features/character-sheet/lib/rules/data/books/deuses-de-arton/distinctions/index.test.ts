import {
  distinctionList,
  distinctionPowers,
  distinctions,
} from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";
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
} from "@/features/character-sheet/lib/rules/data/index.ts";
import type { Requirement } from "@/features/character-sheet/lib/rules/choices.ts";

const otherPowerIds = new Set([
  ...Object.keys(generalPowers),
  ...Object.keys(grantedPowers),
  ...Object.keys(tormentaPowers),
  ...Object.values(classPowers).flatMap((powers) => powers.map(({ id }) => id)),
]);

// Condições das folhas de um requisito, com all/any aninhados.
function collectRequirements(
  requirement: Requirement | undefined,
): Requirement[] {
  const nested = requirement?.all || requirement?.any;

  return nested
    ? nested.flatMap(collectRequirements)
    : ([requirement].filter(Boolean) as Requirement[]);
}

// Integridade entre os livros: os requisitos comparam ids, então um id repetido
// libera o poder errado e um id inexistente torna o poder impossível.
describe("features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts", () => {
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
      const exists: Record<string, (value: never) => boolean> = {
        power: (id: string) => id in distinctionPowers || otherPowerIds.has(id),
        trainedSkill: (id: string) => id in skills || id.startsWith("craft-"),
        deity: (id: string) => id in deities,
        spell: (id: string) => spellIds.has(id),
        classFeature: (id: string) => classFeatureIds.has(id),
        classId: (id: string) => id in classes,
        distinctionId: (id: string) => id in distinctions,
        races: (ids: string[]) => ids.every((id) => id in races),
      };
      const broken = Object.values(distinctionPowers).flatMap((power) =>
        collectRequirements(power.requirements).flatMap((requirement) =>
          Object.entries(requirement)
            .filter(
              ([kind, value]) => exists[kind] && !exists[kind](value as never),
            )
            .map(([kind, value]) => `${power.id}: ${kind} ${value}`),
        ),
      );

      expect(broken).toEqual([]);
    });

    test("Com dependências só dentro da própria distinção e sem ciclos", () => {
      const requiredPowers = (id: string) =>
        collectRequirements(distinctionPowers[id]!.requirements)
          .map(({ power }) => power)
          .filter((power) => distinctionPowers[power!]) as string[];
      const findBroken = (id: string, trail: string[] = []): string[] =>
        requiredPowers(id).flatMap((power) =>
          [...trail, id].includes(power) ||
          distinctionPowers[power]!.distinctionId !==
            distinctionPowers[id]!.distinctionId
            ? [`${id} -> ${power}`]
            : findBroken(power, [...trail, id]),
        );

      expect(
        Object.keys(distinctionPowers).flatMap((id) => findBroken(id)),
      ).toEqual([]);
    });
  });
});
