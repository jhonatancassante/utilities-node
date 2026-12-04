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


  test("inclui os dados completos de Telecinesia", () => {
    const telekinesis = spells.find(({ id }) => id === "telecinesia");

    expect(telekinesis).toMatchObject({
      execution: "padrão",
      range: "médio",
      target: "veja texto",
      duration: "sustentada ou instantânea",
      enhancements: [
        {
          cost: "+3 PM",
          description: "Aumenta o limite de peso em 100 kg.",
        },
      ],
    });
    expect(telekinesis.description).toContain("200 kg");
    expect(telekinesis.description).toContain("Empurrão Violento");
  });

  test("inclui dados estruturados e aprimoramentos em todas as magias", () => {
    const detailedSpellIds = spells.map(({ id }) => id);

    for (const spellId of detailedSpellIds) {
      const spell = spells.find(({ id }) => id === spellId);

      expect(spell).toEqual(
        expect.objectContaining({
          execution: expect.any(String),
          range: expect.any(String),
          summary: expect.any(String),
          duration: expect.any(String),
          description: expect.any(String),
        }),
      );
      expect(
        typeof spell.target === "string" || spell.target === null,
      ).toBe(true);
      expect(
        typeof spell.area === "undefined" || typeof spell.area === "string",
      ).toBe(true);
      expect(
        typeof spell.effect === "undefined" || typeof spell.effect === "string",
      ).toBe(true);
      expect(typeof spell.summary).toBe("string");
      expect(
        typeof spell.resistance === "string" || spell.resistance === null,
      ).toBe(true);
      expect(
        typeof spell.specialCosts === "undefined" ||
          typeof spell.specialCosts === "string",
      ).toBe(true);
      expect(Array.isArray(spell.enhancements)).toBe(true);
      expect(
        spell.enhancements.every(
          ({ cost, description, specialCosts }) =>
            typeof cost === "string" &&
            cost.length > 0 &&
            typeof description === "string" &&
            description.length > 0 &&
            (typeof specialCosts === "undefined" ||
              typeof specialCosts === "string"),
        ),
      ).toBe(true);
    }

    expect(
      spells.find(({ id }) => id === "adaga-mental").enhancements,
    ).toHaveLength(3);
    expect(
      spells.find(({ id }) => id === "acalmar-animal").enhancements,
    ).toHaveLength(4);
    expect(
      spells.find(({ id }) => id === "alterar-tamanho").enhancements,
    ).toHaveLength(4);
    expect(
      spells.find(({ id }) => id === "ancora-dimensional").enhancements,
    ).toHaveLength(5);
    expect(
      spells.find(({ id }) => id === "comunhao-com-a-natureza").enhancements,
    ).toHaveLength(4);
    expect(
      spells.find(({ id }) => id === "montaria-arcana").enhancements,
    ).toHaveLength(4);
    expect(
      spells.find(({ id }) => id === "salto-dimensional").enhancements,
    ).toHaveLength(4);
    const transmuteObjects = spells.find(
      ({ id }) => id === "transmutar-objetos",
    );

    expect(transmuteObjects.enhancements).toHaveLength(6);
    expect(transmuteObjects.enhancements.map(({ cost }) => cost)).toEqual([
      "Truque",
      "+1 PM",
      "+2 PM",
      "+3 PM",
      "+5 PM",
      "+9 PM",
    ]);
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
    const elementalWall = spells.find(
      ({ id }) => id === "muralha-elemental",
    );

    expect(elementalWall.enhancements).toHaveLength(2);
    expect(elementalWall.enhancements.map(({ cost }) => cost)).toEqual([
      "+2 PM",
      "+4 PM",
    ]);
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
    ).toMatchObject([{ cost: "+4 PM" }]);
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
    ).toMatchObject([{ cost: "+3 PM" }]);
    expect(spells.find(({ id }) => id === "abencoar-alimentos").enhancements[0].cost).toBe("Truque");
    expect(spells.find(({ id }) => id === "caminhos-da-natureza").enhancements[0].cost).toBe("Truque");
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
    ).toHaveLength(4);
    expect(
      spells.find(({ id }) => id === "oracao").enhancements,
    ).toHaveLength(4);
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
    ).toMatchObject([{ cost: "+3 PM" }, { cost: "+7 PM" }]);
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
    const natureCommunion = spells.find(
      ({ id }) => id === "comunhao-com-a-natureza",
    );
    expect(natureCommunion.enhancements[0].description).toContain("1d4+1 informações");
    expect(natureCommunion.enhancements[1]).toMatchObject({
      cost: "+3 PM",
      description: expect.stringContaining("dois"),
    });
    expect(natureCommunion.enhancements[2]).toMatchObject({
      cost: "+4 PM",
      description: expect.stringContaining("d6"),
    });
    expect(natureCommunion.enhancements[3]).toMatchObject({
      cost: "+8 PM",
      description: expect.stringContaining("d8"),
    });
    expect(natureCommunion.enhancements[3].description).not.toContain("d12");

    expect(
      spells.find(({ id }) => id === "consagrar").enhancements,
    ).toHaveLength(3);
    expect(
      spells.find(({ id }) => id === "consagrar").enhancements[2].specialCosts,
    ).toContain("T$ 1.000");
    expect(
      spells.find(({ id }) => id === "criar-ilusao").enhancements,
    ).toHaveLength(8);
    expect(
      spells.find(({ id }) => id === "esculpir-sons").enhancements,
    ).toHaveLength(1);
    expect(
      spells.find(({ id }) => id === "forma-eterea").enhancements,
    ).toHaveLength(1);
    expect(
      spells.find(({ id }) => id === "forma-eterea").enhancements[0],
    ).toMatchObject({
      cost: "+5 PM",
      description: expect.stringContaining("cinco criaturas voluntárias"),
    });
    expect(spells.find(({ id }) => id === "dissipar-magia")).toMatchObject({
      area: "esfera com 3 m de raio",
      target: "1 criatura ou 1 objeto mágico",
    });
    expect(spells.find(({ id }) => id === "semiplano")).toMatchObject({
      effect: "semiplano com 30 m de lado",
      target: null,
    });
    expect(spells.find(({ id }) => id === "criar-elementos")).toMatchObject({
      effect: "elemento escolhido",
      target: null,
    });
    expect(spells.find(({ id }) => id === "duplicata-ilusoria")).toMatchObject({
      effect: "cópia ilusória",
      target: null,
    });
    expect(spells.find(({ id }) => id === "engenho-de-mana")).toMatchObject({
      effect: "disco de energia com 1,5 m de diâmetro",
      target: null,
    });
    expect(spells.find(({ id }) => id === "muralha-de-ossos")).toMatchObject({
      effect: "muro de ossos",
      target: null,
    });
    expect(spells.find(({ id }) => id === "muralha-elemental")).toMatchObject({
      effect: "muralha de energia",
      target: null,
    });
    expect(spells.find(({ id }) => id === "montaria-arcana")).toMatchObject({
      effect: "criatura conjurada",
      target: null,
    });
    expect(spells.find(({ id }) => id === "mao-poderosa-de-talude")).toMatchObject({
      effect: "mão gigante de energia",
      target: null,
    });
    expect(
      spells.find(({ id }) => id === "mao-poderosa-de-talude").enhancements,
    ).toMatchObject([
      {
        cost: "+3 PM",
        description: expect.stringContaining("+1d6+6"),
      },
    ]);
    expect(
      spells.find(({ id }) => id === "imobilizar").enhancements,
    ).toHaveLength(3);
    expect(
      spells.find(({ id }) => id === "localizacao").enhancements,
    ).toMatchObject([
      { cost: "Truque" },
      { cost: "+5 PM" },
    ]);
    expect(spells.find(({ id }) => id === "ligacao-telepatica")).toMatchObject({
      target: "2 criaturas voluntárias com Inteligência 3 ou maior",
    });
    expect(
      spells.find(({ id }) => id === "ligacao-telepatica").enhancements[1].description,
    ).toContain("Vontade para suprimir a magia por uma hora");
    expect(
      spells.find(({ id }) => id === "luz").enhancements,
    ).toHaveLength(7);
    expect(
      spells.find(({ id }) => id === "missao-divina").enhancements,
    ).toHaveLength(2);
    expect(
      spells.find(({ id }) => id === "muralha-elemental").enhancements,
    ).toHaveLength(2);
    expect(
      spells.find(({ id }) => id === "oracao").enhancements,
    ).toHaveLength(4);
    expect(spells.find(({ id }) => id === "oracao").specialCosts).toContain(
      "T$ 25 por PM",
    );
    expect(
      spells.find(({ id }) => id === "manto-de-sombras").enhancements,
    ).toMatchObject([{ cost: "+4 PM" }]);
    expect(
      spells.find(({ id }) => id === "manto-de-sombras").description,
    ).not.toContain("voo 18 metros");
    expect(spells.find(({ id }) => id === "potencia-divina").enhancements).toHaveLength(3);
    expect(spells.find(({ id }) => id === "protecao-divina").enhancements).toHaveLength(5);
    expect(spells.find(({ id }) => id === "refugio").enhancements).toHaveLength(4);
    expect(spells.find(({ id }) => id === "resistencia-a-energia").enhancements).toHaveLength(5);
    expect(spells.find(({ id }) => id === "rogar-maldicao").enhancements).toHaveLength(2);
    expect(spells.find(({ id }) => id === "runa-de-protecao").enhancements).toHaveLength(2);
    expect(spells.find(({ id }) => id === "runa-de-protecao").specialCosts).toContain("T$ 200");
    expect(spells.find(({ id }) => id === "relampago-flamejante-de-reynard")).toMatchObject({
      effect: "bolas de fogo e relâmpagos",
      target: null,
    });
    expect(spells.find(({ id }) => id === "relampago-flamejante-de-reynard").enhancements).toHaveLength(1);
    expect(spells.find(({ id }) => id === "premonicao").enhancements[1].cost).toBe("+5 PM");
    expect(spells.find(({ id }) => id === "poeira-da-podridao").enhancements).toHaveLength(1);
    expect(spells.find(({ id }) => id === "queda-suave").enhancements).toHaveLength(2);
    expect(spells.find(({ id }) => id === "santuario").enhancements).toHaveLength(2);
    expect(spells.find(({ id }) => id === "selo-de-mana").enhancements).toHaveLength(1);
    expect(spells.find(({ id }) => id === "servo-morto-vivo").enhancements).toHaveLength(3);
    expect(spells.find(({ id }) => id === "runa-de-protecao").enhancements).toHaveLength(3);
    expect(spells.find(({ id }) => id === "sopro-da-salvacao").enhancements).toHaveLength(3);
    expect(spells.find(({ id }) => id === "talho-invisivel-de-edauros").description).toContain("8d8 pontos de dano de corte");
    expect(spells.find(({ id }) => id === "talho-invisivel-de-edauros").description).not.toContain("10d8");
    expect(
      spells.find(({ id }) => id === "talho-invisivel-de-edauros").enhancements[1].description,
    ).toContain("ação padrão");
    expect(spells.find(({ id }) => id === "teletransporte").enhancements).toHaveLength(3);
    expect(
      spells.find(({ id }) => id === "teletransporte").enhancements[1].specialCosts,
    ).toContain("T$ 1.000");
    expect(
      spells.find(({ id }) => id === "teletransporte").enhancements[2].specialCosts,
    ).toContain("Sacrifício de 1 PM");
    expect(spells.find(({ id }) => id === "transmutar-objetos").enhancements).toHaveLength(6);
    expect(
      spells.find(({ id }) => id === "toque-vampirico").enhancements[0].cost,
    ).toBe("+1 PM");
    expect(
      spells.find(({ id }) => id === "teia").enhancements[2].cost,
    ).toBe("+2 PM");
    expect(
      spells.find(({ id }) => id === "sopro-da-salvacao").description,
    ).toContain("ensurdecido");
    expect(
      spells.find(({ id }) => id === "sopro-da-salvacao").description,
    ).not.toContain("envenenado");
    expect(
      spells.find(({ id }) => id === "sopro-das-uivantes").description,
    ).toContain("+2d6 pontos de dano de impacto");
    expect(
      spells.find(({ id }) => id === "vitalidade-fantasma").description,
    ).toContain("2d8 PV temporários");
    expect(
      spells.find(({ id }) => id === "vitalidade-fantasma").enhancements[0].description,
    ).toContain("+1d8");
    expect(
      spells.find(({ id }) => id === "terremoto").description,
    ).not.toContain("uma vez por cena");
    expect(
      spells.find(({ id }) => id === "videncia").description,
    ).toContain("–10 se possui uma parte do corpo");
    expect(
      spells.find(({ id }) => id === "sopro-da-salvacao").description,
    ).toContain("envenenado, ensombrecido");
    expect(spells.find(({ id }) => id === "relampago-flamejante-de-reynard").description).toContain("6d6");
    expect(spells.find(({ id }) => id === "relampago-flamejante-de-reynard").description).toContain("12d12");
    expect(spells.find(({ id }) => id === "buraco-negro")).toMatchObject({
      effect: "buraco negro",
      target: null,
    });
    expect(
      spells.find(({ id }) => id === "controlar-terra").enhancements,
    ).toHaveLength(2);
    expect(
      spells.filter(({ area }) => typeof area === "string"),
    ).toHaveLength(43);
    expect(
      spells.filter(({ summary }) => typeof summary === "string"),
    ).toHaveLength(198);
    const uniqueSpells = [
      ...new Map(spells.map((spell) => [spell.id, spell])).values(),
    ];
    const spellEnhancements = uniqueSpells.flatMap(
      ({ enhancements = [] }) => enhancements,
    );
    expect(spellEnhancements).toHaveLength(512);
    expect(
      spellEnhancements.filter(({ cost }) => cost === "Truque"),
    ).toHaveLength(14);
    expect(
      spellEnhancements.filter(({ cost }) => cost !== "Truque"),
    ).toHaveLength(498);
    expect(
      spells.filter(({ effect }) => typeof effect === "string"),
    ).toHaveLength(23);
    expect(spells.find(({ id }) => id === "controlar-terra")).toMatchObject({
      area: "9 cubos de 1,5 m de lado",
      target: null,
    });
    expect(spells.find(({ id }) => id === "area-escorregadia")).toMatchObject({
      area: "quadrado de 3 m",
      target: "1 objeto",
    });
    expect(spells.find(({ id }) => id === "barragem-elemental-de-vectorius")).toMatchObject({
      effect: "4 esferas elementais",
      target: null,
    });
    expect(
      spells.find(({ id }) => id === "dispersar-as-trevas").enhancements,
    ).toHaveLength(4);
    expect(
      spells.find(({ id }) => id === "missao-divina").enhancements,
    ).toMatchObject([{ cost: "+2 PM" }, { cost: "+4 PM" }]);
    expect(
      spells.find(({ id }) => id === "poeira-da-podridao").enhancements,
    ).toMatchObject([{ cost: "+2 PM" }]);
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

  test("completa os dados de magias conforme o texto da edição v1.3", () => {
    const perfectAppearance = spells.find(
      ({ id }) => id === "aparencia-perfeita",
    );
    const imprisonment = spells.find(({ id }) => id === "aprisionamento");
    const mentalDagger = spells.find(({ id }) => id === "adaga-mental");
    const despair = spells.find(({ id }) => id === "desespero-esmagador");
    const woodControl = spells.find(({ id }) => id === "controlar-madeira");
    const divineBody = spells.find(({ id }) => id === "fisico-divino");
    const hypnotism = spells.find(({ id }) => id === "hipnotismo");
    const pantheonFury = spells.find(({ id }) => id === "furia-do-panteao");
    const restorationCircle = spells.find(
      ({ id }) => id === "circulo-da-restauracao",
    );
    const meteorSwarm = spells.find(({ id }) => id === "chuva-de-meteoros");
    const map = spells.find(({ id }) => id === "mapear");
    const dragonSlayer = spells.find(({ id }) => id === "mata-dragao");
    const kaleidoscopicExplosion = spells.find(
      ({ id }) => id === "explosao-caleidoscopica",
    );
    const gravityControl = spells.find(
      ({ id }) => id === "controlar-a-gravidade",
    );
    const timeControl = spells.find(({ id }) => id === "controlar-o-tempo");
    const instantSummoning = spells.find(
      ({ id }) => id === "convocacao-instantanea",
    );
    const controlEarth = spells.find(({ id }) => id === "controlar-terra");
    const controlPlants = spells.find(({ id }) => id === "controlar-plantas");
    const boneWall = spells.find(({ id }) => id === "muralha-de-ossos");
    const crusaderMantle = spells.find(({ id }) => id === "manto-do-cruzado");

    expect(perfectAppearance.description).toContain(
      "+5 em Diplomacia e Enganação",
    );
    expect(perfectAppearance.description).toContain(
      "mantê-la ativa; isso não fornece PV ou PM adicionais",
    );
    expect(perfectAppearance.enhancements).toEqual([
      {
        cost: "+1 PM",
        description: "Muda o alcance para toque e o alvo para 1 humanoide.",
      },
    ]);

    expect(imprisonment.specialCosts).toContain("orbe de adamante");
    expect(imprisonment.specialCosts).toContain("fruta preparada com ervas");
    expect(imprisonment.description).toContain(
      "estatísticas intangíveis, como nível, classe ou pontos de vida",
    );
    expect(imprisonment.description).toContain("Sono Eterno");

    expect(mentalDagger.enhancements[0].description).toContain(
      "lançar esta magia de armadura",
    );
    expect(despair.enhancements).toHaveLength(5);
    expect(despair.enhancements[4].description).toContain(
      "aos prantos (pasmas) por uma rodada",
    );
    expect(woodControl.description).toContain(
      "teste de Vontade para anulá-la",
    );

    const illusoryDisguise = spells.find(
      ({ id }) => id === "disfarce-ilusorio",
    );
    expect(illusoryDisguise.enhancements).toHaveLength(5);
    expect(illusoryDisguise.enhancements[0].description).toContain(
      "pequena alteração inofensiva e persistente",
    );
    expect(illusoryDisguise.enhancements[1]).toEqual({
      cost: "+1 PM",
      description:
        "Muda o alcance para curto e o alvo para 1 objeto. Você pode, por exemplo, transformar pedaços de ferro em moedas de ouro. Você recebe +10 em testes de Enganação para falsificação.",
    });
    expect(illusoryDisguise.enhancements[2].description).toContain(
      "Uma criatura involuntária pode anular o efeito com um teste de Vontade",
    );
    expect(illusoryDisguise.enhancements[3].description).toContain(
      "bônus em testes de Enganação para disfarce para +20",
    );
    expect(illusoryDisguise.enhancements[4].description).toContain(
      "Requer 2º círculo",
    );

    // Regras abaixo são mantidas como aparecem na edição v1.3, sem importar
    // alterações de erratas de outras impressões.
    expect(divineBody.enhancements[1].description).toContain(
      "+2 nos três atributos físicos",
    );
    expect(divineBody.enhancements[2].description).toContain(
      "+4 no atributo escolhido",
    );
    expect(hypnotism.description).toContain("imune a este efeito por um dia");
    expect(hypnotism.enhancements[3].description).toContain(
      "duração para sustentada",
    );
    expect(pantheonFury.description).toContain(
      "como ação de movimento",
    );
    expect(pantheonFury.description).toContain("10d6 pontos de dano");
    expect(restorationCircle.description).toContain(
      "no máximo 5 PM por dia",
    );
    expect(meteorSwarm.description).toContain("camuflagem leve");
    expect(map.description).toContain("10 km de lado");
    expect(map.enhancements).toHaveLength(1);
    expect(map.enhancements[0].description).toContain(
      "caminho mais direto para entrar ou sair de um lugar",
    );
    expect(dragonSlayer.description).toContain(
      "20d12 pontos de dano de essência",
    );
    expect(dragonSlayer.description).toContain(
      "Sempre que rola 12 em um dado de dano",
    );
    expect(dragonSlayer.description).toContain(
      "execução lenta dificulta seu uso em combate",
    );
    expect(dragonSlayer.enhancements).toEqual([
      {
        cost: "+1 PM",
        description: "Aumenta o dano em +1d12.",
      },
    ]);
    expect(kaleidoscopicExplosion.description).toContain(
      "nível ou ND 10 ou maior",
    );
    expect(kaleidoscopicExplosion.description).toContain(
      "Uma criatura só pode ser atordoada por esta magia uma vez por cena",
    );
    expect(gravityControl.description).toContain(
      "Criaturas voadoras podem se movimentar normalmente",
    );
    expect(gravityControl.description).toContain(
      "deslocamento de voo 6 m",
    );
    expect(gravityControl.description).toContain(
      "deve permanecer presa durante a duração da magia",
    );
    expect(timeControl.description).toContain(
      "não pode congelar o tempo nem preparar ações",
    );
    expect(timeControl.description).toContain(
      "reaparece no espaço vazio mais próximo",
    );
    expect(instantSummoning.enhancements).toHaveLength(4);
    expect(instantSummoning.enhancements[1].specialCosts).toContain(
      "T$ 1.000",
    );
    expect(controlEarth.enhancements).toHaveLength(2);
    expect(controlPlants.enhancements).toHaveLength(4);
    expect(boneWall.description).toContain(
      "se falhar, sofre 4d8 pontos de dano de corte",
    );
    expect(boneWall.enhancements[1].description).toContain(
      "efeitos normais de estar agarrada pela magia",
    );
    expect(crusaderMantle.description).toContain(
      "sofrerem 2d8 pontos de dano de trevas",
    );
  });

  test("mantém Área e Alvo separados em Runa de Proteção", () => {
    const protectionRune = spells.find(({ id }) => id === "runa-de-protecao");

    expect(protectionRune.area).toBe("esfera com 6 m de raio");
    expect(protectionRune.target).toBe("1 passagem ou objeto");
  });

  test("nenhuma magia armazena uma área como se fosse seu alvo", () => {
    const invalidTargets = spells
      .filter(({ target }) => /^área\b/i.test(target || ""))
      .map(({ id }) => id);

    expect(invalidTargets).toEqual([]);
  });

  test("preserva execuções e combinações de alvo e área da v1.3", () => {
    const banishment = spells.find(({ id }) => id === "banimento");
    const protectionRune = spells.find(({ id }) => id === "runa-de-protecao");
    const dispelMagic = spells.find(({ id }) => id === "dissipar-magia");

    expect(banishment.execution).toBe("1d3+1 rodadas");
    expect(banishment.duration).toBe("instantânea");
    expect(protectionRune.execution).toBe("1 hora");
    expect(protectionRune.duration).toBe("permanente até ser descarregada");
    expect(dispelMagic.area).toBe("esfera com 3 m de raio");
    expect(dispelMagic.target).toBe("1 criatura ou 1 objeto mágico");
  });

  test("alinha Controlar Terra e Fúria do Panteão à edição v1.3", () => {
    const controlEarth = spells.find(({ id }) => id === "controlar-terra");
    const pantheonFury = spells.find(({ id }) => id === "furia-do-panteao");

    expect(controlEarth.enhancements).toHaveLength(2);
    expect(controlEarth.enhancements.map(({ cost }) => cost)).toEqual([
      "+1 PM",
      "+1 PM",
    ]);
    expect(pantheonFury.description).toContain("10d6 pontos de dano");
    expect(pantheonFury.description).not.toContain("10d6 de dano");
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
