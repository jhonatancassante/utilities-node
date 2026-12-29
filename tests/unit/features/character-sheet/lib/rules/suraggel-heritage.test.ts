import {
  getSuraggelHeritage,
  getSuraggelHeritageEffects,
  validateSuraggelHeritage,
} from "@/features/character-sheet/lib/rules/suraggel-heritage.ts";
import type { HeritageOptions } from "@/features/character-sheet/lib/rules/data/races.ts";

describe("features/character-sheet/lib/rules/suraggel-heritage.ts", () => {
  describe(".getSuraggelHeritage()", () => {
    test("Só vale para o suraggel com herança escolhida", () => {
      expect(getSuraggelHeritage("suraggel", { heritage: "pyra" })!.id).toBe(
        "pyra",
      );
      expect(getSuraggelHeritage("elf", { heritage: "pyra" })).toBeNull();
      expect(getSuraggelHeritage("suraggel", {})).toBeNull();
    });
  });

  describe(".validateSuraggelHeritage()", () => {
    test("Sem herança e com herança inexistente", () => {
      expect(validateSuraggelHeritage({})).toEqual([]);
      expect(validateSuraggelHeritage({ heritage: "inexistente" })).toEqual([
        "Escolha uma herança planar válida para o suraggel.",
      ]);
    });

    test.each([
      ["atributo", "al-gazara", { attribute: "wisdom" }, { attribute: "luck" }],
      [
        "forma da própria herança",
        "chacina",
        { form: "ferocious" },
        { form: "agile" },
      ],
      [
        "perícias da lista",
        "ramknal",
        { skills: ["gambling", "stealth"] },
        { skills: ["fight", "stealth"] },
      ],
      [
        "perícias diferentes",
        "pelagia",
        { skills: ["will", "aim", "fight"] },
        { skills: ["will", "will", "fight"] },
      ],
      [
        "atributo-chave da magia",
        "magika",
        { spellId: "luz", attribute: "charisma" },
        { spellId: "luz", attribute: "wisdom" },
      ],
      [
        "magia de 1º círculo",
        "magika",
        { spellId: "luz", attribute: "charisma" },
        { spellId: "desejo", attribute: "charisma" },
      ],
      [
        "habilidade élfica",
        "nivenciuen",
        { ability: "magical-blood" },
        { ability: "inexistente" },
      ],
      [
        "armas exóticas do catálogo",
        "werra",
        { mode: "exotic", weaponIds: ["katana", "spiked-chain"] },
        { mode: "exotic", weaponIds: ["katana", "longsword"] },
      ],
      [
        "armas marciais ou exóticas",
        "werra",
        { mode: "martial" },
        { mode: "exotic", weaponIds: ["katana"] },
      ],
    ])("Com escolha de %s válida e inválida", (_name, heritage, ok, bad) => {
      expect(
        validateSuraggelHeritage({ heritage, heritageOptions: ok }),
      ).toEqual([]);
      expect(
        validateSuraggelHeritage({ heritage, heritageOptions: bad }),
      ).toHaveLength(1);
    });
  });

  describe(".getSuraggelHeritageEffects()", () => {
    const effects = (
      heritage: string,
      heritageOptions: HeritageOptions = {},
      level = 1,
    ) =>
      getSuraggelHeritageEffects(
        "suraggel",
        { lineage: "aggelus", heritage, heritageOptions },
        { level },
      );

    test("Com bônus fixos de Defesa, perícia, carga, PM e redução", () => {
      expect(effects("kundali").defenseBonus).toBe(2);
      expect(effects("odisseia")).toMatchObject({
        skillBonuses: { initiative: 2, perception: 2 },
        loadCapacityBonus: 2,
      });

      const drashantyr = effects("drashantyr");

      expect(drashantyr.additionalMana).toBe(1);
      expect(drashantyr.damageReductionByType).toMatchObject({
        acid: 5,
        darkness: 5,
      });
    });

    test("Com perícias escolhidas", () => {
      expect(
        effects("deathok", { skills: ["acrobatics", "will"] }).skillBonuses,
      ).toEqual({ acrobatics: 2, will: 2 });
    });

    test("Com PV por patamar", () => {
      expect(
        [1, 4, 5, 17].map((level) => effects("vitalia", {}, level).hitPoints),
      ).toEqual([5, 5, 10, 20]);
    });

    test("Com habilidade élfica de deslocamento ou de PM por nível", () => {
      expect(
        effects("nivenciuen", { ability: "grace-of-glorienn" }, 4),
      ).toMatchObject({ movement: 3, additionalMana: 0 });
      expect(
        effects("nivenciuen", { ability: "magical-blood" }, 4),
      ).toMatchObject({ movement: 0, additionalMana: 4 });
    });

    test("Com armas marciais ou exóticas", () => {
      const martial = effects("werra", { mode: "martial" });
      const exotic = effects("werra", {
        mode: "exotic",
        weaponIds: ["katana", "spiked-chain"],
      });

      expect(martial.proficiencies).toEqual(["martial-weapons"]);
      expect(martial.weaponAttackBonuses[0]!.attack).toBe(1);
      expect(exotic.proficiencies).toEqual([]);
      expect(exotic.weaponProficiencies).toEqual(["katana", "spiked-chain"]);
    });

    test("Com escolha inválida ou em outra raça, não aplica efeitos", () => {
      expect(
        getSuraggelHeritageEffects("elf", { heritage: "kundali" }),
      ).toMatchObject({ defenseBonus: 0, loadCapacityBonus: 0 });
      expect(effects("deathok").skillBonuses).toEqual({});
    });
  });
});
