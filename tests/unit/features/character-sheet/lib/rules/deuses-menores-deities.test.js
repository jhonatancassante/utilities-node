import { deities } from "@/features/character-sheet/lib/rules/data/deities.js";
import { grantedPowers } from "@/features/character-sheet/lib/rules/data/granted-powers.js";
import { races } from "@/features/character-sheet/lib/rules/data/races.js";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";
import { weapons } from "@/features/character-sheet/lib/rules/data/weapons.js";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.js";
import { DIVINE_NATURES } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/minor-deities.js";
import { npcOnlyMinorGods } from "@/features/character-sheet/lib/rules/data/books/deuses-menores/minor-deities.js";
import {
  SOURCE_MINOR_GODS,
  bookSources,
  filterBySource,
  getSourceName,
} from "@/features/character-sheet/lib/rules/data/sources.js";
import { canChooseDeity } from "@/features/character-sheet/lib/rules/choices.js";
import {
  getMinorDeityMana,
  getRequiredGrantedPowerCount,
} from "@/features/character-sheet/lib/rules/devotion.js";

// Tabela "Resumo dos deuses menores de Arton" (apêndice, pp. 52–54):
// [id, nome, energia, natureza, status divino, página].
const SUMMARY_TABLE = [
  ["espada-deus", "A Espada-Deus", "any", "awakened-object", 1, 5],
  ["akok", "Akok", "positive", "ascended-mortal", 3, 5],
  ["altair", "Altair", "any", "ascended-mortal", 2, 6],
  ["anilatir", "Anilatir", "any", "ascended-mortal", 3, 7],
  ["apis", "Apis", "any", "ascended-mortal", 3, 8],
  ["artaphan", "Artaphan", "positive", "living-concept", 2, 8],
  ["ayllana", "Ayllana", "positive", "ascended-mortal", 3, 9],
  ["beluhga", "Beluhga", "positive", "dragon-king", 4, 10],
  ["benthos", "Benthos", "any", "dragon-king", 4, 11],
  ["betsumial", "Betsumial", "any", "ascended-mortal", 1, 11],
  ["blinar", "Blinar", "any", "ascended-mortal", 2, 12],
  ["caerdellach", "Caerdellach", "positive", "ascended-mortal", 3, 13],
  ["canastra", "Canastra", "any", "ascended-mortal", 2, 13],
  ["canora", "Canora", "any", "ascended-mortal", 2, 14],
  ["cette", "Cette", "any", "ascended-mortal", 3, 14],
  ["champarr", "Champarr", "any", "ascended-mortal", 3, 15],
  ["dahriol", "Dahriol", "any", "ascended-mortal", 1, 16],
  ["drumak", "Drumak", "any", "living-concept", 1, 16],
  ["dunsark", "Dunsark", "any", "ascended-mortal", 2, 17],
  ["elrophin", "Elrophin", "any", "ascended-mortal", 3, 18],
  ["escamandra", "Escamandra", "any", "ascended-mortal", 1, 19],
  ["esmeralda", "Esmeralda", "any", "ascended-mortal", 2, 19],
  ["garanaam", "Garanaam", "any", "ascended-mortal", 2, 20],
  ["garth", "Garth", "negative", "ascended-mortal", 2, 20],
  ["goharom", "Goharom", "any", "ascended-mortal", 4, 21],
  ["granto", "Granto", "any", "ascended-mortal", 4, 22],
  ["gratissa", "Gratissa", "positive", "ascended-mortal", 2, 23],
  ["hippion", "Hippion", "positive", "ascended-mortal", 4, 24],
  ["hurlaagh", "Hurlaagh", "negative", "primordial-entity", 3, 25],
  ["hydora", "Hydora", "any", "dragon-king", 4, 26],
  ["inghlblhpholstgt", "Inghlblhpholstgt", "any", "primordial-entity", 3, 27],
  ["irione", "Irione", "any", "ascended-mortal", 3, 28],
  ["jandra", "Jandra", "any", "ascended-mortal", 2, 29],
  ["klangor", "Klangor", "positive", "ascended-mortal", 4, 29],
  ["kurur-lianth", "Kurur Lianth", "negative", "awakened-object", 1, 30],
  ["laan", "Laan", "positive", "primordial-entity", 3, 31],
  ["lamashtu", "Lamashtu", "negative", "primordial-entity", 4, 32],
  ["lupan", "Lupan", "positive", "ascended-mortal", 2, 33],
  ["luvithy", "Luvithy", "negative", "ascended-mortal", 2, 33],
  ["marina", "Marina", "any", "ascended-mortal", 3, 34],
  ["mzzileyn", "Mzzileyn", "negative", "dragon-king", 3, 34],
  ["nerelim", "Nerelim", "any", "ascended-mortal", 2, 35],
  ["neruite", "Neruíte", "any", "ascended-mortal", 2, 36],
  [
    "deus-cristal-de-urielka",
    "O Deus Cristal de Urielka",
    "positive",
    "awakened-object",
    1,
    37,
  ],
  ["deus-das-cidades", "O Deus das Cidades", "any", "living-concept", 4, 37],
  ["deus-do-medo", "O Deus do Medo", "negative", "living-concept", 4, 38],
  ["piscigeros", "Piscigeros", "negative", "living-concept", 1, 39],
  ["rhond", "Rhond", "any", "ascended-mortal", 3, 39],
  ["sartan", "Sartan", "negative", "primordial-entity", 4, 41],
  ["sckhar", "Sckhar", "negative", "dragon-king", 5, 42],
  ["sunnary", "Sunnary", "positive", "ascended-mortal", 2, 43],
  ["tamagrah", "Tamagrah", "any", "primordial-entity", 3, 44],
  ["teldiskan", "Teldiskan", "any", "primordial-entity", 1, 44],
  ["tessalus", "Tessalus", "any", "ascended-mortal", 3, 46],
  ["toris", "Toris", "any", "primordial-entity", 1, 46],
  ["tukala", "Tukala", "any", "ascended-mortal", 1, 47],
  ["ur", "Ur", "positive", "primordial-entity", 3, 48],
  ["yasshara", "Yasshara", "negative", "ascended-mortal", 3, 49],
  ["zadbblein", "Zadbblein", "negative", "dragon-king", 4, 50],
  ["zakharov", "Zakharov", "any", "ascended-mortal", 4, 51],
];

const minorGods = Object.values(deities).filter(
  ({ source }) => source === SOURCE_MINOR_GODS,
);
const playable = SUMMARY_TABLE.filter(([id]) => id !== "sartan");

describe("features/character-sheet/lib/rules (Deuses Menores)", () => {
  test("registra o livro como fonte", () => {
    expect(SOURCE_MINOR_GODS).toBe("deuses-menores");
    expect(getSourceName(SOURCE_MINOR_GODS)).toBe("Deuses Menores");
    expect(bookSources[SOURCE_MINOR_GODS].id).toBe(SOURCE_MINOR_GODS);
  });

  test("traz os 59 deuses jogáveis e deixa Sartan só para o mestre", () => {
    expect(SUMMARY_TABLE).toHaveLength(60);
    expect(minorGods.map(({ id }) => id).sort()).toEqual(
      playable.map(([id]) => id).sort(),
    );
    expect(deities.sartan).toBeUndefined();
    expect(npcOnlyMinorGods.map(({ id }) => id)).toEqual(["sartan"]);
    expect(npcOnlyMinorGods[0].divineStatus).toBe(4);
  });

  test.each(playable)(
    "%s (%s): energia, natureza, status e página batem com o apêndice",
    (id, name, energy, nature, status, page) => {
      const deity = deities[id];

      expect(deity.minor).toBe(true);
      expect(deity.energy).toBe(energy);
      expect(deity.nature).toBe(nature);
      expect(deity.divineStatus).toBe(status);
      expect(deity.sourcePage).toBe(page);
      expect(DIVINE_NATURES[deity.nature]).toBeTruthy();
      expect(deity.name.replace(/^O /, "")).toBe(name.replace(/^O /, ""));
    },
  );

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
      expect(getRequiredGrantedPowerCount({ deity, hasTwoPowers: true })).toBe(
        1,
      );
      powerIds.add(power.id);
    }
    expect(powerIds.size).toBe(59);
  });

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

  test("o PM no lugar do segundo poder usa o status do deus", () => {
    expect(getMinorDeityMana(deities.sckhar, 20, true)).toBe(6);
    expect(getMinorDeityMana(deities.sckhar, 3, true)).toBe(3);
    expect(getMinorDeityMana(deities.betsumial, 10, true)).toBe(2);
    expect(getMinorDeityMana(deities.betsumial, 10, false)).toBe(0);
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

  describe("devoção", () => {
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
