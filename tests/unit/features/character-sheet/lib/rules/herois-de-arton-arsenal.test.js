import { ammunition } from "@/features/character-sheet/lib/rules/data/ammunition.js";
import { armors } from "@/features/character-sheet/lib/rules/data/armors.js";
import { SOURCE_HEROES_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.js";
import { weapons } from "@/features/character-sheet/lib/rules/data/weapons.js";
import { calculateEquipmentEffects } from "@/features/character-sheet/lib/rules/equipment-use.js";

const heroesWeapons = weapons.filter(
  ({ source }) => source === SOURCE_HEROES_OF_ARTON,
);
const heroesArmors = armors.filter(
  ({ source }) => source === SOURCE_HEROES_OF_ARTON,
);

describe("Heróis de Arton: arsenal", () => {
  it("cadastra as armas e armaduras da Tabela 3-1 e 3-3", () => {
    expect(heroesWeapons).toHaveLength(39);
    expect(heroesArmors).toHaveLength(14);
  });

  it("usa munições existentes no catálogo", () => {
    const ids = new Set(ammunition.map(({ id }) => id));

    const missing = heroesWeapons
      .filter(({ ammunition: id }) => id && !ids.has(id))
      .map(({ id }) => id);

    expect(missing).toEqual([]);
  });

  it("registra dano, crítico e tipo de armas representativas", () => {
    const find = (id) => weapons.find((weapon) => weapon.id === id);

    expect(find("execution-sword")).toMatchObject({
      damage: "2d6",
      critical: "18/x4",
      damageType: "slashing",
    });
    expect(find("pole-axe").alternateUse).toMatchObject({
      proficiency: "martial",
      hands: 2,
    });
    expect(find("unhorser").damage).toBeUndefined();
  });

  it("aplica redução de dano e resistência a magia das armaduras", () => {
    const find = (id) => armors.find((armor) => armor.id === id);
    const stone = calculateEquipmentEffects({ armor: find("stone-armor") });
    const lead = calculateEquipmentEffects({ armor: find("lead-armor") });
    const coin = calculateEquipmentEffects({ armor: find("coin-mail") });

    expect(stone.combat.damageReduction).toBe(2);
    expect(lead.combat.magicResistance).toBe(2);
    expect(coin.skillBonuses.diplomacy).toBe(2);
  });

  it("o escudo de vime ocupa as duas mãos", () => {
    const shield = armors.find(({ id }) => id === "wicker-shield");

    expect(calculateEquipmentEffects({ shield }).handsUsed).toBe(2);
  });
});
