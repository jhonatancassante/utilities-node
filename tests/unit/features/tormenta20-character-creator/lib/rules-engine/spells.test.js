import {
  getAvailableSpells,
  spells,
} from "@/features/tormenta20-character-creator/lib/rules-engine/data/spells.js";
import { resolveSpellSelection } from "@/features/tormenta20-character-creator/lib/rules-engine/choices.js";

describe("catálogo de magias de Tormenta20", () => {
  test("mantém magias arcanas e divinas separadas", () => {
    expect(spells.some((spell) => spell.type === "arcane")).toBe(true);
    expect(spells.some((spell) => spell.type === "divine")).toBe(true);
  });


  test("inclui dados estruturados e aprimoramentos nas primeiras magias detalhadas", () => {
    const detailedSpellIds = [
      "abencoar-alimentos",
      "acalmar-animal",
      "adaga-mental",
      "alarme",
      "aliado-animal",
      "alterar-destino",
      "alterar-memoria",
      "alterar-tamanho",
      "amarras-etereas",
      "amedrontar",
      "animar-objetos",
      "anular-a-luz",
      "aparencia-perfeita",
      "aprisionamento",
      "area-escorregadia",
      "arma-espiritual",
      "armamento-da-natureza",
      "arma-magica",
      "armadura-arcana",
      "augurio",
      "banimento",
      "barragem-elemental-de-vectorius",
      "campo-antimagia",
      "campo-de-forca",
      "caminhos-da-natureza",
      "camuflagem-ilusoria",
      "circulo-da-justica",
      "circulo-da-restauracao",
      "comando",
      "concentracao-de-combate",
      "condicao",
      "compreensao",
      "coluna-de-chamas",
      "conjurar-elemental",
      "consagrar",
      "contato-extraplanar",
      "conjurar-monstro",
      "conjurar-mortos-vivos",
      "criar-ilusao",
      "curar-ferimentos",
      "escuridao",
      "explosao-de-chamas",
      "luz",
      "protecao-divina",
      "queda-suave",
      "enfeiticar",
      "dissipar-magia",
      "hipnotismo",
      "imagem-espelhada",
      "escudo-da-fe",
      "fisico-divino",
      "erupcao-glacial",
      "enxame-de-pestes",
      "enxame-rubro-de-ichabod",
      "esculpir-sons",
      "heroismo",
      "infligir-ferimentos",
      "globo-da-verdade-de-gwen",
      "globo-de-invulnerabilidade",
      "invisibilidade",
      "ilusao-lacerante",
      "guardiao-divino",
      "libertacao",
      "lendas-e-historias",
      "ligacao-telepatica",
      "perdicao",
      "primor-atletico",
      "pele-de-pedra",
      "premonicao",
      "potencia-divina",
      "nevoa",
      "sono",
      "vitalidade-fantasma",
      "leque-cromatico",
      "lanca-ignea-de-aleph",
      "manto-de-sombras",
      "purificacao",
      "raio-do-enfraquecimento",
      "orientacao",
      "raio-solar",
      "relampago",
      "mente-divina",
      "suporte-ambiental",
      "voz-divina",
      "sopro-da-salvacao",
      "refugio",
      "santuario",
      "bencao",
      "aviso",
      "bola-de-fogo",
      "flecha-acida",
      "tranquilidade",
      "vestimenta-da-fe",
      "detectar-ameacas",
      "visao-mistica",
      "velocidade",
      "voo",
      "runa-de-protecao",
      "mapear",
      "silencio",
      "servos-invisiveis",
      "seta-infalivel-de-talude",
      "marca-da-obediencia",
      "metamorfose",
      "miragem",
      "toque-chocante",
      "toque-vampirico",
      "servo-divino",
      "servo-morto-vivo",
      "teia",
      "tranca-arcana",
      "resistencia-a-energia",
      "disfarce-ilusorio",
      "localizacao",
      "montaria-arcana",
      "salto-dimensional",
      "transmutar-objetos",
      "sombra-assassina",
      "sonho",
      "sopro-das-uivantes",
      "sussurros-insanos",
      "ligacao-sombria",
      "controlar-o-clima",
      "ancora-dimensional",
      "cranio-voador-de-vladislav",
      "convocacao-instantanea",
      "desespero-esmagador",
      "dificultar-deteccao",
      "marca-da-obediencia",
      "metamorfose",
      "toque-chocante",
      "toque-vampirico",
      "videncia",
      "teletransporte",
      "imobilizar",
      "marionete",
      "muralha-elemental",
      "ferver-sangue",
      "forma-eterea",
      "muralha-de-ossos",
      "controlar-fogo",
      "tempestade-divina",
      "miasma-mefitico",
      "rogar-maldicao",
      "controlar-madeira",
      "despertar-consciencia",
      "controlar-agua",
      "controlar-terra",
      "dispersar-as-trevas",
      "missao-divina",
      "poeira-da-podridao",
      "conceder-milagre",
      "manto-do-cruzado",
      "terremoto",
      "protecao-contra-magia",
      "viagem-arborea",
      "despedacar",
      "profanar",
      "controlar-plantas",
      "oracao",
      "toque-da-morte",
      "controlar-a-gravidade",
      "desintegrar",
      "palavra-primordial",
      "semiplano",
      "telecinesia",
      "selo-de-mana",
      "tentaculos-de-trevas",
      "raio-polar",
      "relampago-flamejante-de-reynard",
      "talho-invisivel-de-edauros",
      "duplicata-ilusoria",
      "explosao-caleidoscopica",
      "soco-de-arsenal",
      "servos-invisiveis",
      "selo-de-mana",
      "ferver-sangue",
      "tentaculos-de-trevas",
      "assassino-fantasmagorico",
      "muralha-de-ossos",
      "desintegrar",
      "forma-eterea",
      "transformacao-de-guerra",
      "telecinesia",
      "engenho-de-mana",
      "legiao",
      "palavra-primordial",
      "buraco-negro",
      "chuva-de-meteoros",
      "mao-poderosa-de-talude",
      "viagem-planar",
      "semiplano",
      "visao-da-verdade",
      "invulnerabilidade",
      "projetar-consciencia",
      "possessao",
      "deflagracao-de-mana",
      "controlar-o-tempo",
      "mata-dragao",
      "requiem",
      "roubar-a-alma",
      "desejo",
      "criar-elementos",
      "colera-de-azgher",
      "aura-divina",
      "lagrimas-de-wynna",
      "intervencao-divina",
      "furia-do-panteao",
      "segunda-chance",
      "reanimacao-impura",
    ];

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
    ).toHaveLength(0);
    expect(
      spells.find(({ id }) => id === "muralha-de-ossos").enhancements,
    ).toHaveLength(0);
    expect(
      spells.find(({ id }) => id === "selo-de-mana").enhancements,
    ).toHaveLength(1);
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
      spells.find(({ id }) => id === "controlar-terra").specialCosts,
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
