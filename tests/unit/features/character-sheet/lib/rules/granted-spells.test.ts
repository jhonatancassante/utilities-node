import { specialOrigins } from "@/features/character-sheet/lib/rules/data/special-origins.ts";
import {
  getGrantedSpellDifficulty,
  getGrantedSpells,
} from "@/features/character-sheet/lib/rules/granted-spells.ts";
import type { RaceSelections } from "@/features/character-sheet/lib/rules/data/races.ts";

describe("features/character-sheet/lib/rules/granted-spells.ts", () => {
  describe(".getGrantedSpells()", () => {
    test("Com magias fixas de cada origem", () => {
      for (const origin of specialOrigins.filter((o) => o.grantedSpells)) {
        const granted = getGrantedSpells({ originId: origin.id });

        expect(granted.map(({ spellId }) => spellId)).toEqual(
          origin.grantedSpells,
        );
      }
    });

    test("Com magia escolhida na origem", () => {
      expect(
        getGrantedSpells({
          originId: "estudante-da-academia",
          originSelections: { spellId: "alarme" },
        })[0],
      ).toMatchObject({ spellId: "alarme", attribute: "intelligence" });
      expect(
        getGrantedSpells({
          originId: "de-outro-mundo",
          originSelections: {
            spellId: "escudo-da-fe",
            attribute: "charisma",
            mode: "technology",
            nature: "mundane",
          },
        })[0],
      ).toMatchObject({ attribute: "charisma", source: "origin" });
      expect(
        getGrantedSpells({
          originId: "tamalu",
          originSelections: { tattoo: "spell", spellId: "escudo-da-fe" },
        })[0]!.attribute,
      ).toBe("wisdom");
      expect(
        getGrantedSpells({
          originId: "tamalu",
          originSelections: { tattoo: "defense" },
        }),
      ).toEqual([]);
    });

    test("Com habilidade Magias copiada pelo Duplo Feérico", () => {
      const copy = (featureClassId: string, featureId: string) =>
        getGrantedSpells({
          originId: "duplo-faerico",
          originSelections: { featureClassId, featureId, spellId: "alarme" },
        });
      expect(copy("bard", "spellcasting")).toEqual([
        expect.objectContaining({ spellId: "alarme", attribute: null }),
      ]);
      expect(copy("rogue", "expertise")).toEqual([]);
    });

    test("Com magia concedida pela raça", () => {
      expect(getGrantedSpells({ raceId: "dahllan" })[0]).toMatchObject({
        spellId: "controlar-plantas",
        attribute: "wisdom",
        source: "race",
      });
    });

    test("Com nível mínimo na classe variante", () => {
      const ids = (athlete: number) =>
        getGrantedSpells({ classLevels: { athlete } }).map(
          ({ spellId }) => spellId,
        );
      expect(ids(1)).not.toContain("primor-atletico");
      expect(ids(2)).toContain("primor-atletico");
    });

    test("Com poderes concedidos, traz a magia e o atributo-chave", () => {
      const granted = getGrantedSpells({
        deityPowerIds: [
          "manto-ardiloso",
          "palavra-de-poder",
          "dom-da-verdade",
          "transmissao-da-loucura",
          "dedo-verde",
          "fisgar-coracoes",
        ],
      });

      expect(
        granted.map(({ spellId, attribute, source }) => [
          spellId,
          attribute,
          source,
        ]),
      ).toEqual([
        ["disfarce-ilusorio", "charisma", "power"],
        ["comando", "wisdom", "power"],
        ["sussurros-insanos", "charisma", "power"],
        ["controlar-plantas", "wisdom", "power"],
        ["enfeiticar", "charisma", "power"],
      ]);
    });

    test("Com poder de distinção que concede magia", () => {
      expect(
        getGrantedSpells({
          distinctionPowerIds: ["infiltrador-criar-armadilha-magica"],
        }).map(({ spellId }) => spellId),
      ).toEqual(["conjurar-armadilha"]);
      expect(getGrantedSpells({ distinctionPowerIds: [] })).toEqual([]);
    });

    test("Com presentes do duende da criação e dos níveis", () => {
      expect(
        getGrantedSpells({
          raceId: "duende",
          raceChoices: {
            fairyGifts: ["enchant", "invisibility", "nature-tongue"],
          },
          racePowerChoices: [
            { id: "elemental-affinity", options: { element: "water" } },
            { id: "enchant" },
          ],
        })
          .map(({ spellId }) => spellId)
          .sort(),
      ).toEqual(["criar-elementos", "enfeiticar", "nevoa"]);
    });

    test("Suraggel troca a magia da linhagem pela da herança planar", () => {
      const granted = (raceChoices: RaceSelections) =>
        getGrantedSpells({
          raceId: "suraggel",
          raceChoices: { lineage: "aggelus", ...raceChoices },
        }).map(({ spellId, attribute }) => [spellId, attribute]);

      expect(granted({}).map(([spellId]) => spellId)).toEqual(["luz"]);
      expect(granted({ heritage: "pyra" })).toEqual([]);
      expect(
        granted({
          heritage: "magika",
          heritageOptions: { spellId: "arma-magica", attribute: "charisma" },
        }),
      ).toEqual([["arma-magica", "charisma"]]);
    });

    test("Com magia inexistente ou sem fonte", () => {
      expect(getGrantedSpells()).toEqual([]);
      expect(
        getGrantedSpells({
          originId: "estudante-da-academia",
          originSelections: { spellId: "nada" },
        }),
      ).toEqual([]);
    });
  });

  describe(".getGrantedSpellDifficulty()", () => {
    test("Com e sem atributo-chave", () => {
      expect(getGrantedSpellDifficulty("wisdom", { wisdom: 3 }, 5)).toBe(15);
      expect(getGrantedSpellDifficulty(null, { wisdom: 3 }, 5)).toBeNull();
    });
  });
});
