import { deities } from "@/features/character-sheet/lib/rules/data/deities.js";
import { grantedPowers } from "@/features/character-sheet/lib/rules/data/granted-powers.js";
import { races } from "@/features/character-sheet/lib/rules/data/races.js";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";
import { weapons } from "@/features/character-sheet/lib/rules/data/weapons.js";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.js";
import {
  SOURCE_MINOR_GODS,
  filterBySource,
} from "@/features/character-sheet/lib/rules/data/sources.js";
import { canChooseDeity } from "@/features/character-sheet/lib/rules/choices.js";
import {
  getMinorDeityMana,
  getRequiredGrantedPowerCount,
} from "@/features/character-sheet/lib/rules/devotion.js";

// Tabela "Resumo dos deuses menores de Arton" (apêndice, pp. 52–54):
// [id, nome, energia, natureza, status divino, página].

const minorGods = Object.values(deities).filter(
  ({ source }) => source === SOURCE_MINOR_GODS,
);

describe("features/character-sheet/lib/rules/devotion.js", () => {
  describe(".getRequiredGrantedPowerCount()", () => {
    test("cada deus tem um único poder concedido do próprio livro", () => {
      const powerIds = new Set();

      for (const deity of minorGods) {
        expect(deity.grantedPowers).toHaveLength(1);

        const power = grantedPowers[deity.grantedPowers[0]];

        expect(power.minorDeity).toBe(true);
        expect(power.source).toBe(SOURCE_MINOR_GODS);
        expect(power.sourcePage).toBe(deity.sourcePage);
        expect(power.requirements).toEqual({ any: [{ deity: deity.id }] });
        expect(power.description.length).toBeGreaterThan(40);
        expect(
          getRequiredGrantedPowerCount({ deity, hasTwoPowers: true }),
        ).toBe(1);
        powerIds.add(power.id);
      }
      expect(powerIds.size).toBe(59);
    });
  });

  describe("grantedPowers", () => {
    test("armas, raças, classes e magias concedidas existem no catálogo", () => {
      const weaponIds = new Set(weapons.map(({ id }) => id));
      const spellIds = new Set(spells.map(({ id }) => id));
      const missing = [];

      for (const deity of minorGods) {
        const power = grantedPowers[deity.grantedPowers[0]];

        if (deity.favoredWeapon && !weaponIds.has(deity.favoredWeapon)) {
          missing.push(`${deity.id}: arma ${deity.favoredWeapon}`);
        }
        for (const raceId of [].concat(deity.allowedRaces)) {
          // `naidora` ainda não existe em nenhum livro do catálogo.
          if (raceId !== "any" && raceId !== "naidora" && !races[raceId]) {
            missing.push(`${deity.id}: raça ${raceId}`);
          }
        }
        for (const classId of [].concat(deity.allowedClasses)) {
          if (classId !== "any" && !classes[classId]) {
            missing.push(`${deity.id}: classe ${classId}`);
          }
        }
        for (const spellId of power.grantedSpells || []) {
          if (!spellIds.has(spellId)) {
            missing.push(`${deity.id}: magia ${spellId}`);
          }
        }
      }
      expect(missing).toEqual([]);
    });

    test("poderes que ensinam magias as concedem", () => {
      const spellsByPower = {
        "mascara-mistica": ["disfarce-ilusorio", "protecao-divina"],
        "pureza-corporal": ["purificacao"],
        "cancao-divina": ["despedacar"],
        "fisgar-coracoes": ["enfeiticar"],
        "toque-pestilento": ["infligir-ferimentos"],
        "mar-aberto": ["caminhos-da-natureza"],
        "alimento-da-alma": ["abencoar-alimentos"],
      };

      for (const [powerId, spellIds] of Object.entries(spellsByPower)) {
        expect(grantedPowers[powerId].grantedSpells).toEqual(spellIds);
      }
      expect(grantedPowers["fisgar-coracoes"].spellAttribute).toBe("charisma");
    });
  });

  describe(".getMinorDeityMana()", () => {
    test("o PM no lugar do segundo poder usa o status do deus", () => {
      expect(getMinorDeityMana(deities.sckhar, 20, true)).toBe(6);
      expect(getMinorDeityMana(deities.sckhar, 3, true)).toBe(3);
      expect(getMinorDeityMana(deities.betsumial, 10, true)).toBe(2);
      expect(getMinorDeityMana(deities.betsumial, 10, false)).toBe(0);
    });
  });

  describe("deities", () => {
    test("armas preferidas e proibições de Arma Espiritual", () => {
      expect(deities.goharom.favoredWeapon).toBe("dwarven-axe");
      expect(deities.nerelim.favoredWeapon).toBe("harpoon");
      expect(deities.granto.favoredWeapon).toBe("light-hammer");
      expect(deities["deus-do-medo"].favoredWeapon).toBe("spiked-chain");
      expect(deities.anilatir.favoredWeapon).toBeNull();
      expect(deities.ayllana.cannotCastSpiritualWeapon).toBe(true);
      expect(deities.gratissa.cannotCastSpiritualWeapon).toBe(true);
      expect(deities.akok.cannotCastSpiritualWeapon).toBeUndefined();
    });
  });

  describe(".canChooseDeity()", () => {
    const can = (deityId, raceId, classIds, lineage) =>
      canChooseDeity({
        deityId,
        raceId,
        classIds,
        lineage,
        gender: "male",
      }).eligible;

    test("devoto por raça ou por classe listada no livro", () => {
      expect(can("goharom", "dwarf", ["rogue"])).toBe(true);
      expect(can("goharom", "elf", ["warrior"])).toBe(true);
      expect(can("goharom", "elf", ["rogue"])).toBe(false);
    });

    test("clérigos, frades e humanos são aceitos por qualquer deus menor", () => {
      expect(can("goharom", "elf", ["cleric"])).toBe(true);
      expect(can("sckhar", "goblin", ["friar"])).toBe(true);
      expect(can("lamashtu", "human", ["rogue"])).toBe(true);
    });

    test("druida e paladino só entram onde o livro os lista", () => {
      expect(can("zakharov", "dwarf", ["paladin"])).toBe(true);
      expect(can("goharom", "dwarf", ["paladin"])).toBe(false);
      expect(can("goharom", "dwarf", ["druid"])).toBe(false);
      expect(can("anilatir", "human", ["paladin"])).toBe(false);
      expect(can("anilatir", "human", ["druid"])).toBe(false);
      expect(can("drumak", "human", ["paladin"])).toBe(false);
    });

    test("Anilatir e Drumak aceitam qualquer raça e classe comum", () => {
      expect(can("anilatir", "minotaur", ["rogue"])).toBe(true);
      expect(can("drumak", "kobold", ["rogue"])).toBe(true);
    });

    test("linhagens do suraggel respeitam aggelus e sulfure", () => {
      expect(can("klangor", "suraggel", ["rogue"], "aggelus")).toBe(true);
      expect(can("klangor", "suraggel", ["rogue"], "sulfure")).toBe(false);
      expect(can("jandra", "suraggel", ["rogue"], "aggelus")).toBe(true);
      expect(can("jandra", "suraggel", ["rogue"], "sulfure")).toBe(false);
    });
  });

  describe(".filterBySource()", () => {
    test("o filtro de livros esconde os deuses menores quando desligado", () => {
      const list = Object.values(deities);

      expect(
        filterBySource(list, ["livro-base"]).some(
          ({ source }) => source === SOURCE_MINOR_GODS,
        ),
      ).toBe(false);
      expect(
        filterBySource(list, ["livro-base", SOURCE_MINOR_GODS]).filter(
          ({ source }) => source === SOURCE_MINOR_GODS,
        ),
      ).toHaveLength(59);
    });
  });
});
