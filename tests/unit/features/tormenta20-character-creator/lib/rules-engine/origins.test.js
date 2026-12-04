import { generalPowers } from "@/features/tormenta20-character-creator/lib/rules-engine/data/general-powers.js";
import { originPowers } from "@/features/tormenta20-character-creator/lib/rules-engine/data/origin-powers.js";
import { originStartingEquipment } from "@/features/tormenta20-character-creator/lib/rules-engine/data/origin-equipment.js";
import { origins } from "@/features/tormenta20-character-creator/lib/rules-engine/data/origins.js";
import { skills } from "@/features/tormenta20-character-creator/lib/rules-engine/data/skills.js";
import { tormentaPowers } from "@/features/tormenta20-character-creator/lib/rules-engine/data/tormenta-powers.js";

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
      expect(origin.skills.every((skillId) => Object.hasOwn(skills, skillId))).toBe(
        true,
      );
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
