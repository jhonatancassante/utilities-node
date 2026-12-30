import {
  getClassLevels,
  getSelectedKnownSpellIds,
  getSelectedPowers,
  getStartingGeneralPowers,
  getSpellChoicesForClass,
  trimKnownSpells,
  withCreationFeatureChoices,
} from "@/features/character-sheet/lib/rules/progression-selections.ts";
import type { ProgressionLevel } from "@/features/character-sheet/lib/rules/progression.ts";

describe("features/character-sheet/lib/rules/progression-selections.ts", () => {
  describe(".getClassLevels()", () => {
    test("Conta quantos níveis há em cada classe", () => {
      expect(
        getClassLevels([
          { classId: "arcanist" },
          { classId: "arcanist" },
          { classId: "warrior" },
        ]),
      ).toEqual({ arcanist: 2, warrior: 1 });
    });

    test("Ignora níveis vazios e classes desconhecidas", () => {
      expect(
        getClassLevels([
          { classId: "" },
          { classId: "unknown-class" },
          null,
          { classId: "bard" },
        ]),
      ).toEqual({ bard: 1 });
    });
  });

  describe(".getSelectedPowers()", () => {
    test("Agrupa os poderes escolhidos por tipo", () => {
      expect(
        getSelectedPowers([
          { classId: "arcanist", power: { type: "class", id: "mana-flow" } },
          { classId: "arcanist", power: { type: "general", id: "dodge" } },
          { classId: "arcanist", power: { type: "tormenta", id: "x" } },
          // @ts-expect-error poder ainda não escolhido
          { classId: "arcanist", power: { type: "", id: "" } },
          { classId: "arcanist" },
        ]),
      ).toEqual({
        class: ["mana-flow"],
        general: ["dodge"],
        tormenta: ["x"],
        race: [],
        distinction: [],
        gift: [],
      });
    });

    test("Parte dos poderes gerais recebidos na criação", () => {
      expect(getSelectedPowers([], ["estilo-de-uma-arma"]).general).toEqual([
        "estilo-de-uma-arma",
      ]);
    });
  });

  describe(".getStartingGeneralPowers()", () => {
    test("Reúne os poderes gerais recebidos na criação, sem repetir", () => {
      expect(
        getStartingGeneralPowers({
          originSelections: { combatPower: "estilo-de-uma-arma" },
          raceChoices: { generalPower: "esquiva" },
          startingPowerIds: ["ataque-preciso", "esquiva"],
        }),
      ).toEqual(["estilo-de-uma-arma", "esquiva", "ataque-preciso"]);
    });

    test("Ignora o que não é poder geral", () => {
      expect(
        getStartingGeneralPowers({
          originSelections: { combatPower: "nao-existe" },
          startingPowerIds: ["", null],
        }),
      ).toEqual([]);
    });
  });

  describe(".getSpellChoicesForClass()", () => {
    test("Soma as magias extras dos poderes de classe", () => {
      const levels: ProgressionLevel[] = [
        {
          classId: "arcanist",
          power: { type: "class", id: "magical-knowledge", options: {} },
        },
        { classId: "warrior", power: { type: "general", id: "dodge" } },
      ];

      expect(getSpellChoicesForClass("arcanist", levels)).toEqual({
        additionalKnownSpells: 2,
        fixedSpellIds: [],
        selectedSpellIds: [],
      });
    });

    test("Registra a magia escolhida em poderes que ensinam uma magia", () => {
      const levels: ProgressionLevel[] = [
        {
          classId: "rogue",
          power: {
            type: "class",
            id: "magic-trick",
            options: { spellId: "luz" },
          },
        },
      ];

      expect(getSpellChoicesForClass("rogue", levels)).toEqual({
        additionalKnownSpells: 1,
        fixedSpellIds: [],
        selectedSpellIds: ["luz"],
      });
    });

    test("Usa a magia fixa do poder que ensina uma magia específica", () => {
      const levels: ProgressionLevel[] = [
        { classId: "hunter", power: { type: "class", id: "nature-bond" } },
      ];

      expect(getSpellChoicesForClass("hunter", levels)).toMatchObject({
        additionalKnownSpells: 1,
        fixedSpellIds: ["caminhos-da-natureza"],
      });
    });

    test("Usa a magia do animal totêmico escolhido", () => {
      const levels: ProgressionLevel[] = [
        {
          classId: "barbarian",
          power: {
            type: "class",
            id: "spirit-totem",
            options: { totemId: "owl" },
          },
        },
      ];

      expect(
        getSpellChoicesForClass("barbarian", levels).fixedSpellIds,
      ).toEqual(["orientacao"]);
    });

    test("Conta a magia da linhagem feérica do Feiticeiro", () => {
      const classChoices = {
        arcanist: {
          bloodlineId: "fey",
          bloodlineChoices: { spellId: "enfeiticar" },
        },
      };

      expect(getSpellChoicesForClass("arcanist", [], classChoices)).toEqual({
        additionalKnownSpells: 1,
        fixedSpellIds: ["enfeiticar"],
        selectedSpellIds: [],
      });
    });
  });

  describe(".getSelectedKnownSpellIds()", () => {
    test("Reúne magias conhecidas, fixas e escolhidas de todas as classes", () => {
      const levels: ProgressionLevel[] = [
        {
          classId: "rogue",
          power: {
            type: "class",
            id: "magic-trick",
            options: { spellId: "luz" },
          },
        },
        { classId: "hunter", power: { type: "class", id: "nature-bond" } },
      ];

      expect(
        getSelectedKnownSpellIds({ arcanist: ["alarme"] }, levels),
      ).toEqual(["alarme", "luz", "caminhos-da-natureza"]);
    });
  });

  describe(".trimKnownSpells()", () => {
    const cleric = ["bencao", "luz", "santuario", "comando"];

    test("Com o nível removido, tira só a magia que ele dava", () => {
      expect(trimKnownSpells({ cleric }, {}, [{ classId: "cleric" }])).toEqual({
        cleric: cleric.slice(0, 3),
      });
    });

    test("Com a classe removida, tira todas as magias dela", () => {
      expect(
        trimKnownSpells({ cleric, bard: ["luz"] }, {}, [
          { classId: "cleric" },
          { classId: "cleric" },
        ]),
      ).toEqual({ cleric });
    });

    test("Com poder que ensina magias, conta também as dele", () => {
      const levels: ProgressionLevel[] = [
        { classId: "arcanist" },
        {
          classId: "arcanist",
          power: { type: "class", id: "magical-knowledge" },
        },
      ];
      const known = { arcanist: ["a", "b", "c", "d", "e", "f", "g"] };
      const choices = { arcanist: { magicPath: "witch" } };

      expect(trimKnownSpells(known, {}, levels, choices).arcanist).toHaveLength(
        6,
      );
    });

    test.each([
      ["sem magias a mais", { cleric: cleric.slice(0, 3) }, "cleric"],
      ["sem as escolas escolhidas", { bard: ["a", "b", "c"] }, "bard"],
    ])("Com ficha %s, devolve o mesmo objeto", (_, known, classId) => {
      expect(trimKnownSpells(known, {}, [{ classId }])).toBe(known);
    });
  });

  describe(".withCreationFeatureChoices()", () => {
    const levels: ProgressionLevel[] = [
      { classId: "trainer", featureChoices: { companion: { type: "beast" } } },
      { classId: "warrior" },
    ];

    test("Com escolhas da criação, atualiza só o 1º nível", () => {
      const companion = { type: "spirit" };

      expect(
        withCreationFeatureChoices(levels, "trainer", { companion }),
      ).toEqual([
        { classId: "trainer", featureChoices: { companion } },
        levels[1],
      ]);
    });

    test("Sem escolhas ou com outra classe, mantém o que estava salvo", () => {
      expect(withCreationFeatureChoices(levels, "trainer", {})).toEqual(levels);
      expect(
        withCreationFeatureChoices(levels, "warrior", { companion: {} }),
      ).toBe(levels);
    });
  });
});
