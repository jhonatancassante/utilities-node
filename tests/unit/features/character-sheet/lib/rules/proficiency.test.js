import { calculateSkillBonus } from "@/features/character-sheet/lib/rules/calculations.js";
import { weapons } from "@/features/character-sheet/lib/rules/data/weapons.js";
import { armors } from "@/features/character-sheet/lib/rules/data/armors.js";
import { calculateEquipmentLoad } from "@/features/character-sheet/lib/rules/equipment.js";
import { getOriginEffects } from "@/features/character-sheet/lib/rules/origin-effects.js";
import {
  collectProficiencies,
  getChoosableProficiencies,
  isArmorProficient,
  isWeaponProficient,
} from "@/features/character-sheet/lib/rules/proficiency.js";
import { validateCharacterProgression } from "@/features/character-sheet/lib/rules/progression-validation.js";
import { buildEquipmentList } from "@/features/character-sheet/lib/sheet-view.js";

const weapon = (id) => weapons.find((entry) => entry.id === id);
const armor = (id) => armors.find((entry) => entry.id === id);
const prof = (options) => collectProficiencies(options);

describe("features/character-sheet/lib/rules/proficiency.js", () => {
  describe("Armas", () => {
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

    test("Sem proficiência nada é penalizado quando as proficiências são desconhecidas", () => {
      expect(isWeaponProficient(weapon("longsword"), null)).toBe(true);
      expect(isArmorProficient(armor("scale-mail"), null)).toBe(true);
    });

    test("Armas do livro Ameaças seguem a mesma regra (gládio é marcial)", () => {
      expect(isWeaponProficient(weapon("gladius"), prof({ base: [] }))).toBe(
        false,
      );
      expect(
        isWeaponProficient(
          weapon("gladius"),
          prof({ base: [], originEffects: getOriginEffects("legionario") }),
        ),
      ).toBe(true);
    });
  });

  describe("Fontes de proficiência", () => {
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

    test("Kliren e hobgoblins recebem armas de fogo e marciais", () => {
      expect(
        isWeaponProficient(
          weapon("pistol"),
          prof({ base: [], raceId: "kliren" }),
        ),
      ).toBe(true);
    });

    test("Poderes de classe: Pistoleiro, Armeiro e Balística", () => {
      expect(
        isWeaponProficient(
          weapon("pistol"),
          prof({
            base: [],
            selectedClassPowersByClass: { buccaneer: ["gunfighter"] },
          }),
        ),
      ).toBe(true);

      const melee = prof({
        base: [],
        selectedClassPowersByClass: { inventor: ["armorer"] },
      });
      const gunnery = prof({
        base: [],
        selectedClassPowersByClass: { inventor: ["ballistics"] },
      });
      const either = [melee, gunnery].map((result) => ({
        sword: isWeaponProficient(weapon("longsword"), result),
        bow: isWeaponProficient(weapon("longbow"), result),
        gun: isWeaponProficient(weapon("pistol"), result),
      }));

      expect(either.some(({ sword }) => sword)).toBe(true);
      expect(either.some(({ bow, gun }) => bow && gun)).toBe(true);
    });

    test("Abençoar Arma dá proficiência com a arma preferida da divindade", () => {
      const result = prof({
        base: ["shields"],
        deityId: "khalmyr",
        selectedClassPowersByClass: { cleric: ["bless-weapon"] },
      });
      const without = prof({ base: [], deityId: "khalmyr" });

      expect(result.weapons.size).toBe(1);
      expect(without.weapons.size).toBe(0);
    });
  });

  describe("Poder Proficiência", () => {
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

  describe("Armaduras e escudos", () => {
    test("Armadura leve é para todos; pesada e escudo exigem proficiência", () => {
      const none = prof({ base: [] });

      expect(isArmorProficient(armor("leather-armor"), none)).toBe(true);
      expect(isArmorProficient(armor("scale-mail"), none)).toBe(false);
      expect(isArmorProficient(armor("light-shield"), none)).toBe(false);
      expect(
        isArmorProficient(
          armor("light-shield"),
          prof({ base: [], originEffects: getOriginEffects("legionario") }),
        ),
      ).toBe(false);
      expect(
        isArmorProficient(
          armor("light-shield"),
          prof({
            base: ["shields"],
            originEffects: getOriginEffects("legionario"),
          }),
        ),
      ).toBe(true);
    });
  });

  describe("No inventário", () => {
    const equipment = {
      armorId: "scale-mail",
      shieldId: "light-shield",
      items: [
        { type: "weapon", id: "longsword", quantity: 1 },
        { type: "weapon", id: "dagger", quantity: 1 },
      ],
    };
    const load = (proficiencies) =>
      calculateEquipmentLoad({ equipment, proficiencies });

    test("Sem proficiência: avisa e acumula a penalidade de armadura das peças", () => {
      const result = load(prof({ base: [] }));

      expect(result.unproficientWeaponIds).toEqual(["longsword"]);
      expect(result.nonProficientArmorPenalty).toBeLessThan(0);
      expect(result.nonProficientArmorPenalty).toBe(result.armorPenalty);
      expect(result.useWarnings.join(" ")).toMatch(
        /Sem proficiência com Espada longa: -5/,
      );
      expect(result.useWarnings.join(" ")).toMatch(
        /Sem proficiência com Brunea/,
      );
    });

    test("Com proficiência não há avisos nem penalidade extra", () => {
      const result = load(
        prof({ base: ["martial-weapons", "heavy-armor", "shields"] }),
      );

      expect(result.unproficientWeaponIds).toEqual([]);
      expect(result.nonProficientArmorPenalty).toBe(0);
    });

    test("Sem informar proficiências nada é cobrado (compatibilidade)", () => {
      const result = load(null);

      expect(result.unproficientWeaponIds).toEqual([]);
      expect(result.nonProficientArmorPenalty).toBe(0);
    });

    test("A ficha marca a arma sem proficiência", () => {
      const result = load(prof({ base: [] }));
      const list = buildEquipmentList(equipment, result);
      const entries = list.groups.flatMap(({ entries: group }) => group);

      expect(
        entries.find(({ name }) => name === "Espada longa").description,
      ).toContain("Sem proficiência: -5 nos testes de ataque.");
      expect(
        entries.find(({ name }) => name === "Adaga").description,
      ).not.toContain("Sem proficiência");
    });
  });

  describe("Perícias de Força e Destreza", () => {
    const base = {
      attributes: { strength: 2, dexterity: 2, intelligence: 2 },
      level: 1,
      trained: true,
      raceId: "human",
    };

    test("A penalidade sem proficiência vale para Luta, Pontaria e Reflexos, mas não para Intelecto", () => {
      for (const skillId of ["fight", "aim", "reflexes", "initiative"]) {
        expect(
          calculateSkillBonus({
            ...base,
            skillId,
            nonProficiencyPenalty: -3,
          }),
        ).toBe(calculateSkillBonus({ ...base, skillId }) - 3);
      }

      expect(
        calculateSkillBonus({
          ...base,
          skillId: "knowledge",
          nonProficiencyPenalty: -3,
        }),
      ).toBe(calculateSkillBonus({ ...base, skillId: "knowledge" }));
    });

    test("Perícias que já sofrem a penalidade de armadura não a recebem duas vezes", () => {
      expect(
        calculateSkillBonus({
          ...base,
          skillId: "acrobatics",
          armorPenalty: -3,
          nonProficiencyPenalty: -3,
        }),
      ).toBe(calculateSkillBonus({ ...base, skillId: "acrobatics" }) - 3);
    });
  });

  describe("No motor de criação e progressão", () => {
    const attributes = { constitution: 1, dexterity: 1, strength: 1 };
    const equipment = {
      armorId: "",
      shieldId: "",
      items: [{ type: "weapon", id: "net", quantity: 1 }],
    };
    const run = (levels) =>
      validateCharacterProgression({
        levels,
        attributes,
        equipment,
        proficiencies: ["martial-weapons", "heavy-armor", "shields"],
      });

    test("Arma exótica sem proficiência é sinalizada na progressão", () => {
      const result = run([{ classId: "warrior" }]);

      expect(result.equipmentLoad.unproficientWeaponIds).toEqual(["net"]);
    });

    test("O poder Proficiência em armas exóticas resolve o aviso", () => {
      const result = run([
        { classId: "warrior" },
        {
          classId: "warrior",
          power: {
            type: "general",
            id: "proficiencia",
            options: { proficiencyId: "exotic-weapons" },
          },
        },
      ]);

      expect(result.errors).toEqual([]);
      expect(result.equipmentLoad.unproficientWeaponIds).toEqual([]);
    });

    test("O poder Proficiência não oferece armas exóticas a quem não tem marciais", () => {
      const result = validateCharacterProgression({
        levels: [
          { classId: "arcanist" },
          {
            classId: "arcanist",
            power: {
              type: "general",
              id: "proficiencia",
              options: { proficiencyId: "exotic-weapons" },
            },
          },
        ],
        attributes,
      });

      expect(result.errors.join(" ")).toMatch(/proficiência válida/);
    });
  });
});
