import { applyRaceModifiers } from "@/features/character-sheet/lib/rules/attributes.js";
import { resolveRaceChoices } from "@/features/character-sheet/lib/rules/choices.js";
import { getRaceFeatureDetails } from "@/features/character-sheet/lib/rules/data/races.js";
import { getGrantedSpells } from "@/features/character-sheet/lib/rules/granted-spells.js";
import { combineOriginEffects } from "@/features/character-sheet/lib/rules/origin-effects.js";
import {
  getSuraggelHeritageEffects,
  validateSuraggelHeritage,
} from "@/features/character-sheet/lib/rules/suraggel-heritage.js";
import { calculateEquipmentLoad } from "@/features/character-sheet/lib/rules/equipment.js";

const base = { lineage: "aggelus" };

describe("features/character-sheet/lib/rules/suraggel-heritage.js", () => {
  describe(".resolveRaceChoices()", () => {
    it("a herança é opcional e valida as opções", () => {
      expect(
        resolveRaceChoices({ raceId: "suraggel", selections: base }).valid,
      ).toBe(true);
      expect(
        resolveRaceChoices({
          raceId: "suraggel",
          selections: { ...base, heritage: "inexistente" },
        }).valid,
      ).toBe(false);
      expect(
        resolveRaceChoices({
          raceId: "suraggel",
          selections: { ...base, heritage: "deathok" },
        }).valid,
      ).toBe(false);
      expect(
        resolveRaceChoices({
          raceId: "suraggel",
          selections: {
            ...base,
            heritage: "deathok",
            heritageOptions: { skills: ["stealth", "will"] },
          },
        }).valid,
      ).toBe(true);
    });
  });

  describe(".validateSuraggelHeritage()", () => {
    it("valida cada tipo de escolha", () => {
      const errors = (heritage, heritageOptions) =>
        validateSuraggelHeritage({ heritage, heritageOptions });

      expect(errors("al-gazara", { attribute: "luck" })).toHaveLength(1);
      expect(errors("al-gazara", { attribute: "wisdom" })).toHaveLength(0);
      expect(errors("arboria", { form: "ferocious" })).toHaveLength(1);
      expect(errors("chacina", { form: "ferocious" })).toHaveLength(0);
      expect(errors("ramknal", { skills: ["fight", "stealth"] })).toHaveLength(
        1,
      );
      expect(
        errors("ramknal", { skills: ["gambling", "stealth"] }),
      ).toHaveLength(0);
      expect(
        errors("pelagia", { skills: ["will", "will", "fight"] }),
      ).toHaveLength(1);
      expect(
        errors("magika", { spellId: "luz", attribute: "wisdom" }),
      ).toHaveLength(1);
      expect(errors("nivenciuen", { ability: "magical-blood" })).toHaveLength(
        0,
      );
      expect(errors("werra", { mode: "martial" })).toHaveLength(0);
      expect(
        errors("werra", { mode: "exotic", weaponIds: ["a"] }),
      ).toHaveLength(1);
    });
  });

  describe(".applyRaceModifiers()", () => {
    it("Al-Gazara soma +1 no atributo sorteado", () => {
      const attributes = applyRaceModifiers(
        {
          strength: 0,
          dexterity: 0,
          constitution: 0,
          intelligence: 0,
          wisdom: 0,
          charisma: 0,
        },
        "suraggel",
        {
          ...base,
          heritage: "al-gazara",
          heritageOptions: { attribute: "strength" },
        },
      );

      expect(attributes.strength).toBe(1);
      expect(attributes.wisdom).toBe(2);
    });
  });

  describe(".getSuraggelHeritageEffects()", () => {
    it("aplica os efeitos numéricos", () => {
      const effects = (heritage, heritageOptions = {}, level = 1) =>
        getSuraggelHeritageEffects(
          "suraggel",
          { ...base, heritage, heritageOptions },
          { level },
        );

      expect(effects("kundali").defenseBonus).toBe(2);
      expect(effects("drashantyr").additionalMana).toBe(1);
      expect(effects("drashantyr").damageReductionByType).toEqual({
        acid: 5,
        electricity: 5,
        fire: 5,
        cold: 5,
        light: 5,
        darkness: 5,
      });
      expect(effects("odisseia").skillBonuses).toEqual({
        initiative: 2,
        perception: 2,
      });
      expect(effects("odisseia").loadCapacityBonus).toBe(2);
      expect(
        effects("deathok", { skills: ["acrobatics", "will"] }).skillBonuses,
      ).toEqual({ acrobatics: 2, will: 2 });
      expect(effects("vitalia", {}, 1).hitPoints).toBe(5);
      expect(effects("vitalia", {}, 5).hitPoints).toBe(10);
      expect(effects("vitalia", {}, 17).hitPoints).toBe(20);
      expect(
        effects("nivenciuen", { ability: "grace-of-glorienn" }).movement,
      ).toBe(3);
      expect(
        effects("nivenciuen", { ability: "magical-blood" }, 4).additionalMana,
      ).toBe(4);
      expect(effects("werra", { mode: "martial" }).proficiencies).toContain(
        "martial-weapons",
      );
      expect(
        effects("werra", { mode: "martial" }).weaponAttackBonuses[0].attack,
      ).toBe(1);
    });

    it("não aplica efeitos com escolhas inválidas ou em outra raça", () => {
      expect(
        getSuraggelHeritageEffects("elf", { heritage: "kundali" }).defenseBonus,
      ).toBe(0);
      expect(
        getSuraggelHeritageEffects("suraggel", { heritage: "deathok" })
          .skillBonuses,
      ).toEqual({});
    });

    it("combina com os demais efeitos de origem", () => {
      const combined = combineOriginEffects(
        getSuraggelHeritageEffects("suraggel", { heritage: "kundali" }),
        getSuraggelHeritageEffects("suraggel", { heritage: "odisseia" }),
      );

      expect(combined.defenseBonus).toBe(2);
      expect(combined.loadCapacityBonus).toBe(2);
    });
  });

  describe(".calculateEquipmentLoad()", () => {
    it("a capacidade de carga aumenta em 2 espaços", () => {
      const load = (extraCapacity) =>
        calculateEquipmentLoad({
          attributes: { strength: 1 },
          extraCapacity,
        }).carryingCapacity;

      expect(load(2) - load(0)).toBe(2);
    });
  });

  describe(".getGrantedSpells()", () => {
    it("a herança substitui a habilidade da linhagem e a magia", () => {
      const names = (selections) =>
        getRaceFeatureDetails("suraggel", selections).map(({ name }) => name);

      expect(names(base).some((name) => name.startsWith("Luz Sagrada"))).toBe(
        true,
      );
      expect(
        names({ ...base, heritage: "pyra" }).some((name) =>
          name.startsWith("Luz Sagrada"),
        ),
      ).toBe(false);
      expect(names({ ...base, heritage: "pyra" })).toContain("Herança de Pyra");

      expect(
        getGrantedSpells({ raceId: "suraggel", raceChoices: base }).map(
          ({ spellId }) => spellId,
        ),
      ).toEqual(["luz"]);
      expect(
        getGrantedSpells({
          raceId: "suraggel",
          raceChoices: { ...base, heritage: "pyra" },
        }),
      ).toEqual([]);
      expect(
        getGrantedSpells({
          raceId: "suraggel",
          raceChoices: {
            ...base,
            heritage: "magika",
            heritageOptions: { spellId: "arma-magica", attribute: "charisma" },
          },
        }).map(({ spellId, attribute }) => [spellId, attribute]),
      ).toEqual([["arma-magica", "charisma"]]);
    });
  });
});
