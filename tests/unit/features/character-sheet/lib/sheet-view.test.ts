import { getOriginEffects } from "@/features/character-sheet/lib/rules/origin-effects.ts";
import { getGrantedSpells } from "@/features/character-sheet/lib/rules/granted-spells.ts";
import { collectTrainerBuild } from "@/features/character-sheet/lib/rules/trainer.ts";
import {
  buildPartnerGroups,
  buildDefenseBreakdown,
  buildEquipmentList,
  buildKnownSpells,
  buildMovementRows,
  buildPowerGroups,
  buildSheetView,
  getCharacterMoney,
  getLevelExperience,
  getPowerDescription,
  metersToSquares,
  needsInitialMoneyRoll,
  buildDefenseTraits,
} from "@/features/character-sheet/lib/sheet-view.ts";
import { makeSheetCharacter } from "@/tests/fixtures/sheet-character.ts";
import type {
  DraftEquipment,
  EquipmentEntry,
} from "@/features/character-sheet/lib/rules/creation-draft.ts";
import type { Movement } from "@/features/character-sheet/lib/rules/calculations.ts";
import type { InitialMoneyState } from "@/features/character-sheet/lib/character-file.ts";

describe("features/character-sheet/lib/sheet-view.ts", () => {
  describe(".metersToSquares()", () => {
    test("Com metros inteiros e fracionados", () => {
      expect(metersToSquares(9)).toBe(6);
      expect(metersToSquares(4.5)).toBe(3);
    });
  });

  describe(".buildMovementRows()", () => {
    test("Com todos os deslocamentos e sem nenhum", () => {
      expect(
        buildMovementRows({
          land: 9,
          climbing: 9,
          swimming: 6,
          flight: { movement: 12 },
        } as Movement).map(({ label, meters }) => [label, meters]),
      ).toEqual([
        ["Terrestre", 9],
        ["Escalada", 9],
        ["Natação", 6],
        ["Voo", 12],
      ]);
      expect(buildMovementRows(null)).toEqual([]);
    });
  });

  describe(".buildDefenseBreakdown()", () => {
    test("Com armadura, escudo e outros bônus, e sem Defesa calculada", () => {
      expect(
        buildDefenseBreakdown({
          defense: 19,
          equipmentLoad: { armorDefense: 5, shieldDefense: 1, armorPenalty: 2 },
        }),
      ).toEqual({
        total: 19,
        base: 10,
        armor: 5,
        shield: 1,
        other: 3,
        armorPenalty: 2,
      });
      expect(buildDefenseBreakdown({ defense: null })).toBeNull();
    });
  });

  describe(".buildEquipmentList()", () => {
    test("Com armadura, escudo e item personalizado", () => {
      const list = buildEquipmentList(
        {
          armorId: "leather-armor",
          shieldId: "light-shield",
          items: [
            { type: "custom", name: "Corda", quantity: 2 } as EquipmentEntry,
          ],
        },
        { carriedSpaces: 4, carryingCapacity: 10, overloaded: false },
      );

      expect(list.armorName).toBe("Armadura de couro");
      expect(list.shieldName).toBe("Escudo leve");
      expect(list.items).toEqual([{ name: "Corda", quantity: 2 }]);
      expect(list.carryingCapacity).toBe(10);
    });

    test("Com itens de vários tipos, agrupa por tipo com os detalhes", () => {
      const list = buildEquipmentList(
        {
          armorId: "leather-armor",
          items: [
            { type: "weapon", id: "dagger", quantity: 1 },
            { type: "custom", name: "Corda", quantity: 2 } as EquipmentEntry,
            { type: "item", id: "backpack", quantity: 1 },
          ],
        },
        {},
      );
      const byId = Object.fromEntries(list.groups.map((g) => [g.id, g]));

      expect(list.groups.map(({ label }) => label)).toEqual([
        "Armas",
        "Armaduras e escudos",
        "Itens",
        "Outros itens",
      ]);
      expect(byId.armor!.entries[0]!.details).toContain(
        "Penalidade de armadura 0",
      );
      // A mochila não ocupa espaço, mas tem preço.
      expect(byId.item!.entries[0]!.details).toEqual(["T$ 2"]);
      expect(byId.weapon!.entries[0]!.details).toEqual(
        expect.arrayContaining(["Dano 1d4", "Crítico 19"]),
      );
      expect(byId.armor!.entries[0]).toMatchObject({ worn: true });
      expect(byId.custom!.entries[0]).toMatchObject({
        name: "Corda",
        quantity: 2,
      });
    });

    test("Com arma sem proficiência, avisa a penalidade só nela", () => {
      const equipment: Partial<DraftEquipment> = {
        armorId: "",
        shieldId: "",
        items: [
          { type: "weapon", id: "longsword", quantity: 1 },
          { type: "weapon", id: "dagger", quantity: 1 },
        ],
      };
      const list = buildEquipmentList(equipment, {
        unproficientWeaponIds: ["longsword"],
      });
      const [longsword, dagger] = list.groups[0]!.entries;

      expect(longsword!.description).toContain(
        "Sem proficiência: -5 nos testes de ataque.",
      );
      expect(dagger!.description).not.toContain("Sem proficiência");
    });

    test("Com bônus de origem anotados na arma", () => {
      const equipment: Partial<DraftEquipment> = {
        armorId: "",
        shieldId: "",
        items: [{ type: "weapon", id: "warhammer", quantity: 1 }],
      };
      const list = buildEquipmentList(
        equipment,
        {},
        {
          originEffects: getOriginEffects("anao-de-armas"),
          classProficiencies: ["martial-weapons"],
        },
      );

      expect(list.groups[0]!.entries[0]!.description).toContain(
        "Dano +2 (origem).",
      );
    });
  });

  describe(".buildSheetView()", () => {
    test("Machado de Pedra mostra o +1 nas armas da classe e a penalidade nas outras", () => {
      const sheet = buildSheetView(
        makeSheetCharacter({
          classId: "stone-axe",
          equipment: {
            armorId: "",
            shieldId: "",
            items: [
              { type: "weapon", id: "club", quantity: 1 },
              { type: "weapon", id: "mace", quantity: 1 },
            ],
          },
        }),
      );
      const [club, mace] = sheet.equipment.groups[0]!.entries.map(
        ({ description }) => description,
      );

      expect(sheet.proficiencies).toEqual(["shields", "stone-axe-weapons"]);
      expect(club).toContain("Machado de Pedra: +1");
      expect(club).not.toContain("Sem proficiência");
      expect(mace).toContain("Sem proficiência: -5");
      expect(mace).not.toContain("Machado de Pedra: +1");
    });

    test("Em multiclasse, só a primeira classe concede proficiências", () => {
      const sheet = buildSheetView(
        makeSheetCharacter({
          progressionSummary: {
            classLevels: { arcanist: 1, warrior: 1 },
            proficiencies: [],
          },
        }),
      );

      expect(sheet.proficiencies).toEqual(["simple-weapons", "light-armor"]);
    });
  });

  describe(".buildSheetView() com Treinador", () => {
    const tricksOf = (...tricks: { id?: string; option?: string }[]) => {
      const trainerBuild = collectTrainerBuild([
        {
          classId: "trainer",
          featureChoices: {
            companion: { type: "animal", size: "medium", tricks },
          },
        },
      ]);

      return buildSheetView(
        makeSheetCharacter({
          progressionSummary: {
            classLevels: { arcanist: 1, trainer: 1 },
            trainerBuild,
          },
        }),
      ).trainer.companions[0]!;
    };

    test("Com o segundo truque ainda vazio, mostra só o escolhido", () => {
      expect(tricksOf({ id: "fierce" }, {}).tricks.map(({ id }) => id)).toEqual(
        ["fierce-0"],
      );
    });

    test("Com só um dos atributos do Condicionamento Especial", () => {
      const companion = tricksOf(
        { id: "conditioning", option: "strength|" },
        {},
      );

      expect(JSON.stringify(companion)).not.toMatch(/undefined|NaN/);
    });
  });

  describe(".buildSheetView() sem atributos válidos", () => {
    test("Com poder concedido que lê os atributos, não quebra", () => {
      const character = makeSheetCharacter({
        deityId: "allihanna",
        deityPowers: ["compreender-os-ermos"],
      });
      character.validation.attributes = null;

      expect(() => buildSheetView(character)).not.toThrow();
    });

    test("Com magia concedida pela raça, mostra a magia", () => {
      const character = makeSheetCharacter({
        raceId: "dahllan",
        flexibleAttributes: [],
      });
      character.validation.attributes = null;

      expect(
        buildSheetView(character).spells.map(({ label }) => label),
      ).toContain("Magias concedidas (Dahllan)");
    });
  });

  describe(".buildPowerGroups()", () => {
    test("Com habilidades de raça e de classe e poder repetido", () => {
      const groups = buildPowerGroups({
        raceId: "human",
        raceSelections: {},
        classId: "warrior",
        classFeaturesByLevel: [
          { classId: "warrior", features: ["special-attack-4"] },
        ],
        selectedPowerIds: ["acuidade-com-arma", "acuidade-com-arma"],
        powerChoices: [],
      });

      expect(groups.racial.length).toBeGreaterThan(0);
      expect(groups.racial[0]!.description).toBeTruthy();
      expect(groups.classFeatures).toHaveLength(1);
      expect(groups.powers).toEqual([
        expect.objectContaining({
          name: "Acuidade com Arma (2x)",
          description: getPowerDescription("acuidade-com-arma"),
        }),
      ]);
    });

    test("Truque Mágico do Ladino não se mistura com o Truque de Mágica da origem", () => {
      const groups = buildPowerGroups({
        raceId: "human",
        raceSelections: {},
        classId: "rogue",
        classFeaturesByLevel: [],
        selectedPowerIds: ["magic-trick"],
        powerChoices: [{ type: "class", id: "magic-trick", classId: "rogue" }],
      });

      expect(groups.classFeatures).toEqual([
        expect.objectContaining({ name: "Truque Mágico" }),
      ]);
      expect(groups.powers).toEqual([
        expect.objectContaining({
          name: "Truque de Mágica",
          description: getPowerDescription("magic-trick"),
        }),
      ]);
      expect(groups.classFeatures[0]!.description).not.toBe(
        groups.powers[0]!.description,
      );
    });
  });

  describe(".buildKnownSpells()", () => {
    test("Com magia desconhecida", () => {
      expect(buildKnownSpells({ arcanist: ["nao-existe"] })).toEqual([]);
    });

    test("Com magias de vários círculos, ordena por círculo e nome", () => {
      const [group] = buildKnownSpells({
        arcanist: ["bola-de-fogo", "luz", "alarme"],
      });

      expect(group!.className).toBe("Arcanista");
      expect(group!.spells.map(({ id }) => id)).toEqual([
        "alarme",
        "luz",
        "bola-de-fogo",
      ]);
    });

    test("Com magias concedidas em grupo próprio, com atributo e CD", () => {
      const groups = buildKnownSpells(
        {},
        {
          granted: getGrantedSpells({ raceId: "dahllan" }),
          attributes: { wisdom: 3 },
          level: 1,
        },
      );

      expect(groups).toHaveLength(1);
      expect(groups[0]!.label).toBe("Magias concedidas (Dahllan)");
      expect(groups[0]!.spells[0]!.description).toMatch(/Sabedoria \(CD 13\)/);
    });
  });

  describe(".buildSheetView() experience", () => {
    test("A guardada, ou a do nível quando ela é menor", () => {
      const experienceOf = (experience: number, level: number) => {
        const character = makeSheetCharacter();

        return buildSheetView({
          ...character,
          draft: { ...character.draft, experience },
          view: { ...character.view, summaryLevel: level },
        }).experience;
      };

      expect(experienceOf(0, 1)).toBe(0);
      expect(experienceOf(900, 1)).toBe(900);
      expect(experienceOf(900, 2)).toBe(1000);
      expect(experienceOf(1100, 2)).toBe(1100);
    });
  });

  describe(".getLevelExperience()", () => {
    test("Com nível dentro e fora da tabela", () => {
      expect(getLevelExperience(2)).toBe(1000);
      expect(getLevelExperience(21)).toBeUndefined();
      // @ts-expect-error a tela pode chamar antes de haver nível
      expect(getLevelExperience(undefined)).toBeUndefined();
    });
  });

  describe(".getCharacterMoney()", () => {
    test("Sem dinheiro definido", () => {
      expect(
        getCharacterMoney({ initialMoney: null, originMoneyBonus: 0 }),
      ).toBe(null);
      expect(getCharacterMoney()).toBe(null);
    });

    test("Com saldo inicial e bônus da origem", () => {
      expect(
        getCharacterMoney({ initialMoney: 80, originMoneyBonus: 15 }),
      ).toBe(95);
      expect(getCharacterMoney({ initialMoney: 0, originMoneyBonus: 0 })).toBe(
        0,
      );
    });

    test("Só com o bônus da origem", () => {
      expect(
        getCharacterMoney({ initialMoney: null, originMoneyBonus: 12 }),
      ).toBe(12);
    });
  });

  describe(".needsInitialMoneyRoll()", () => {
    test("No 1º nível sem saldo rolado pede a rolagem", () => {
      expect(
        needsInitialMoneyRoll({
          progressionSummary: { characterLevel: 1 },
          initialMoneyState: null,
        }),
      ).toBe(true);
    });

    test("No 1º nível com saldo rolado não pede", () => {
      expect(
        needsInitialMoneyRoll({
          progressionSummary: { characterLevel: 1 },
          initialMoneyState: { level: 1, value: 12 } as InitialMoneyState,
        }),
      ).toBe(false);
    });

    test("Acima do 1º nível não pede (vale a Tabela 3-1)", () => {
      expect(
        needsInitialMoneyRoll({
          progressionSummary: { characterLevel: 3 },
          initialMoneyState: null,
        }),
      ).toBe(false);
    });
  });

  describe(".buildPartnerGroups()", () => {
    test("Com parceiro, montaria e entradas inválidas", () => {
      const groups = buildPartnerGroups([
        { id: "adepto", level: "veteran", skills: [] },
        { id: "cavalo", level: "beginner", mounted: false },
        { id: "inexistente", level: "beginner" },
        { id: "adepto", level: "mestre-invalido" },
      ]);

      expect(groups.partners).toHaveLength(1);
      expect(groups.mounts).toHaveLength(1);
      expect(groups.partners[0]!.badge).toBe("Veterano");
      expect(groups.partners[0]!.description).toMatch(/Veterano:/);
      expect(groups.partners[0]!.description).not.toMatch(/Mestre:/);
      expect(groups.mounts[0]!.details.join(" ")).toMatch(/Desmontado/);
      expect(buildPartnerGroups(undefined)).toEqual({
        partners: [],
        mounts: [],
      });
    });
  });

  describe(".buildDefenseTraits()", () => {
    test("Com efeitos de origem e de equipamento somados", () => {
      const lines = buildDefenseTraits({
        equipmentLoad: {
          wearingHeavyArmor: false,
          combatEffects: { magicResistance: 2, damageReduction: 1 },
        },
        originEffects: getOriginEffects("selvagem-sanguinario"),
      });

      expect(lines).toContain("Resistência a magia +2.");
      expect(lines).toContain("Redução de dano 2.");
      expect(lines).toContain(
        "+1 em rolagens de dano com armas (sem armadura pesada).",
      );
      expect(
        buildDefenseTraits({
          equipmentLoad: {},
          originEffects: getOriginEffects("querido-filho"),
        }),
      ).toEqual([
        "Redução de frio 5.",
        "Redução de trevas 5.",
        "Visão no escuro (origem).",
      ]);
      expect(
        buildDefenseTraits({
          equipmentLoad: {},
          originEffects: getOriginEffects("tocado-pelo-indomavel"),
        }),
      ).toEqual([
        "+2 em rolagens de dano com armas naturais e ataques desarmados.",
      ]);
    });
  });
});
