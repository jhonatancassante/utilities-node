import {
  getAvailableSpells,
  spells,
} from "@/features/tormenta20-character-creator/lib/rules-engine/data/spells.js";
import { resolveSpellSelection } from "@/features/tormenta20-character-creator/lib/rules-engine/choices.js";

describe("catálogo de magias de Tormenta20", () => {
  test("mantém magias arcanas e divinas separadas", () => {
    expect(spells.some((spell) => spell.type === "arcane")).toBe(true);
    expect(spells.some((spell) => spell.type === "divine")).toBe(true);
    expect(spells).toHaveLength(226);
    expect(new Set(spells.map(({ id }) => id)).size).toBe(198);
    expect(
      spells.find(({ id }) => id === "ligacao-sombria"),
    ).toEqual(
      expect.objectContaining({
        name: "Ligação Sombria",
        type: "divine",
        circle: 4,
        school: "necromancy",
      }),
    );
    expect(
      spells.find(({ id }) => id === "controlar-o-clima"),
    ).toEqual(
      expect.objectContaining({
        name: "Controlar o Clima",
        type: "divine",
        circle: 4,
        school: "transmutation",
      }),
    );
  });


  test("inclui dados estruturados e aprimoramentos em todas as magias", () => {
    const detailedSpellIds = spells.map(({ id }) => id);

    for (const spellId of detailedSpellIds) {
      const spell = spells.find(({ id }) => id === spellId);

      expect(spell).toEqual(
        expect.objectContaining({
          execution: expect.any(String),
          range: expect.any(String),
          effect: expect.any(String),
          target: expect.any(String),
          duration: expect.any(String),
          description: expect.any(String),
        }),
      );
      expect(spell).toHaveProperty("resistance");
      expect(Array.isArray(spell.enhancements)).toBe(true);
    }

    expect(
      spells.find(({ id }) => id === "adaga-mental").enhancements,
    ).toHaveLength(3);
    expect(
      spells.find(({ id }) => id === "montaria-arcana").enhancements,
    ).toHaveLength(4);
    expect(
      spells.find(({ id }) => id === "salto-dimensional").enhancements,
    ).toHaveLength(4);
    expect(
      spells.find(({ id }) => id === "transmutar-objetos").enhancements,
    ).toHaveLength(1);
    expect(
      spells.find(({ id }) => id === "sonho").enhancements,
    ).toHaveLength(1);
    expect(
      spells.find(({ id }) => id === "sopro-das-uivantes").enhancements,
    ).toHaveLength(2);
    expect(
      spells.find(({ id }) => id === "sussurros-insanos").enhancements,
    ).toHaveLength(3);
    expect(
      spells.find(({ id }) => id === "ligacao-sombria").circle,
    ).toBe(4);
    expect(
      spells.find(({ id }) => id === "controlar-o-clima").circle,
    ).toBe(4);
    expect(
      spells.find(({ id }) => id === "videncia").enhancements,
    ).toHaveLength(0);
    expect(
      spells.find(({ id }) => id === "raio-polar").enhancements,
    ).toHaveLength(2);
    expect(
      spells.find(({ id }) => id === "talho-invisivel-de-edauros").enhancements,
    ).toHaveLength(2);
    expect(
      spells.find(({ id }) => id === "duplicata-ilusoria").enhancements,
    ).toHaveLength(1);
    expect(
      spells.find(({ id }) => id === "muralha-elemental").enhancements,
    ).toHaveLength(4);
    expect(
      spells.find(({ id }) => id === "marionete").enhancements,
    ).toHaveLength(0);
    expect(
      spells.find(({ id }) => id === "ferver-sangue").enhancements,
    ).toHaveLength(2);
    expect(
      spells.find(({ id }) => id === "forma-eterea").enhancements,
    ).toHaveLength(1);
    expect(
      spells.find(({ id }) => id === "muralha-de-ossos").enhancements,
    ).toHaveLength(2);
    expect(
      spells.find(({ id }) => id === "selo-de-mana").enhancements,
    ).toHaveLength(3);
    expect(
      spells.find(({ id }) => id === "tentaculos-de-trevas").enhancements,
    ).toHaveLength(2);
    expect(
      spells.find(({ id }) => id === "controlar-a-gravidade").enhancements,
    ).toHaveLength(0);
    expect(
      spells.find(({ id }) => id === "desintegrar").enhancements,
    ).toHaveLength(1);
    expect(
      spells.find(({ id }) => id === "palavra-primordial").enhancements,
    ).toHaveLength(0);
    expect(
      spells.find(({ id }) => id === "semiplano").enhancements,
    ).toHaveLength(2);
    expect(
      spells.find(({ id }) => id === "telecinesia").enhancements,
    ).toHaveLength(0);
    expect(
      spells.find(({ id }) => id === "invulnerabilidade").enhancements,
    ).toHaveLength(1);
    expect(
      spells.find(({ id }) => id === "possessao").enhancements,
    ).toHaveLength(3);
    expect(
      spells.find(({ id }) => id === "toque-da-morte").enhancements,
    ).toHaveLength(2);
    expect(
      spells.find(({ id }) => id === "viagem-planar").enhancements,
    ).toHaveLength(1);
    expect(
      spells.find(({ id }) => id === "visao-da-verdade").enhancements,
    ).toHaveLength(4);
    expect(
      spells.find(({ id }) => id === "despedacar").enhancements,
    ).toHaveLength(6);
    expect(
      spells.find(({ id }) => id === "profanar").enhancements,
    ).toHaveLength(3);
    expect(
      spells.find(({ id }) => id === "controlar-plantas").enhancements,
    ).toHaveLength(5);
    expect(
      spells.find(({ id }) => id === "oracao").enhancements,
    ).toHaveLength(2);
    expect(
      spells.find(({ id }) => id === "controlar-fogo").enhancements,
    ).toHaveLength(3);
    expect(
      spells.find(({ id }) => id === "criar-elementos").enhancements,
    ).toHaveLength(3);
    expect(
      spells.find(({ id }) => id === "tempestade-divina").enhancements,
    ).toHaveLength(6);
    expect(
      spells.find(({ id }) => id === "miasma-mefitico").enhancements,
    ).toHaveLength(3);
    expect(
      spells.find(({ id }) => id === "rogar-maldicao").enhancements,
    ).toHaveLength(0);
    expect(
      spells.find(({ id }) => id === "controlar-madeira").enhancements,
    ).toHaveLength(4);
    expect(
      spells.find(({ id }) => id === "despertar-consciencia").enhancements,
    ).toHaveLength(2);
    expect(
      spells.find(({ id }) => id === "protecao-contra-magia").enhancements,
    ).toHaveLength(3);
    expect(
      spells.find(({ id }) => id === "viagem-arborea").enhancements,
    ).toHaveLength(1);
    expect(
      spells.find(({ id }) => id === "controlar-agua").enhancements,
    ).toHaveLength(1);
    expect(
      spells.find(({ id }) => id === "controlar-terra").enhancements,
    ).toHaveLength(6);
    expect(
      spells.find(({ id }) => id === "dispersar-as-trevas").enhancements,
    ).toHaveLength(4);
    expect(
      spells.find(({ id }) => id === "missao-divina").enhancements,
    ).toHaveLength(1);
    expect(
      spells.find(({ id }) => id === "poeira-da-podridao").enhancements,
    ).toHaveLength(2);
    expect(
      spells.find(({ id }) => id === "conceder-milagre").enhancements,
    ).toHaveLength(1);
    expect(
      spells.find(({ id }) => id === "manto-do-cruzado").enhancements,
    ).toHaveLength(0);
    expect(
      spells.find(({ id }) => id === "terremoto").enhancements,
    ).toHaveLength(0);
    expect(
      spells.find(({ id }) => id === "controlar-terra").enhancements[3]
        .specialCosts,
    ).toContain("T$ 1.000");

    expect(
      spells.find(({ id }) => id === "miasma-mefitico").enhancements[0].specialCosts,
    ).toContain("T$ 10");
    expect(
      spells.find(({ id }) => id === "oracao").specialCosts,
    ).toContain("T$ 20");
    expect(
      spells.find(({ id }) => id === "viagem-planar").specialCosts,
    ).toContain("T$ 1.000");
    expect(
      spells.find(({ id }) => id === "semiplano").enhancements[1].specialCosts,
    ).toContain("T$ 5.000");
    expect(
      spells.find(({ id }) => id === "soco-de-arsenal").enhancements,
    ).toHaveLength(4);
    expect(
      spells.find(({ id }) => id === "servos-invisiveis").enhancements,
    ).toHaveLength(2);
    expect(
      spells.find(({ id }) => id === "seta-infalivel-de-talude").enhancements,
    ).toHaveLength(4);
    expect(
      spells.find(({ id }) => id === "marca-da-obediencia").enhancements,
    ).toHaveLength(2);
    expect(
      spells.find(({ id }) => id === "metamorfose").enhancements,
    ).toHaveLength(7);
    expect(
      spells.find(({ id }) => id === "miragem").enhancements,
    ).toHaveLength(2);
    expect(
      spells.find(({ id }) => id === "toque-chocante").enhancements,
    ).toHaveLength(3);
    expect(
      spells.find(({ id }) => id === "toque-vampirico").enhancements,
    ).toHaveLength(3);
    expect(
      spells.find(({ id }) => id === "miragem").enhancements[1].specialCosts,
    ).toContain("T$ 1.000");
    expect(
      spells.find(({ id }) => id === "alarme").resistance,
    ).toBeNull();
    expect(
      spells.find(({ id }) => id === "aprisionamento").specialCosts,
    ).toContain("T$ 1.000");
    expect(
      spells.find(({ id }) => id === "abencoar-alimentos").enhancements[1]
        .specialCosts,
    ).toContain("T$ 5");
    expect(
      spells.find(({ id }) => id === "circulo-da-justica").enhancements[2]
        .specialCosts,
    ).toContain("T$ 5.000");
    expect(
      spells.find(({ id }) => id === "luz").enhancements[2].specialCosts,
    ).toContain("T$ 50");
    expect(
      spells.find(({ id }) => id === "servo-divino").enhancements[1]
        .specialCosts,
    ).toContain("T$ 1.000");
    expect(
      spells.find(({ id }) => id === "servo-morto-vivo").enhancements[1]
        .specialCosts,
    ).toContain("T$ 1.000");
    expect(
      spells.find(({ id }) => id === "lagrimas-de-wynna").enhancements,
    ).toHaveLength(2);
    expect(
      spells.find(({ id }) => id === "lagrimas-de-wynna").enhancements[1]
        .specialCosts,
    ).toContain("Sacrifício adicional de 1 PM");
    expect(
      spells.find(({ id }) => id === "colera-de-azgher").description,
    ).toContain("em chamas");
    expect(
      spells.find(({ id }) => id === "furia-do-panteao").description,
    ).toContain("Trovões");
  });

  test("filtra magias por tipo, círculo e escola", () => {
    const arcaneAbjurations = getAvailableSpells({
      type: "arcane",
      maximumCircle: 1,
      schools: ["abjuration"],
    });

    expect(arcaneAbjurations.map(({ name }) => name)).toEqual([
      "Alarme",
      "Armadura Arcana",
      "Resistência a Energia",
      "Tranca Arcana",
    ]);
  });

  test("não disponibiliza magias acima do círculo permitido", () => {
    const spells = getAvailableSpells({
      type: "divine",
      maximumCircle: 2,
    });

    expect(spells.every((spell) => spell.circle <= 2)).toBe(true);
  });

  test("rejeita tipo ou círculo inválido", () => {
    expect(() =>
      getAvailableSpells({ type: "unknown", maximumCircle: 1 }),
    ).toThrow();

    expect(() =>
      getAvailableSpells({ type: "arcane", maximumCircle: 6 }),
    ).toThrow();
  });
});

describe("motor de regras de Tormenta20 — seleção de magias", () => {
  test("valida tipo, círculo e duplicidade das magias escolhidas", () => {
    expect(
      resolveSpellSelection({
        selectedSpellIds: ["luz", "enfeiticar"],
        type: "arcane",
        maximumCircle: 1,
        minimum: 2,
        maximum: 2,
      }).valid,
    ).toBe(true);

    expect(
      resolveSpellSelection({
        selectedSpellIds: ["desejo"],
        type: "arcane",
        maximumCircle: 1,
      }).valid,
    ).toBe(false);

    expect(
      resolveSpellSelection({
        selectedSpellIds: ["luz", "luz"],
        type: "arcane",
        maximumCircle: 1,
      }).valid,
    ).toBe(false);
  });
});
