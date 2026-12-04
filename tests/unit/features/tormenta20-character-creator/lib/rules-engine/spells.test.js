import {
  getAvailableSpells,
  spells,
} from "@/features/tormenta20-character-creator/lib/rules-engine/data/spells.js";
import { resolveSpellSelection } from "@/features/tormenta20-character-creator/lib/rules-engine/choices.js";

const getSpellById = (id) => spells.find((spell) => spell.id === id);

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
      duration: "sustentada ou instantânea (veja texto)",
      resistance: "veja texto",
      enhancements: [
        {
          cost: "+3 PM",
          description:
            "Aumenta o tamanho máximo da criatura em uma categoria (para Grande, Enorme e Colossal) ou dobra a quantidade de espaços do objeto.",
        },
      ],
    });
    expect(telekinesis.description).toContain("objeto de até 10 espaços");
    expect(telekinesis.description).toContain(
      "arremessa até 10 objetos (no máximo 10 espaços)",
    );
    expect(telekinesis.description).not.toContain("200 kg");
  });

  test("aplica a resistência correta de Alterar Tamanho a objetos de terceiros", () => {
    const spell = getSpellById("alterar-tamanho");

    expect(spell.resistance).toBe(
      "Vontade anula se o objeto pertencer a uma criatura involuntária",
    );
    expect(spell.description).toContain(
      "objeto pertencente a uma criatura involuntária",
    );
  });

  test("confere as magias arcanas das letras G, H, I, J e L na v1.3", () => {
    const expected = {
      "globo-de-invulnerabilidade": {
        circle: 3, school: "abjuration", execution: "padrão",
        range: "pessoal", target: "você", duration: "sustentada",
        resistance: null,
      },
      hipnotismo: {
        circle: 1, school: "enchantment", execution: "padrão",
        range: "curto", target: "1 animal ou humanoide",
        duration: "1d4 rodadas", resistance: "Vontade anula",
      },
      "imagem-espelhada": {
        circle: 1, school: "illusion", execution: "padrão",
        range: "pessoal", target: "você", duration: "cena",
        resistance: null,
      },
      imobilizar: {
        circle: 3, school: "enchantment", execution: "padrão",
        range: "curto", target: "1 humanoide ou animal",
        duration: "cena", resistance: "Vontade parcial",
      },
      "ilusao-lacerante": {
        circle: 3, school: "illusion", execution: "padrão",
        range: "médio", area: "cubo de 9 m", target: null,
        duration: "sustentada", resistance: "Vontade anula",
      },
      invisibilidade: {
        circle: 2, school: "illusion", execution: "livre",
        range: "pessoal", target: "você", duration: "1 rodada",
        resistance: null,
      },
      invulnerabilidade: {
        circle: 5, school: "abjuration", execution: "padrão",
        range: "pessoal", target: "você", duration: "cena",
        resistance: null,
      },
      "lanca-ignea-de-aleph": {
        circle: 3, school: "evocation", execution: "padrão",
        range: "médio", target: "1 criatura",
        duration: "instantânea; chamas persistem",
        resistance: "Reflexos parcial",
      },
      legiao: {
        circle: 5, school: "enchantment", execution: "padrão",
        range: "médio", target: "até 10 criaturas na área",
        duration: "sustentada", resistance: "Vontade parcial",
      },
      "leque-cromatico": {
        circle: 1, school: "illusion", execution: "padrão",
        range: "pessoal", area: "cone de 4,5 m", target: null,
        duration: "instantânea; ofuscamento pela cena",
        resistance: "Vontade parcial",
      },
      libertacao: {
        circle: 4, school: "abjuration", execution: "padrão",
        range: "curto", target: "1 criatura", duration: "cena",
        resistance: null,
      },
      "ligacao-telepatica": {
        circle: 2, school: "divination", execution: "padrão",
        range: "toque",
        target: "2 criaturas voluntárias com Inteligência 3 ou maior",
        duration: "1 dia", resistance: null,
      },
      "lendas-e-historias": {
        circle: 3, school: "divination", execution: "padrão",
        range: "toque", target: "1 criatura, objeto ou local",
        duration: "sustentada", resistance: null,
      },
      localizacao: {
        circle: 2, school: "divination", execution: "padrão",
        range: "pessoal", area: "esfera com 90 m de raio",
        target: null, duration: "cena", resistance: null,
      },
      luz: {
        circle: 1, school: "evocation", execution: "padrão",
        range: "curto", target: "1 objeto", duration: "cena",
        resistance: "Vontade anula se o objeto estiver com uma criatura involuntária",
      },
    };

    expect(Object.keys(expected)).toHaveLength(15);
    for (const [id, fields] of Object.entries(expected)) {
      expect(getSpellById(id)).toMatchObject(fields);
    }

    const expectedEnhancementCosts = {
      "globo-de-invulnerabilidade": ["+4 PM", "+9 PM"],
      hipnotismo: ["Truque", "+1 PM", "+2 PM", "+2 PM", "+2 PM", "+5 PM"],
      "imagem-espelhada": ["+2 PM", "+2 PM"],
      imobilizar: ["+1 PM", "+2 PM", "+3 PM"],
      "ilusao-lacerante": ["+3 PM", "+4 PM"],
      invisibilidade: ["+1 PM", "+3 PM", "+3 PM", "+7 PM"],
      invulnerabilidade: ["+5 PM"],
      "lanca-ignea-de-aleph": ["+3 PM", "+4 PM"],
      legiao: ["+1 PM"],
      "leque-cromatico": ["+2 PM", "+2 PM", "+5 PM"],
      libertacao: ["+2 PM", "+2 PM", "+2 PM", "+5 PM", "+5 PM"],
      "ligacao-telepatica": ["+2 PM", "+3 PM"],
      "lendas-e-historias": ["+4 PM"],
      localizacao: ["Truque", "+5 PM"],
      luz: [
        "+1 PM", "+2 PM", "+2 PM", "+0 PM (Apenas Arcanos)",
        "+2 PM (Apenas Arcanos)", "+2 PM (Apenas Divinos)",
        "+5 PM (Apenas Divinos)",
      ],
    };
    for (const [id, costs] of Object.entries(expectedEnhancementCosts)) {
      expect(getSpellById(id).enhancements.map(({ cost }) => cost)).toEqual(costs);
    }

    for (const id of [
      "imobilizar",
      "invulnerabilidade",
      "lendas-e-historias",
      "libertacao",
      "luz",
    ]) {
      expect(
        spells.filter((spell) => spell.id === id).map(({ type }) => type).sort(),
      ).toEqual(["arcane", "divine"]);
    }

    expect(spells.filter(({ name }) => name.startsWith("J"))).toHaveLength(0);
    expect(getSpellById("leque-cromatico").description).toContain(
      "não podem mais ser atordoados por esta magia até o fim da cena",
    );
    expect(getSpellById("ligacao-telepatica").enhancements[1].description).toContain(
      "Requer 3º círculo",
    );
    expect(getSpellById("lendas-e-historias").description).toContain(
      "depende do mestre",
    );
    expect(getSpellById("libertacao").enhancements[3].description).toContain(
      "Muda o alcance para curto",
    );
    expect(getSpellById("luz").enhancements[2].description).toContain(
      "Requer 2º círculo",
    );
  });

  test("confere as magias arcanas das letras D, E e F na v1.3", () => {
    const expected = {
      "deflagracao-de-mana": {
        circle: 5, school: "evocation", execution: "completa", range: "pessoal",
        area: "esfera com 15 m de raio", duration: "instantânea",
        resistance: "Fortitude parcial",
      },
      desejo: {
        circle: 5, school: "transmutation", execution: "completa",
        range: "veja descrição", target: "veja descrição",
        duration: "veja descrição", resistance: "veja descrição",
      },
      "desespero-esmagador": {
        circle: 2, school: "enchantment", execution: "padrão",
        range: "pessoal", area: "cone de 6 m", duration: "instantânea",
        resistance: "Vontade parcial",
      },
      desintegrar: {
        circle: 4, school: "transmutation", execution: "padrão",
        range: "médio", target: "1 criatura ou objeto",
        duration: "instantânea", resistance: "Fortitude parcial",
      },
      "dificultar-deteccao": {
        circle: 3, school: "abjuration", execution: "padrão",
        range: "toque", target: "1 criatura ou objeto", duration: "1 dia",
        resistance: null,
      },
      "disfarce-ilusorio": {
        circle: 1, school: "illusion", execution: "padrão",
        range: "pessoal", target: "você", duration: "cena",
        resistance: "Vontade desacredita",
      },
      "dissipar-magia": {
        circle: 2, school: "abjuration", execution: "padrão",
        range: "médio", area: "esfera com 3 m de raio",
        duration: "instantânea", resistance: "Vontade anula contra item mágico",
      },
      "duplicata-ilusoria": {
        circle: 4, school: "illusion", execution: "padrão",
        range: "médio", effect: "cópia ilusória", duration: "cena",
      },
      enfeiticar: {
        circle: 1, school: "enchantment", execution: "padrão",
        range: "curto", target: "1 humanoide", duration: "cena",
        resistance: "Vontade anula",
      },
      "engenho-de-mana": {
        circle: 5, school: "abjuration", execution: "padrão",
        range: "médio", effect: "disco de energia com 1,5 m de diâmetro",
        duration: "sustentada",
      },
      "enxame-rubro-de-ichabod": {
        circle: 3, school: "conjuration", execution: "padrão",
        range: "médio", effect: "1 enxame Grande, ocupando um quadrado de 3 m",
        duration: "sustentada", resistance: "Reflexos reduz à metade",
      },
      "erupcao-glacial": {
        circle: 3, school: "evocation", execution: "padrão",
        range: "médio", area: "quadrado de 6 m de lado",
        duration: "instantânea; as estacas permanecem pela cena",
        resistance: "Reflexos parcial",
      },
      "esculpir-sons": {
        circle: 2, school: "illusion", execution: "padrão",
        range: "médio", target: "1 criatura ou objeto", duration: "cena",
        resistance: "Vontade anula",
      },
      escuridao: {
        circle: 1, school: "necromancy", execution: "padrão",
        range: "curto", target: "1 objeto", duration: "cena",
      },
      "explosao-caleidoscopica": {
        circle: 4, school: "illusion", execution: "padrão",
        range: "curto", area: "esfera com 6 m de raio",
        duration: "instantânea", resistance: "Fortitude parcial",
      },
      "explosao-de-chamas": {
        circle: 1, school: "evocation", execution: "padrão",
        range: "pessoal", area: "cone de 6 m",
        duration: "instantânea", resistance: "Reflexos reduz à metade",
      },
      "ferver-sangue": {
        circle: 3, school: "necromancy", execution: "padrão",
        range: "curto", target: "1 criatura", duration: "sustentada",
        resistance: "Fortitude parcial",
      },
      "flecha-acida": {
        circle: 2, school: "evocation", execution: "padrão",
        range: "médio", target: "1 criatura ou objeto",
        duration: "instantânea; muco corrosivo persiste", resistance: "Reflexos parcial",
      },
      "forma-eterea": {
        circle: 4, school: "transmutation", execution: "completa",
        range: "pessoal", target: "você", duration: "sustentada",
        resistance: null,
      },
    };

    for (const [id, fields] of Object.entries(expected)) {
      expect(getSpellById(id)).toMatchObject(fields);
    }

    expect(getSpellById("escuridao").description).toContain(
      "objeto de uma criatura involuntária",
    );
    expect(getSpellById("explosao-de-chamas").enhancements[0].cost).toBe(
      "Troque",
    );

    for (const id of ["dissipar-magia", "escuridao"]) {
      expect(
        spells.filter(({ id: spellId }) => spellId === id).map(({ type }) => type).sort(),
      ).toEqual(["arcane", "divine"]);
    }

    const enhancementCosts = {
      "deflagracao-de-mana": ["+1 PM", "+5 PM"],
      "desespero-esmagador": ["+1 PM", "+5 PM", "+2 PM", "+3 PM", "+3 PM"],
      desintegrar: ["+4 PM"],
      "dificultar-deteccao": ["+4 PM", "+4 PM"],
      "disfarce-ilusorio": ["Truque", "+1 PM", "+2 PM", "+2 PM", "+3 PM"],
      "dissipar-magia": ["+12 PM"],
      "duplicata-ilusoria": ["+3 PM"],
      enfeiticar: ["+2 PM", "+5 PM", "+5 PM"],
      "engenho-de-mana": ["+1 PM", "+4 PM"],
      "enxame-rubro-de-ichabod": [
        "+1 PM", "+2 PM", "+2 PM", "+3 PM", "+3 PM", "+4 PM",
      ],
      "erupcao-glacial": ["+3 PM", "+4 PM"],
      "esculpir-sons": ["+2 PM"],
      escuridao: ["+1 PM", "+2 PM", "+2 PM", "+3 PM", "+5 PM"],
      "explosao-de-chamas": ["Troque", "+1 PM", "+1 PM"],
      "ferver-sangue": ["+2 PM", "+9 PM"],
      "flecha-acida": ["+1 PM", "+2 PM", "+2 PM"],
      "forma-eterea": ["+5 PM"],
    };

    for (const [id, costs] of Object.entries(enhancementCosts)) {
      expect(getSpellById(id).enhancements.map(({ cost }) => cost)).toEqual(
        costs,
      );
    }
    expect(getSpellById("desejo").enhancements).toEqual([]);
    expect(getSpellById("explosao-caleidoscopica").enhancements).toEqual([]);
  });

  test("confere as magias da letra C na lista arcana da v1.3", () => {
    expect(getSpellById("campo-antimagia")).toMatchObject({
      circle: 4, school: "abjuration", execution: "padrão", range: "pessoal",
      target: "você", duration: "sustentada", resistance: null,
    });
    expect(getSpellById("campo-antimagia").description).toContain(
      "habilidades mágicas e itens mágicos",
    );
    expect(getSpellById("campo-antimagia").description).toContain(
      "como Dissipar Magia",
    );

    expect(getSpellById("campo-de-forca")).toMatchObject({
      circle: 2, school: "abjuration",
      enhancements: expect.arrayContaining([
        expect.objectContaining({ cost: "+1 PM" }),
        expect.objectContaining({ cost: "+3 PM" }),
        expect.objectContaining({ cost: "+7 PM" }),
        expect.objectContaining({ cost: "+9 PM" }),
      ]),
    });
    expect(getSpellById("camuflagem-ilusoria")).toMatchObject({
      circle: 2, school: "illusion", execution: "padrão", range: "toque",
      target: "1 criatura", duration: "cena",
      enhancements: [
        expect.objectContaining({ cost: "+3 PM" }),
        expect.objectContaining({ cost: "+7 PM" }),
      ],
    });

    const meteorSwarm = getSpellById("chuva-de-meteoros");
    expect(meteorSwarm).toMatchObject({
      circle: 5, school: "conjuration", execution: "completa", range: "longo",
      area: "quadrado com 18 m de lado", duration: "instantânea",
      resistance: "Reflexos parcial", enhancements: [{ cost: "+2 PM" }],
    });
    expect(meteorSwarm.description).toContain("Atletismo (CD da magia)");
    expect(meteorSwarm.description).toContain("camuflagem parcial");

    for (const id of ["compreensao", "conjurar-mortos-vivos"]) {
      expect(
        spells.filter(({ id: spellId }) => spellId === id).map(({ type }) => type).sort(),
      ).toEqual(["arcane", "divine"]);
    }
    expect(getSpellById("compreensao").description).toContain(
      "ouvir os pensamentos de uma criatura tocada",
    );
    expect(getSpellById("compreensao").enhancements[2].description).toContain(
      "O mestre decide se a criatura sabe ou não a informação procurada",
    );
    expect(getSpellById("concentracao-de-combate")).toMatchObject({
      circle: 1, school: "divination", execution: "livre", range: "pessoal",
      target: "você", duration: "1 rodada",
    });

    expect(getSpellById("conjurar-elemental")).toMatchObject({
      circle: 4, school: "conjuration", execution: "completa", range: "médio",
      effect: "parceiro elemental", duration: "sustentada",
    });
    const conjureMonster = getSpellById("conjurar-monstro");
    expect(conjureMonster).toMatchObject({
      circle: 1, school: "conjuration", execution: "completa", range: "curto",
      effect: "1 criatura conjurada", duration: "sustentada",
    });
    expect(conjureMonster.enhancements.map(({ cost }) => cost)).toEqual([
      "+1 PM", "+1 PM", "+1 PM", "+2 PM", "+2 PM", "+2 PM",
      "+4 PM", "+5 PM", "+9 PM", "+9 PM", "+9 PM", "+14 PM",
    ]);
    expect(getSpellById("contato-extraplanar")).toMatchObject({
      circle: 3, school: "divination", execution: "completa", range: "pessoal",
      target: "você", duration: "1 dia",
      enhancements: [
        expect.objectContaining({ cost: "+2 PM" }),
        expect.objectContaining({ cost: "+8 PM" }),
      ],
    });

    expect(getSpellById("controlar-a-gravidade")).toMatchObject({
      circle: 4, school: "transmutation", area: "cubo de 12 m de lado",
      duration: "sustentada",
    });
    expect(getSpellById("controlar-o-tempo")).toMatchObject({
      circle: 5, school: "transmutation", execution: "padrão",
      range: "veja descrição", target: "veja descrição",
      duration: "veja descrição",
    });
    expect(getSpellById("convocacao-instantanea")).toMatchObject({
      circle: 3, school: "conjuration", execution: "padrão",
      range: "ilimitado", duration: "instantânea; com aprimoramento, permanente",
      enhancements: expect.arrayContaining([
        expect.objectContaining({ cost: "+1 PM" }),
        expect.objectContaining({ cost: "+2 PM" }),
      ]),
    });

    expect(getSpellById("cranio-voador-de-vladislav")).toMatchObject({
      circle: 2, school: "necromancy", execution: "padrão", range: "médio",
      target: "1 criatura", duration: "instantânea",
      resistance: "Fortitude parcial",
      enhancements: [
        expect.objectContaining({ cost: "+2 PM" }),
        expect.objectContaining({ cost: "+2 PM" }),
      ],
    });
    expect(getSpellById("cranio-voador-de-vladislav").description).toContain(
      "demais criaturas na área também têm direito ao teste de resistência",
    );
    expect(getSpellById("criar-ilusao")).toMatchObject({
      circle: 1, school: "illusion", execution: "padrão", range: "médio",
      effect: "ilusão de até 4 cubos de 1,5 m", duration: "cena",
      resistance: "Vontade desacredita",
    });

    const expectedEnhancementCosts = {
      "campo-de-forca": ["+1 PM", "+3 PM", "+7 PM", "+7 PM", "+9 PM"],
      "camuflagem-ilusoria": ["+3 PM", "+7 PM"],
      "chuva-de-meteoros": ["+2 PM"],
      compreensao: ["+1 PM", "+2 PM", "+2 PM", "+5 PM"],
      "concentracao-de-combate": ["+2 PM", "+5 PM", "+9 PM", "+14 PM"],
      "conjurar-elemental": ["+5 PM", "+5 PM"],
      "conjurar-monstro": [
        "+1 PM", "+1 PM", "+1 PM", "+2 PM", "+2 PM", "+2 PM",
        "+4 PM", "+5 PM", "+9 PM", "+9 PM", "+9 PM", "+14 PM",
      ],
      "conjurar-mortos-vivos": ["+2 PM", "+3 PM", "+7 PM"],
      "contato-extraplanar": ["+2 PM", "+8 PM"],
      "convocacao-instantanea": ["+1 PM", "+1 PM", "+2 PM", "+2 PM"],
      "cranio-voador-de-vladislav": ["+2 PM", "+2 PM"],
      "criar-ilusao": [
        "+1 PM", "+1 PM", "+1 PM", "+1 PM",
        "+2 PM", "+2 PM", "+2 PM", "+5 PM",
      ],
    };

    for (const [id, costs] of Object.entries(expectedEnhancementCosts)) {
      expect(getSpellById(id).enhancements.map(({ cost }) => cost)).toEqual(
        costs,
      );
    }
  });

  test("confere as magias da letra B na lista arcana da v1.3", () => {
    const elementalBarrage = getSpellById("barragem-elemental-de-vectorius");
    expect(elementalBarrage).toMatchObject({
      circle: 5,
      school: "evocation",
      execution: "padrão",
      range: "longo",
      effect: "4 esferas elementais",
      duration: "instantânea",
      resistance: "Reflexos parcial",
      enhancements: [
        {
          cost: "+5 PM",
          description: "Aumenta em 2d6 o dano de cada esfera.",
        },
        {
          cost: "+5 PM",
          description:
            "Muda o tipo de dano de todas as esferas para essência, mantendo os efeitos adicionais como se o tipo original não tivesse mudado.",
        },
      ],
    });
    expect(elementalBarrage.description).toContain(
      "mirar cada esfera em uma criatura ou ponto diferente",
    );

    const fireball = getSpellById("bola-de-fogo");
    expect(fireball).toMatchObject({
      circle: 2,
      school: "evocation",
      execution: "padrão",
      range: "médio",
      area: "esfera com 6 m de raio",
      duration: "instantânea",
      resistance: "Reflexos reduz à metade",
    });
    expect(fireball.enhancements.map(({ cost }) => cost)).toEqual([
      "+2 PM",
      "+2 PM",
      "+3 PM",
    ]);
    expect(fireball.description).toContain(
      "6d6 de dano de fogo a todas as criaturas e objetos livres na área",
    );

    const blackHoleEntries = spells.filter(
      ({ id }) => id === "buraco-negro",
    );
    expect(blackHoleEntries.map(({ type }) => type).sort()).toEqual([
      "arcane",
      "divine",
    ]);
    expect(blackHoleEntries[0]).toMatchObject({
      circle: 5,
      school: "conjuration",
      execution: "completa",
      range: "longo",
      effect: "buraco negro",
      duration: "3 rodadas",
      resistance: "Fortitude parcial",
      enhancements: [
        {
          cost: "+5 PM",
          description: "Você não é afetado pelo buraco negro.",
        },
      ],
    });
    expect(blackHoleEntries[0].description).toContain(
      "são sugadas, desaparecendo para sempre",
    );
  });

  test("classifica corretamente as magias arcanas da letra A na v1.3", () => {
    expect(getSpellById("alterar-memoria")).toMatchObject({
      circle: 4,
      school: "enchantment",
    });
    expect(getSpellById("animar-objetos")).toMatchObject({
      circle: 4,
      school: "transmutation",
    });
    expect(getSpellById("assassino-fantasmagorico")).toMatchObject({
      circle: 4,
      school: "necromancy",
    });

    const magicWeaponEntries = spells.filter(
      ({ id }) => id === "arma-magica",
    );
    expect(magicWeaponEntries.map(({ type }) => type).sort()).toEqual([
      "arcane",
      "divine",
    ]);
    expect(magicWeaponEntries[0].description).toContain(
      "bônus que conta como um encanto",
    );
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
      "+4 nos três atributos físicos",
    );
    expect(divineBody.enhancements[2].description).toContain(
      "+8 no atributo escolhido",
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

  describe("auditoria das magias arcanas da impressão v1.3", () => {
    test("mantém Hipnotismo com o aprimoramento de +5 PM", () => {
      const hypnotism = getSpellById("hipnotismo");

      expect(hypnotism.enhancements).toContainEqual({
        cost: "+5 PM",
        description:
          "Também afeta construtos, espíritos, monstros e mortos-vivos na área. Requer 3º círculo.",
      });
    });

    test("não mantém o registro órfão telecinese", () => {
      expect(getSpellById("telecinese")).toBeUndefined();
      expect(getSpellById("telecinesia")).toBeDefined();
    });

    test("descreve o surgimento e o movimento do Assassino Fantasmagórico", () => {
      const spell = getSpellById("assassino-fantasmagorico");

      expect(spell.description).toContain("o espectro surge adjacente a você");
      expect(spell.description).toContain("sempre no fim do seu turno");
    });

    test("descreve as tentativas de fuga do Buraco Negro", () => {
      const spell = getSpellById("buraco-negro");

      expect(spell.description).toContain("podem escapar se arrastando");
      expect(spell.description).toContain("podem gastar outra para tentar novamente");
    });

    test("descreve a queda, o aprisionamento e a fuga em Chuva de Meteoros", () => {
      const spell = getSpellById("chuva-de-meteoros");

      expect(spell.description).toContain("ficam caídas e presas sob os escombros");
      expect(spell.description).toContain(
        "Uma criatura agarrada pode escapar gastando uma ação padrão",
      );
    });

    test("permite ordenar os esqueletos de Conjurar Mortos-Vivos a atacar", () => {
      const spell = getSpellById("conjurar-mortos-vivos");

      expect(spell.description).toContain(
        "uma ação padrão para fazê-los causar dano a criaturas adjacentes",
      );
    });

    test("inclui a alternância de visibilidade em Forma Etérea", () => {
      const spell = getSpellById("forma-eterea");

      expect(spell.description).toContain(
        "pode alternar entre visível e invisível como ação livre",
      );
    });

    test("permite entrar e sair do Globo de Invulnerabilidade", () => {
      const spell = getSpellById("globo-de-invulnerabilidade");

      expect(spell.description).toContain("pode entrar ou sair livremente");
    });

    test("usa o teste de Vontade do conjurador em Dificultar Detecção", () => {
      const spell = getSpellById("dificultar-deteccao");

      expect(spell.description).toContain("deve fazer um teste de Vontade");
      expect(spell.description).not.toContain("teste de Vontade do alvo");
    });

    test("não exige 4º círculo no aprimoramento de +9 PM de Âncora Dimensional", () => {
      const spell = getSpellById("ancora-dimensional");
      const enhancement = spell.enhancements.find(
        (item) => item.cost === "+9 PM",
      );

      expect(enhancement.description).not.toContain("Requer 4º círculo");
    });
  });


  describe("auditoria complementar de campos e efeitos arcanos", () => {
    test("mantém o alcance curto e a ausência de resistência em Âncora Dimensional", () => {
      const spell = getSpellById("ancora-dimensional");

      expect(spell).toMatchObject({
        range: "curto",
        target: "1 criatura ou objeto",
        duration: "cena",
        resistance: null,
      });
    });

    test("descreve a ação completa e o dano ao bloco de gelo em Raio Polar", () => {
      const spell = getSpellById("raio-polar");

      expect(spell.description).toContain(
        "pode gastar uma ação completa para fazer um teste de Atletismo",
      );
      expect(spell.description).toContain(
        "cada vez que passar no teste, causa 10 pontos de dano ao bloco",
      );
    });
  });

});
