import {
  classPowers,
  getClassPowers,
} from "@/features/character-sheet/lib/rules/data/class-powers/index.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";
import { generalPowers } from "@/features/character-sheet/lib/rules/data/general-powers.ts";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.ts";

const idsOf = (classId: string) => getClassPowers(classId).map(({ id }) => id);

describe("features/character-sheet/lib/rules/data/class-powers/index.ts", () => {
  describe(".getClassPowers()", () => {
    test("Com todas as classes do catálogo", () => {
      for (const classId of Object.keys(classes)) {
        expect(getClassPowers(classId).length).toBeGreaterThan(0);
      }
    });

    test("Com classe inexistente", () => {
      expect(() => getClassPowers("nada")).toThrow(
        "Catálogo de poderes de classe não encontrado: nada.",
      );
    });

    test("Com variante que exclui ou acrescenta poderes à classe básica", () => {
      expect(idsOf("druid")).toContain("wild-shape");
      expect(idsOf("hermit")).not.toContain("wild-shape");
      // Depende de um poder que depende da Forma Selvagem.
      expect(idsOf("druid")).toContain("elemental-eruption");
      expect(idsOf("hermit")).not.toContain("elemental-eruption");
      expect(idsOf("necromancer")).toContain("lich-ritual");
      expect(idsOf("arcanist")).not.toContain("lich-ritual");
    });

    test("Com poderes do Livro Base e de Heróis de Arton juntos", () => {
      expect(classPowers.rogue!.some((p) => p.id === "crime-king")).toBe(true);
      expect(classPowers.rogue!.some((p) => p.id === "assassinate")).toBe(true);
    });
  });

  describe("classPowers", () => {
    test("Pré-requisitos de poder e de magia apontam para ids existentes", () => {
      const spellIds = new Set(spells.map(({ id }) => id));
      const missing = Object.keys(classes).flatMap((classId) => {
        const ids = new Set([...idsOf(classId), ...Object.keys(generalPowers)]);
        return getClassPowers(classId).flatMap((power) =>
          [
            ...(power.requirements || []).flatMap((requirement) => {
              if (requirement.startsWith("spell:")) {
                return spellIds.has(requirement.slice(6)) ? [] : [requirement];
              }
              return requirement.startsWith("power:")
                ? requirement
                    .slice(6)
                    .split("-or-")
                    .filter((id) => !ids.has(id) && !spellIds.has(id))
                : [];
            }),
            ...(typeof power.effect?.learnSpell === "string" &&
            !spellIds.has(power.effect.learnSpell)
              ? [power.effect.learnSpell]
              : []),
          ].map((id) => `${classId}/${power.id}: ${id}`),
        );
      });
      expect(missing).toEqual([]);
    });

    test("Ids são únicos dentro de cada classe", () => {
      const repeated = Object.keys(classPowers).filter(
        (classId) => new Set(idsOf(classId)).size !== idsOf(classId).length,
      );
      expect(repeated).toEqual([]);
    });
  });
});
