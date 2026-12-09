import { generalPowers } from "@/features/character-sheet/lib/rules/data/general-powers.js";
import { originStartingEquipment } from "@/features/character-sheet/lib/rules/data/origin-equipment.js";
import { originPowers } from "@/features/character-sheet/lib/rules/data/origin-powers.js";
import { origins } from "@/features/character-sheet/lib/rules/data/origins.js";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.js";
import { tormentaPowers } from "@/features/character-sheet/lib/rules/data/tormenta-powers.js";

describe("catálogo de origens de Tormenta20", () => {
  test("contém 35 origens únicas e equipamento inicial para cada uma", () => {
    const originIds = origins.map(({ id }) => id);

    expect(origins).toHaveLength(35);
    expect(new Set(originIds).size).toBe(originIds.length);
    expect(Object.keys(originStartingEquipment).sort()).toEqual(
      [...originIds].sort(),
    );
  });

  test("referencia apenas perícias e poderes existentes", () => {
    const validPowerIds = new Set([
      ...Object.keys(generalPowers),
      ...Object.keys(tormentaPowers),
      ...Object.keys(originPowers),
    ]);

    for (const origin of origins) {
      expect(
        origin.skills.every((skillId) => Object.hasOwn(skills, skillId)),
      ).toBe(true);
      expect(origin.powers.every((powerId) => validPowerIds.has(powerId))).toBe(
        true,
      );
    }

    expect(
      Object.keys(originPowers).every((powerId) =>
        origins.some((origin) => origin.powers.includes(powerId)),
      ),
    ).toBe(true);
  });
});
