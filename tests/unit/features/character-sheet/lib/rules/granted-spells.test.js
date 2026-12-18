import {
  getGrantedSpells,
  getGrantedSpellDifficulty,
} from "@/features/character-sheet/lib/rules/granted-spells.js";
import { getOriginEffects } from "@/features/character-sheet/lib/rules/origin-effects.js";
import { buildKnownSpells } from "@/features/character-sheet/lib/sheet-view.js";
import { atlasOrigins } from "@/features/character-sheet/lib/rules/data/books/atlas-de-arton/origins.js";

describe("features/character-sheet/lib/rules/granted-spells.js", () => {
  describe(".getGrantedSpells()", () => {
    test("Toda magia fixa das origens existe no catálogo", () => {
      for (const origin of atlasOrigins.filter((o) => o.grantedSpells)) {
        const granted = getGrantedSpells({ originId: origin.id });

        expect(granted.map(({ spellId }) => spellId)).toEqual(
          origin.grantedSpells,
        );
      }
    });

    test("Descendente Colleniano e Sábio Matemático listam as magias do livro", () => {
      expect(
        getGrantedSpells({ originId: "descendente-colleniano" })[0],
      ).toMatchObject({ spellId: "visao-mistica", attribute: null });
      expect(
        getGrantedSpells({ originId: "sabio-matematico" }).map(
          (s) => s.spellId,
        ),
      ).toEqual(["concentracao-de-combate", "orientacao"]);
    });

    test("Magias escolhidas: Estudante (Inteligência), De Outro Mundo e Tamalu (Sabedoria)", () => {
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
        })[0].attribute,
      ).toBe("wisdom");
      expect(
        getGrantedSpells({
          originId: "tamalu",
          originSelections: { tattoo: "defense" },
        }),
      ).toEqual([]);
    });

    test("Duplo Feérico copiando Magias aprende uma magia e recebe +1 PM", () => {
      const selections = {
        featureClassId: "bard",
        featureId: "spellcasting",
        spellId: "alarme",
      };

      expect(
        getGrantedSpells({
          originId: "duplo-faerico",
          originSelections: selections,
        }),
      ).toHaveLength(1);
      expect(getOriginEffects("duplo-faerico", selections).additionalMana).toBe(
        1,
      );
      expect(
        getOriginEffects("duplo-faerico", {
          featureClassId: "rogue",
          featureId: "expertise",
        }).additionalMana,
      ).toBe(0);
    });

    test("Magias raciais concedidas também são listadas (Dahllan)", () => {
      expect(getGrantedSpells({ raceId: "dahllan" })[0]).toMatchObject({
        spellId: "controlar-plantas",
        attribute: "wisdom",
        source: "race",
      });
    });

    test("A ficha mostra as magias concedidas em grupo próprio, com atributo e CD", () => {
      const groups = buildKnownSpells(
        {},
        {
          granted: getGrantedSpells({ raceId: "dahllan" }),
          attributes: { wisdom: 3 },
          level: 1,
        },
      );

      expect(groups).toHaveLength(1);
      expect(groups[0].label).toBe("Magias concedidas (Dahllan)");
      expect(groups[0].spells[0].description).toMatch(/Sabedoria \(CD 13\)/);
    });
  });

  describe(".getGrantedSpellDifficulty()", () => {
    test("CD: 10 + metade do nível + atributo-chave", () => {
      expect(getGrantedSpellDifficulty("wisdom", { wisdom: 3 }, 5)).toBe(15);
      expect(getGrantedSpellDifficulty(null, { wisdom: 3 }, 5)).toBeNull();
    });
  });
});
