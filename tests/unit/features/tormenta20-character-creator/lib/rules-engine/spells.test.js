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
