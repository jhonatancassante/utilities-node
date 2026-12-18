import { applyRaceModifiers } from "@/features/character-sheet/lib/rules/attributes.js";
import { calculateDerivedStats } from "@/features/character-sheet/lib/rules/calculations.js";
import { resolveRaceChoices } from "@/features/character-sheet/lib/rules/choices.js";
import {
  getRaceFeatureDetails,
  races,
  resolveRaceVariant,
} from "@/features/character-sheet/lib/rules/data/races.js";
import { getArmorWornItemAdjustment } from "@/features/character-sheet/lib/rules/race-powers.js";

const ZERO = {
  strength: 0,
  dexterity: 0,
  constitution: 0,
  intelligence: 0,
  wisdom: 0,
  charisma: 0,
};
const mods = (choices) => applyRaceModifiers(ZERO, "golem", choices);
const stats = (raceChoices) =>
  calculateDerivedStats({
    attributes: ZERO,
    classId: "warrior",
    raceId: "golem",
    raceChoices,
  });

// Golens despertos (Ameaças de Arton, pp. 134–135): o golem base (Força +1,
// Carisma –1) soma o chassi e o tamanho.
describe("features/character-sheet/lib/rules/data/races.js", () => {
  describe(".resolveRaceVariant()", () => {
    test("sem escolhas, continua sendo o golem de ferro médio do Livro Base", () => {
      expect(resolveRaceVariant("golem", {})).toBe(races.golem);
      expect(mods({})).toEqual({
        ...ZERO,
        strength: 2,
        constitution: 1,
        charisma: -1,
      });
      // Ferro explícito dá o mesmo resultado.
      expect(mods({ chassis: "ferro" })).toEqual(mods({}));
      expect(stats({}).defense).toBe(12);
      expect(stats({}).movement.land).toBe(6);
    });

    test("bronze: +1 em dois atributos à escolha", () => {
      expect(
        mods({
          chassis: "bronze",
          flexibleAttributes: ["dexterity", "wisdom"],
        }),
      ).toEqual({
        ...ZERO,
        strength: 1,
        charisma: -1,
        dexterity: 1,
        wisdom: 1,
      });
      expect(() =>
        mods({ chassis: "bronze", flexibleAttributes: [] }),
      ).toThrow();
      expect(resolveRaceVariant("golem", { chassis: "bronze" })).toMatchObject({
        flexibleBonuses: { count: 2 },
      });
      expect(
        resolveRaceVariant("golem", { chassis: "pedra" }).flexibleBonuses,
      ).toBeUndefined();
    });

    test("traços do chassi: Defesa, deslocamento e penalidades", () => {
      // Só o ferro dá +2 na Defesa e tem penalidade de armadura.
      expect(stats({ chassis: "ferro" }).defense).toBe(12);
      expect(stats({ chassis: "barro" }).defense).toBe(10);
      expect(stats({ chassis: "pedra" }).defense).toBe(10);
      // Barro, bronze e espelhos mantêm o deslocamento normal de 9 m.
      expect(stats({ chassis: "barro" }).movement.land).toBe(9);
      expect(stats({ chassis: "espelhos" }).movement.land).toBe(9);
      expect(stats({ chassis: "bronze" }).movement.land).toBe(9);
      for (const chassis of ["carne", "gelo-eterno", "pedra", "sucata"]) {
        expect(stats({ chassis }).movement.land).toBe(6);
      }
      expect(
        resolveRaceVariant("golem", { chassis: "pedra" }).traits,
      ).toMatchObject({
        cannotRun: true,
        damageReduction: { slashing: 5, fire: 5, piercing: 5 },
      });
      // Bronze ignora a penalidade de armaduras pesadas e de carga.
      const heavy = calculateDerivedStats({
        attributes: ZERO,
        classId: "warrior",
        raceId: "golem",
        raceChoices: { chassis: "bronze" },
        wearingHeavyArmor: true,
        overloaded: true,
      });
      expect(heavy.movement.land).toBe(9);
      const barroHeavy = calculateDerivedStats({
        attributes: ZERO,
        classId: "warrior",
        raceId: "golem",
        raceChoices: { chassis: "barro" },
        wearingHeavyArmor: true,
        overloaded: true,
      });
      expect(barroHeavy.movement.land).toBe(3);
    });
  });

  describe("golemVariants", () => {
    test.each([
      ["barro", { strength: 1, constitution: 2, charisma: -1 }],
      ["carne", { strength: 2, constitution: 2, charisma: -2 }],
      ["espelhos", { strength: 1, constitution: -1, wisdom: 1, charisma: 1 }],
      ["gelo-eterno", { strength: 1, constitution: 2, charisma: -1 }],
      ["pedra", { strength: 1, constitution: 2, charisma: -1 }],
      ["sucata", { strength: 2, constitution: 1, charisma: -1 }],
    ])("chassi %s soma os modificadores ao golem base", (chassis, expected) => {
      expect(mods({ chassis })).toEqual({ ...ZERO, ...expected });
    });

    test("tamanho: Pequeno Destreza +1, Grande Destreza –1", () => {
      expect(mods({ golemSize: "small" }).dexterity).toBe(1);
      expect(mods({ golemSize: "large" }).dexterity).toBe(-1);
      expect(mods({ golemSize: "medium" }).dexterity).toBe(0);
      expect(stats({ golemSize: "small" }).size).toBe("small");
      expect(stats({ golemSize: "large" }).size).toBe("large");
      expect(stats({ golemSize: "medium" }).size).toBe("medium");
    });
  });

  describe(".getArmorWornItemAdjustment()", () => {
    test("somente o bronze usa o limite de itens vestidos com armadura", () => {
      const equipment = { armorId: "brunea" };

      expect(
        getArmorWornItemAdjustment("golem", { chassis: "bronze" }, equipment),
      ).toBe(-1);
      expect(
        getArmorWornItemAdjustment("golem", { chassis: "bronze" }, {}),
      ).toBe(0);
      expect(
        getArmorWornItemAdjustment("golem", { chassis: "ferro" }, equipment),
      ).toBe(0);
      expect(getArmorWornItemAdjustment("golem", {}, equipment)).toBe(0);
    });
  });

  describe(".getRaceFeatureDetails()", () => {
    test("habilidade do chassi aparece com nome e descrição", () => {
      const names = getRaceFeatureDetails("golem", { chassis: "barro" }).map(
        ({ name }) => name,
      );
      expect(names).toContain("Chassi de Barro");
      expect(names).not.toContain("Chassi");
      expect(
        getRaceFeatureDetails("golem", { energySource: "steam" }).map(
          ({ id }) => id,
        ),
      ).toContain("energy-source");
      expect(getRaceFeatureDetails("golem", {}).map(({ id }) => id)).toContain(
        "chassis",
      );
    });
  });

  describe(".resolveRaceChoices()", () => {
    const resolve = (selections) =>
      resolveRaceChoices({
        raceId: "golem",
        selections: { generalPower: "esquiva", ...selections },
      });

    test("o golem do Livro Base segue válido sem as escolhas novas", () => {
      expect(resolve({ elementalSource: "fire" }).valid).toBe(true);
      expect(resolve({}).valid).toBe(false);
      expect(resolve({ elementalSource: "inexistente" }).valid).toBe(false);
    });

    test("chassi e tamanho precisam ser válidos", () => {
      expect(resolve({ elementalSource: "fire", chassis: "pedra" }).valid).toBe(
        true,
      );
      expect(resolve({ elementalSource: "fire", chassis: "ouro" }).valid).toBe(
        false,
      );
      expect(
        resolve({ elementalSource: "fire", golemSize: "huge" }).valid,
      ).toBe(false);
    });

    test("fonte de energia: alquímica, vapor e sagrada dispensam a fonte elemental", () => {
      expect(resolve({ energySource: "alchemical" }).valid).toBe(true);
      expect(resolve({ energySource: "steam" }).valid).toBe(true);
      expect(resolve({ energySource: "sacred" }).valid).toBe(false);
      expect(
        resolve({
          energySource: "sacred",
          sacredSpell: "primeira-impressao-inexistente",
        }).valid,
      ).toBe(false);
      expect(resolve({ energySource: "elemental" }).valid).toBe(false);
      expect(
        resolve({ energySource: "elemental", elementalSource: "air" }).valid,
      ).toBe(true);
    });

    test("carne não aceita vapor nem elemental de água ou fogo", () => {
      expect(resolve({ chassis: "carne", energySource: "steam" }).valid).toBe(
        false,
      );
      expect(
        resolve({
          chassis: "carne",
          energySource: "elemental",
          elementalSource: "water",
        }).valid,
      ).toBe(false);
      expect(resolve({ chassis: "carne", elementalSource: "fire" }).valid).toBe(
        false,
      );
      expect(
        resolve({ chassis: "carne", elementalSource: "earth" }).valid,
      ).toBe(true);
      expect(
        resolve({ chassis: "carne", energySource: "alchemical" }).valid,
      ).toBe(true);
    });

    test("gelo eterno não aceita vapor nem elemental de fogo", () => {
      expect(
        resolve({ chassis: "gelo-eterno", energySource: "steam" }).valid,
      ).toBe(false);
      expect(
        resolve({ chassis: "gelo-eterno", elementalSource: "fire" }).valid,
      ).toBe(false);
      expect(
        resolve({ chassis: "gelo-eterno", elementalSource: "water" }).valid,
      ).toBe(true);
    });
  });
});
