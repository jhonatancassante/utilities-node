import { parseDiceFormula } from "@/features/character-sheet/lib/rules/dice.ts";
import { spells } from "@/features/character-sheet/lib/rules/data/spells/index.ts";
import type { AttributeModifiers } from "@/features/character-sheet/lib/rules/data/attributes.ts";
import { calculateAttack } from "@/features/character-sheet/lib/rules/attacks.ts";
import { buildSheetView } from "@/features/character-sheet/lib/sheet-view.ts";
import {
  buildAttacks,
  describeAttackOption,
  getLastingEffects,
  getSkillEffects,
  raiseAttributes,
  buildSpellCasting,
  buildTableContext,
  buildWildShape,
  describeWildShape,
  getSpellTests,
  getTestBoosts,
  getWildShapeTiers,
  parseSpellEnhancement,
  summarizeSpell,
  type SpellChoices,
  type TableContext,
} from "@/features/character-sheet/lib/table-tools.ts";
import { makeSheetCharacter } from "@/tests/fixtures/sheet-character.ts";

const makeContext = (overrides: Partial<TableContext> = {}): TableContext => {
  const character = makeSheetCharacter();

  return {
    ...buildTableContext(character, buildSheetView(character)),
    ...overrides,
  };
};
const choices: SpellChoices = {
  counts: {},
  toggled: {},
  catalystId: "",
  roll: 0,
  ritual: false,
  hasFocus: true,
  concentration: "none",
  damage: 0,
};
const castAs = (
  spellId: string,
  level: number,
  overrides: Partial<TableContext> = {},
) =>
  buildSpellCasting(
    makeContext({
      characterLevel: level,
      classLevels: { arcanist: level },
      attributes: { intelligence: 4 },
      ...overrides,
    }),
    { spellId, groupId: "arcanist" },
  )!;
const optionId = (
  casting: ReturnType<typeof castAs>,
  test: (description: string) => boolean,
) => casting.options.find(({ description }) => test(description))!.id;

describe("features/character-sheet/lib/table-tools.ts", () => {
  describe(".buildAttacks()", () => {
    test("Com as armas do inventário e o ataque desarmado", () => {
      const attacks = buildAttacks(makeContext());

      expect(attacks.map(({ name }) => name)).toEqual([
        "Adaga",
        "Ataque desarmado",
      ]);
      // Adaga também pode ser arremessada.
      expect(attacks[0]!.modes).toEqual(["melee", "ranged"]);
    });

    test("Com o dano desarmado do lutador", () => {
      const attack = buildAttacks(
        makeContext({ features: ["brawl-1d6", "brawl-1d8"] }),
      ).at(-1)!;

      expect(calculateAttack({ ...attack.input, mode: "melee" }).damage).toBe(
        "1d8",
      );
    });
  });

  describe(".parseSpellEnhancement()", () => {
    test("Aumento de dano se repete e soma os dados", () => {
      expect(
        parseSpellEnhancement(
          { cost: "+2 PM", description: "Aumenta o dano em 2d6." },
          0,
        ),
      ).toMatchObject({ mana: 2, repeatable: true, extraDice: "2d6" });
    });

    test("Mudança para um valor fixo não se repete", () => {
      expect(
        parseSpellEnhancement(
          {
            cost: "+3 PM",
            description:
              "Muda o alcance para médio e a duração para cena. Requer 3º círculo.",
          },
          0,
        ),
      ).toMatchObject({
        repeatable: false,
        minimumCircle: 3,
        changes: ["alcance", "duração"],
      });
    });
  });

  describe(".buildSpellCasting()", () => {
    test("CD: 10 + metade do nível + atributo-chave", () => {
      expect(castAs("bola-de-fogo", 5)).toMatchObject({
        attribute: "intelligence",
        resistanceDifficulty: 16,
        casterLevel: 5,
        rolls: [{ dice: "6d6" }],
      });
    });

    test("Todas as magias abrem com dados que se pode rolar", () => {
      for (const { id } of spells) {
        const casting = castAs(id, 20);
        const counts = Object.fromEntries(
          casting.options
            .filter(({ trick }) => !trick)
            .map((option) => [option.id, 1]),
        );
        const { dice } = summarizeSpell(casting, { ...choices, counts });

        expect(casting.spell.id).toBe(id);
        expect(!dice || Boolean(parseDiceFormula(dice))).toBe(true);
      }
    });
  });

  describe(".summarizeSpell()", () => {
    test("Bola de Fogo com dois aumentos de dano", () => {
      const casting = castAs("bola-de-fogo", 7);
      const id = optionId(casting, (text) => text.startsWith("Aumenta o dano"));

      expect(
        summarizeSpell(casting, { ...choices, counts: { [id]: 2 } }),
      ).toMatchObject({
        mana: 7,
        manaLimit: 7,
        errors: [],
        dice: "10d6",
      });
      expect(
        summarizeSpell(casting, { ...choices, counts: { [id]: 3 } }).errors,
      ).toEqual(["O limite de PM por magia é 7."]);
    });

    test("Foco em Magia vale só para a magia escolhida, se acumula e para em 1 PM", () => {
      const cost = (spellId: string, focus = ["bola-de-fogo", spellId]) =>
        summarizeSpell(
          castAs(spellId, 5, {
            abilities: ["foco-em-magia"],
            repeatedSpellIds: ["bola-de-fogo", "explosao-de-chamas"],
            focusSpellsOf: () => focus,
          }),
          choices,
        ).mana;

      expect(cost("bola-de-fogo")).toBe(1);
      expect(cost("explosao-de-chamas")).toBe(1);
      expect(cost("bola-de-fogo", ["explosao-de-chamas"])).toBe(2);
    });

    test("Sem a magia escolhida, o Foco só desconta se o jogador ligar", () => {
      const casting = castAs("bola-de-fogo", 5, {
        abilities: ["foco-em-magia"],
      });

      expect(summarizeSpell(casting, choices).mana).toBe(3);
      expect(
        summarizeSpell(casting, {
          ...choices,
          toggled: { "foco-em-magia": true },
        }).mana,
      ).toBe(2);
    });

    test("Itens em uso entram sozinhos, e só um esotérico por vez", () => {
      const holding = (...ids: string[]) =>
        castAs("bola-de-fogo", 5, {
          equipment: {
            items: ids.map((id) => ({
              type: "item",
              id,
              quantity: 1,
              inUse: true,
            })),
          } as unknown as TableContext["equipment"],
        });

      expect(summarizeSpell(holding(), choices)).toMatchObject({
        difficulty: 16,
        manaLimit: 5,
      });
      expect(
        summarizeSpell(holding("arcane-wand", "arcane-staff"), choices),
      ).toMatchObject({ difficulty: 17, manaLimit: 6 });
    });

    test("Catalisador: Baga-de-fogo soma 1d6 e Essência Abissal vira d8", () => {
      const casting = castAs("bola-de-fogo", 5, {
        equipment: {
          items: ["fire-berry", "abyssal-essence", "sequin"].map((id) => ({
            type: "item",
            id,
            quantity: 1,
          })),
        } as unknown as TableContext["equipment"],
      });

      expect(casting.catalysts.map(({ id }) => id)).toEqual([
        "fire-berry",
        "abyssal-essence",
      ]);
      expect(
        summarizeSpell(casting, { ...choices, catalystId: "fire-berry" }).dice,
      ).toBe("7d6");
      expect(
        summarizeSpell(casting, { ...choices, catalystId: "abyssal-essence" })
          .dice,
      ).toBe("6d8");
    });

    test("Linhagem dracônica: –1 PM e +1 por dado do elemento", () => {
      const casting = castAs("bola-de-fogo", 5, {
        abilities: ["improved-heritage"],
        classChoices: {
          arcanist: {
            magicPath: "sorcerer",
            bloodlineId: "draconic",
            bloodlineChoices: { damageType: "fire" },
          },
        },
      });

      expect(summarizeSpell(casting, choices)).toMatchObject({
        mana: 2,
        dice: "6d6+6",
      });
    });

    test("Aprimoramentos que trocam ou somam dados", () => {
      const roll = (spellId: string, text: string) => {
        const casting = castAs(spellId, 20);
        const id = optionId(casting, (description) =>
          description.startsWith(text),
        );

        return summarizeSpell(casting, { ...choices, counts: { [id]: 1 } })
          .dice;
      };

      expect(roll("erupcao-glacial", "Aumenta em 2d6")).toBe("12d6");
      expect(roll("acoite-flamejante", "Muda o dano para 6d6")).toBe("6d6");
      expect(roll("desintegrar", "Aumenta o dano total")).toBe("12d12");
      expect(roll("nevoa", "A nuvem fica esverdeada")).toBe("2d4");
    });

    test("Usurpador rola Enganação contra 15 + o custo", () => {
      const context = makeContext({
        characterLevel: 5,
        classLevels: { usurper: 5 },
        attributes: { charisma: 3 },
        skillScores: { deception: 9 },
        equipmentLoad: { armorPenalty: 2 } as TableContext["equipmentLoad"],
      });
      const casting = buildSpellCasting(context, {
        spellId: "curar-ferimentos",
        groupId: "usurper",
      })!;

      expect(getSpellTests(casting, summarizeSpell(casting, choices))).toEqual([
        {
          skill: "Enganação",
          reason: "para usurpar a magia",
          bonus: 7,
          difficulty: 16,
        },
      ]);
    });

    test("Truque não gasta PM, troca os dados e não aceita aprimoramento", () => {
      const casting = castAs("curar-ferimentos", 5);
      const trick = casting.options.find((option) => option.trick)!.id;
      const heal = optionId(casting, (text) =>
        text.startsWith("Aumenta a cura"),
      );

      expect(
        summarizeSpell(casting, { ...choices, counts: { [trick]: 1 } }),
      ).toMatchObject({ mana: 0, errors: [], dice: "1d8" });
      expect(
        summarizeSpell(casting, {
          ...choices,
          counts: { [trick]: 1, [heal]: 1 },
        }).errors,
      ).toEqual([
        "Truques não podem ser combinados com outros aprimoramentos.",
      ]);
    });

    test("Armadura pede Misticismo, menos com Magia Discreta", () => {
      const casting = {
        ...castAs("bola-de-fogo", 5, { powerIds: ["magia-discreta"] }),
        armorCategory: "heavy" as const,
      };

      expect(summarizeSpell(casting, choices).armorCheckDifficulty).toBe(23);
      expect(
        summarizeSpell(casting, {
          ...choices,
          counts: { "magia-discreta": 1 },
        }),
      ).toMatchObject({ mana: 5, armorCheckDifficulty: null });
    });
  });

  describe(".getTestBoosts()", () => {
    test("Só com a habilidade, e quase nenhuma em testes de ataque", () => {
      const context = makeContext({
        characterLevel: 7,
        attributes: { charisma: 3 },
        abilities: ["audacity", "inspiration-2"],
        specialistSkillIds: ["stealth"],
      });
      const boosts = (skillId: string) =>
        getTestBoosts(context, skillId).map(({ id, value, mana }) => [
          id,
          value,
          mana,
        ]);

      expect(boosts("stealth")).toEqual([
        ["expertise", 4, 1],
        ["audacity", 3, 2],
      ]);
      expect(boosts("fight")).toEqual([]);
      expect(getTestBoosts(makeContext({ abilities: [] }), "fight")).toEqual(
        [],
      );
    });
  });

  describe(".getLastingEffects()", () => {
    const activate = (context: TableContext, ...ids: string[]) =>
      getLastingEffects(buildAttacks(context), ids).filter(({ id }) =>
        ids.includes(id),
      );

    test("Cada efeito aparece uma vez, só para quem tem a habilidade", () => {
      const ids = (abilities: string[]) =>
        getLastingEffects(buildAttacks(makeContext({ abilities })), [])
          .filter(({ lasts }) => lasts)
          .map(({ id }) => id);

      expect(ids([])).toEqual([]);
      expect(ids(["rage-2", "torcida"])).toEqual(["rage", "torcida"]);
      expect(ids(["holy-aura", "avenging-aura"])).toEqual(["holy-aura"]);
    });

    test("A Aura Sagrada soma Carisma nas resistências e cura por turno", () => {
      const context = makeContext({
        attributes: { charisma: 3 },
        abilities: ["holy-aura", "healing-aura", "avenging-aura"],
      });
      const effects = activate(context, "holy-aura", "avenging-aura");
      const aura = effects.find(({ id }) => id === "holy-aura")!;

      expect(effects).toHaveLength(2);
      expect(aura).toMatchObject({
        mana: 1,
        sustained: true,
        effect: { turnHitPoints: 8 },
      });
      expect(describeAttackOption(aura)).toBe(
        "+3 em Fortitude, Reflexos e Vontade, 8 PV por turno, 1 PM ao ligar e 1 PM por turno",
      );
      expect(getSkillEffects(context, effects, "will")).toEqual([
        { label: "Aura Sagrada", value: 3 },
      ]);
      expect(getSkillEffects(context, effects, "stealth")).toEqual([]);
    });

    test("Bônus por atributo, em tudo e fora dos testes de ataque", () => {
      const context = makeContext({
        abilities: ["torcida", "coro-sibilante", "cancioneiro-da-esperanca"],
      });
      const effects = activate(context, ...context.abilities);
      const total = (skillId: string) =>
        getSkillEffects(context, effects, skillId).reduce(
          (sum, { value }) => sum + value,
          0,
        );

      expect(["fight", "stealth", "diplomacy"].map(total)).toEqual([2, 4, 6]);
    });

    test("Atributo aumentado muda as perícias dele e o ataque", () => {
      const context = makeContext({ abilities: ["poder-oculto"] });
      const raised = raiseAttributes(
        context,
        activate(context, "poder-oculto-forca"),
      );
      const unarmed = (table: TableContext) =>
        calculateAttack({
          ...buildAttacks(table).at(-1)!.input,
          mode: "melee",
        });

      expect(raised.attributes.strength).toBe(
        (context.attributes.strength || 0) + 2,
      );
      expect(raised.skillScores.athletics).toBe(
        context.skillScores.athletics! + 2,
      );
      expect(raised.skillScores.stealth).toBe(context.skillScores.stealth);
      expect(unarmed(raised).attack).toBe(unarmed(context).attack + 2);
      expect(unarmed(raised).damageBonus).toBe(
        unarmed(context).damageBonus + 2,
      );
    });
  });

  describe(".buildWildShape()", () => {
    const druid = () =>
      makeContext({
        powerIds: ["wild-shape", "improved-wild-shape"],
        attributes: { strength: 2, dexterity: 1 } as AttributeModifiers,
        skillAttributes: { fight: "strength" },
        skillScores: { fight: 6 },
      });

    test("Só os patamares que o personagem aprendeu", () => {
      expect(getWildShapeTiers(druid()).map(({ id }) => id)).toEqual([
        "basic",
        "improved",
      ]);
      expect(getWildShapeTiers(makeContext())).toEqual([]);
    });

    test("Feroz aprimorada: Força +5, Defesa +4 e arma 2d6", () => {
      const shape = buildWildShape(druid(), {
        formId: "ferocious",
        tier: "improved",
      });

      expect(describeWildShape(shape)).toEqual(
        expect.arrayContaining([
          ["Força", "+5 (fica +7)"],
          ["Defesa", "+4"],
          ["Arma natural", "2d6, crítico 20/x2"],
          ["Tamanho", "Grande"],
          ["Furtividade", "-2"],
        ]),
      );
      expect(
        calculateAttack({ ...shape.attack!.input, mode: "melee" }),
      ).toMatchObject({ attack: 11, damage: "2d6", damageBonus: 7 });
    });

    test("Ágil mantém o crítico 19 em todos os patamares", () => {
      for (const tier of ["basic", "improved", "superior"] as const) {
        expect(
          buildWildShape(druid(), { formId: "agile", tier }).rules,
        ).toMatchObject({ threatRange: 19, dualAttackPenalty: -2 });
      }
    });

    test("Sorrateira aprimorada não tem arma natural", () => {
      expect(
        buildWildShape(druid(), { formId: "sneaky", tier: "improved" }).attack,
      ).toBeNull();
    });
  });
});
