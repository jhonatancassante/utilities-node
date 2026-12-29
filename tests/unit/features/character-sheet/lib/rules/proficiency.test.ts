import { weapons } from "@/features/character-sheet/lib/rules/data/weapons.ts";
import { armors } from "@/features/character-sheet/lib/rules/data/armors.ts";
import { getOriginEffects } from "@/features/character-sheet/lib/rules/origin-effects.ts";
import {
  collectProficiencies,
  getChoosableProficiencies,
  isArmorProficient,
  isWeaponProficient,
  withCommonProficiencies,
} from "@/features/character-sheet/lib/rules/proficiency.ts";

const weapon = (id: string) => weapons.find((entry) => entry.id === id);
const armor = (id: string) => armors.find((entry) => entry.id === id);
const prof = (options: Parameters<typeof collectProficiencies>[0]) =>
  collectProficiencies(options);
const stoneAxe = prof({ base: ["shields", "stone-axe-weapons"] });

describe("features/character-sheet/lib/rules/proficiency.ts", () => {
  describe(".collectProficiencies()", () => {
    test("Abençoar Arma dá proficiência com a arma preferida da divindade", () => {
      const result = prof({
        base: ["shields"],
        deityId: "khalmyr",
        selectedClassPowersByClass: { cleric: ["bless-weapon"] },
      });
      const without = prof({ base: [], deityId: "khalmyr" });

      expect([...result.weapons]).toEqual(["longsword"]);
      expect(without.weapons.size).toBe(0);
    });
  });

  describe(".isWeaponProficient()", () => {
    test("Todos sabem usar armas simples; marciais, exóticas e de fogo exigem proficiência", () => {
      const none = prof({ base: [] });

      expect(isWeaponProficient(weapon("dagger"), none)).toBe(true);
      expect(isWeaponProficient(weapon("longsword"), none)).toBe(false);
      expect(isWeaponProficient(weapon("pistol"), none)).toBe(false);
      expect(
        isWeaponProficient(
          weapon("longsword"),
          prof({ base: ["martial-weapons"] }),
        ),
      ).toBe(true);
      expect(
        isWeaponProficient(
          weapon("pistol"),
          prof({ base: ["martial-weapons"] }),
        ),
      ).toBe(false);
      expect(
        isWeaponProficient(
          weapon("pistol"),
          prof({ base: ["martial-weapons", "firearms"] }),
        ),
      ).toBe(true);
    });

    test("Armas exóticas exigem a proficiência exótica; espada bastarda vale também como marcial de duas mãos", () => {
      const martial = prof({ base: ["martial-weapons"] });

      expect(isWeaponProficient(weapon("net"), martial)).toBe(false);
      expect(
        isWeaponProficient(
          weapon("net"),
          prof({ base: ["martial-weapons", "exotic-weapons"] }),
        ),
      ).toBe(true);
      expect(isWeaponProficient(weapon("bastard-sword"), martial)).toBe(true);
    });

    test("Com proficiências desconhecidas, não penaliza", () => {
      expect(isWeaponProficient(weapon("longsword"), null)).toBe(true);
    });

    test("Origem regional concede armas específicas", () => {
      const effects = getOriginEffects("guardiao-glacial");
      const result = prof({ base: [], originEffects: effects });

      expect(isWeaponProficient(weapon("longbow"), result)).toBe(true);
      expect(isWeaponProficient(weapon("battleaxe"), result)).toBe(true);
      expect(isWeaponProficient(weapon("longsword"), result)).toBe(false);
    });

    test("Tradição anã trata as armas tradicionais dos anões como simples", () => {
      const dwarf = prof({ base: [], raceId: "dwarf" });
      const human = prof({ base: [], raceId: "human" });

      for (const id of ["handaxe", "warhammer", "maul", "pick"]) {
        expect(isWeaponProficient(weapon(id), dwarf)).toBe(true);
        expect(isWeaponProficient(weapon(id), human)).toBe(false);
      }
    });

    test("Kliren recebe armas de fogo e hobgoblin, armas marciais", () => {
      const kliren = prof({ base: [], raceId: "kliren" });
      const hobgoblin = prof({ base: [], raceId: "hobgoblin" });

      expect(isWeaponProficient(weapon("pistol"), kliren)).toBe(true);
      expect(isWeaponProficient(weapon("longsword"), kliren)).toBe(false);
      expect(isWeaponProficient(weapon("longsword"), hobgoblin)).toBe(true);
      expect(isWeaponProficient(weapon("pistol"), hobgoblin)).toBe(false);
    });

    test("Pistoleiro, Armeiro e Balística liberam cada um as suas armas", () => {
      const usable = (classId: string, powerId: string) =>
        ["longsword", "longbow", "pistol"].filter((id) =>
          isWeaponProficient(
            weapon(id),
            prof({
              base: [],
              selectedClassPowersByClass: { [classId]: [powerId] },
            }),
          ),
        );

      expect(usable("buccaneer", "gunfighter")).toEqual(["pistol"]);
      expect(usable("inventor", "armorer")).toEqual(["longsword"]);
      expect(usable("inventor", "ballistics")).toEqual(["longbow", "pistol"]);
    });

    test("Machado de Pedra só sabe usar as sete armas da classe e as mágicas feitas delas", () => {
      for (const id of [
        "dagger",
        "javelin",
        "club",
        "sling",
        "spear",
        "handaxe",
        "greatclub",
        "azagaia-dos-relampagos",
      ]) {
        expect(isWeaponProficient(weapon(id), stoneAxe)).toBe(true);
      }
      expect(isWeaponProficient(weapon("mace"), stoneAxe)).toBe(false);
      expect(isWeaponProficient(weapon("longsword"), stoneAxe)).toBe(false);
    });

    test("Machado de Pedra com uma arma aprendida sabe usar só ela", () => {
      const learned = prof({ base: ["stone-axe-weapons", "longsword"] });

      expect(isWeaponProficient(weapon("longsword"), learned)).toBe(true);
      expect(isWeaponProficient(weapon("mace"), learned)).toBe(false);
    });
  });

  describe(".withCommonProficiencies()", () => {
    test("Soma as comuns a todas as classes, menos ao Machado de Pedra, sem repetir", () => {
      expect(withCommonProficiencies(["shields"])).toEqual([
        "simple-weapons",
        "light-armor",
        "shields",
      ]);
      // O segundo "shields" vem de origens como Legionário.
      expect(
        withCommonProficiencies(["shields", "stone-axe-weapons", "shields"]),
      ).toEqual(["shields", "stone-axe-weapons"]);
    });
  });

  describe(".getChoosableProficiencies()", () => {
    test("Oferece marciais, fogo, armadura pesada e escudos; exóticas só com marciais", () => {
      expect(getChoosableProficiencies([])).toEqual([
        "martial-weapons",
        "firearms",
        "heavy-armor",
        "shields",
      ]);
      expect(getChoosableProficiencies(["martial-weapons", "shields"])).toEqual(
        ["firearms", "heavy-armor", "exotic-weapons"],
      );
    });
  });

  describe(".isArmorProficient()", () => {
    test("Armadura leve é para todos; pesada e escudo exigem proficiência", () => {
      const none = prof({ base: [] });

      expect(isArmorProficient(armor("leather-armor"), none)).toBe(true);
      expect(isArmorProficient(armor("scale-mail"), none)).toBe(false);
      expect(isArmorProficient(armor("light-shield"), none)).toBe(false);
      expect(
        isArmorProficient(armor("scale-mail"), prof({ base: ["heavy-armor"] })),
      ).toBe(true);
      expect(
        isArmorProficient(armor("light-shield"), prof({ base: ["shields"] })),
      ).toBe(true);
    });

    test("Com proficiências desconhecidas, não penaliza", () => {
      expect(isArmorProficient(armor("scale-mail"), null)).toBe(true);
    });

    test("Machado de Pedra não sabe usar armadura leve, mas sabe usar escudo", () => {
      expect(isArmorProficient(armor("leather-armor"), stoneAxe)).toBe(false);
      expect(isArmorProficient(armor("light-shield"), stoneAxe)).toBe(true);
    });
  });
});
