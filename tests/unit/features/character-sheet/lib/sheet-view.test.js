import { buildPartnerGroups } from "@/features/character-sheet/lib/sheet-view.js";
import { validateImageUrl } from "@/features/character-sheet/lib/rules/character-image.js";
import {
  buildDefenseBreakdown,
  buildEquipmentList,
  buildKnownSpells,
  buildMovementRows,
  buildPowerGroups,
  getCharacterMoney,
  getLevelExperience,
  getPowerDescription,
  metersToSquares,
  needsInitialMoneyRoll,
} from "@/features/character-sheet/lib/sheet-view.js";

describe("features/character-sheet/lib/sheet-view.js", () => {
  describe(".metersToSquares()", () => {
    test("converte metros em quadrados de 1,5 m", () => {
      expect(metersToSquares(9)).toBe(6);
      expect(metersToSquares(4.5)).toBe(3);
    });

    test("monta as linhas de deslocamento", () => {
      expect(
        buildMovementRows({
          land: 9,
          climbing: 9,
          swimming: 6,
          flight: { movement: 12 },
        }).map(({ label, meters }) => [label, meters]),
      ).toEqual([
        ["Terrestre", 9],
        ["Escalada", 9],
        ["Natação", 6],
        ["Voo", 12],
      ]);
      expect(buildMovementRows(null)).toEqual([]);
    });

    test("a soma da Defesa fecha com o total", () => {
      const result = buildDefenseBreakdown({
        defense: 16,
        equipmentLoad: { armorDefense: 5, shieldDefense: 1, armorPenalty: 2 },
      });

      expect(result.base + result.armor + result.shield + result.other).toBe(
        16,
      );
      expect(result.other).toBe(0);
      expect(result.armorPenalty).toBe(2);
      expect(buildDefenseBreakdown({ defense: null })).toBeNull();
    });

    test("lista armadura, escudo e itens", () => {
      const list = buildEquipmentList(
        {
          armorId: "leather-armor",
          shieldId: "light-shield",
          items: [{ type: "custom", name: "Corda", quantity: 2 }],
        },
        { carriedSpaces: 4, carryingCapacity: 10, overloaded: false },
      );

      expect(list.armorName).toBe("Armadura de couro");
      expect(list.shieldName).toBeTruthy();
      expect(list.items).toEqual([{ name: "Corda", quantity: 2 }]);
      expect(list.carryingCapacity).toBe(10);
    });

    test("agrupa o equipamento por tipo com detalhes", () => {
      const list = buildEquipmentList(
        {
          armorId: "leather-armor",
          items: [
            { type: "weapon", id: "dagger", quantity: 1 },
            { type: "custom", name: "Corda", quantity: 2 },
          ],
        },
        {},
      );
      const byId = Object.fromEntries(list.groups.map((g) => [g.id, g]));

      expect(list.groups.map(({ label }) => label)).toEqual([
        "Armas",
        "Armaduras e escudos",
        "Outros itens",
      ]);
      expect(byId.weapon.entries[0].details).toEqual(
        expect.arrayContaining(["Dano 1d4", "Crítico 19"]),
      );
      expect(byId.armor.entries[0]).toMatchObject({ worn: true });
      expect(byId.custom.entries[0]).toMatchObject({
        name: "Corda",
        quantity: 2,
      });
    });

    test("agrupa poderes em racial, classe e poderes e benefícios", () => {
      const groups = buildPowerGroups({
        raceId: "human",
        raceSelections: {},
        classId: "fighter",
        classFeaturesByLevel: [
          { classId: "fighter", features: ["fighter-attack"] },
        ],
        selectedPowerIds: ["acuidade-com-arma", "acuidade-com-arma"],
        powerChoices: [],
      });

      expect(groups.racial.length).toBeGreaterThan(0);
      expect(groups.racial[0].description).toBeTruthy();
      expect(groups.powers[0].name).toMatch(/\(2x\)$/);
      expect(groups.powers[0].description).toBe(
        getPowerDescription("acuidade-com-arma"),
      );
    });

    test("ignora ids de magia desconhecidos", () => {
      expect(buildKnownSpells({ arcanist: ["nao-existe"] })).toEqual([]);
    });
  });

  describe(".getLevelExperience()", () => {
    test.each([
      [1, 0],
      [2, 1000],
      [3, 3000],
      [10, 45000],
      [20, 190000],
    ])("o nível %i exige %i de experiência", (level, experience) => {
      expect(getLevelExperience(level)).toBe(experience);
    });

    test("nível fora da tabela devolve undefined", () => {
      expect(getLevelExperience(21)).toBeUndefined();
      expect(getLevelExperience(undefined)).toBeUndefined();
    });
  });

  describe(".getCharacterMoney()", () => {
    test("sem dinheiro definido devolve null", () => {
      expect(
        getCharacterMoney({ initialMoney: null, originMoneyBonus: 0 }),
      ).toBe(null);
      expect(getCharacterMoney()).toBe(null);
    });

    test("soma o saldo inicial e o bônus da origem", () => {
      expect(
        getCharacterMoney({ initialMoney: 80, originMoneyBonus: 15 }),
      ).toBe(95);
      expect(getCharacterMoney({ initialMoney: 0, originMoneyBonus: 0 })).toBe(
        0,
      );
    });

    test("só o bônus da origem já conta como dinheiro", () => {
      expect(
        getCharacterMoney({ initialMoney: null, originMoneyBonus: 12 }),
      ).toBe(12);
    });
  });

  describe(".needsInitialMoneyRoll()", () => {
    test("No 1º nível sem saldo rolado pede a rolagem", () => {
      expect(
        needsInitialMoneyRoll({
          progressionSummary: { characterLevel: 1 },
          initialMoneyState: null,
        }),
      ).toBe(true);
    });

    test("No 1º nível com saldo rolado não pede", () => {
      expect(
        needsInitialMoneyRoll({
          progressionSummary: { characterLevel: 1 },
          initialMoneyState: { level: 1, value: 12 },
        }),
      ).toBe(false);
    });

    test("Acima do 1º nível não pede (vale a Tabela 3-1)", () => {
      expect(
        needsInitialMoneyRoll({
          progressionSummary: { characterLevel: 3 },
          initialMoneyState: { level: 3, value: 600 },
        }),
      ).toBe(false);
    });
  });

  describe(".validateImageUrl()", () => {
    test("campo vazio é válido", () => {
      expect(validateImageUrl("")).toMatchObject({ valid: true, url: "" });
    });

    test.each([
      "https://exemplo.com/a.png",
      "http://exemplo.com/a.JPG?x=1",
      "https://exemplo.com/img/a.webp",
    ])("aceita %s", (url) => {
      expect(validateImageUrl(url).valid).toBe(true);
    });

    test.each([
      "javascript:alert(1)",
      "data:image/png;base64,AAAA",
      "ftp://exemplo.com/a.png",
      "https://exemplo.com/a.gif",
      "https://exemplo.com/pagina",
      "isso não é url",
    ])("recusa %s", (url) => {
      expect(validateImageUrl(url).valid).toBe(false);
    });
  });

  describe(".buildPartnerGroups()", () => {
    test("separa parceiros de montarias e resume os níveis alcançados", () => {
      const groups = buildPartnerGroups([
        { id: "adepto", level: "veteran", skills: [] },
        { id: "cavalo", level: "beginner", mounted: false },
        { id: "inexistente", level: "beginner" },
        { id: "adepto", level: "mestre-invalido" },
      ]);

      expect(groups.partners).toHaveLength(1);
      expect(groups.mounts).toHaveLength(1);
      expect(groups.partners[0].badge).toBe("Veterano");
      expect(groups.partners[0].description).toMatch(/Veterano:/);
      expect(groups.partners[0].description).not.toMatch(/Mestre:/);
      expect(groups.mounts[0].details.join(" ")).toMatch(/Desmontado/);
      expect(buildPartnerGroups(undefined)).toEqual({
        partners: [],
        mounts: [],
      });
    });
  });
});
