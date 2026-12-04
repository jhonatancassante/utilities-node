import { spellcastingRules } from "@/features/tormenta20-character-creator/lib/rules-engine/data/spellcasting.js";
import {
  calculateSpellManaCost,
  getMaximumSpellMana,
  getSpellManaCost,
  getSpellcastingProgress,
  resolveSpellcastingLoadout,
  validateSpellCasting,
  validateSpellEnhancements,
} from "@/features/tormenta20-character-creator/lib/rules-engine/spellcasting.js";

describe("motor de regras de Tormenta20 — progressão de magias", () => {
  test("calcula a CD de concentração após sofrer dano", () => {
    expect(spellcastingRules.general.concentrationChecks.damage).toBe(
      "10 + damageTaken",
    );
  });

  test("calcula o caminho Bruxo com Inteligência e foco", () => {
    expect(
      getSpellcastingProgress({
        classId: "arcanist",
        classLevel: 9,
        classPath: "bruxo",
      }),
    ).toMatchObject({
      type: "arcane",
      attribute: "intelligence",
      maximumCircle: 3,
      knownSpells: 11,
      requiresFocus: true,
      focusRules: {
        durability: "RD 10; PV = half maximum character PV",
        destroyedStunRounds: 1,
        recoveryDays: 7,
        recoveryCost: 100,
      },
    });
  });

  test("calcula a preparação de magias do Mago", () => {
    expect(
      getSpellcastingProgress({
        classId: "arcanist",
        classLevel: 5,
        classPath: "mago",
      }),
    ).toMatchObject({
      maximumCircle: 2,
      knownSpells: 9,
      preparedSpells: 4,
      requiresGrimoire: true,
      studyMinutes: 60,
    });
  });

  test("aplica a progressão de magias do Feiticeiro apenas em níveis ímpares após o primeiro", () => {
    expect(
      getSpellcastingProgress({
        classId: "arcanist",
        classLevel: 5,
        classPath: "feiticeiro",
      }).knownSpells,
    ).toBe(5);
  });

  test("calcula círculos e quantidade de magias do Bardo", () => {
    expect(
      getSpellcastingProgress({
        classId: "bard",
        classLevel: 6,
        selectedSchools: ["abjuration", "evocation", "illusion"],
      }),
    ).toMatchObject({
      type: "arcane",
      attribute: "charisma",
      maximumCircle: 2,
      knownSpells: 5,
      canCastInLightArmorWithoutCheck: true,
    });
  });

  test("retorna o custo-base por círculo", () => {
    expect([1, 2, 3, 4, 5].map(getSpellManaCost)).toEqual([1, 3, 6, 10, 15]);
  });

  test("aplica reduções não cumulativas e exceções cumulativas ao custo de magias", () => {
    expect(
      calculateSpellManaCost({
        circle: 2,
        enhancementCosts: [2, 2],
        reductions: [1, 1],
        cumulativeReductions: [1],
      }),
    ).toBe(5);
    expect(
      calculateSpellManaCost({
        circle: 1,
        reductions: [1, 2],
      }),
    ).toBe(1);
    expect(
      calculateSpellManaCost({
        circle: 2,
        reductions: [{ amount: 1, cumulative: true }, 2],
      }),
    ).toBe(1);
  });

  test("impede combinar truque com outros aprimoramentos", () => {
    expect(() =>
      calculateSpellManaCost({
        circle: 1,
        enhancementCosts: [2],
        isTrick: true,
      }),
    ).toThrow("Truques não podem ser combinados com outros aprimoramentos.");
  });

  test("não acumula aprimoramentos que alteram a mesma característica", () => {
    expect(
      validateSpellEnhancements({
        enhancements: [
          { id: "area", changes: ["area"] },
          { id: "area-larger", changes: ["area"] },
        ],
      }).valid,
    ).toBe(false);
  });

  test("aplica o limite de PM do personagem e bônus de item", () => {
    expect(getMaximumSpellMana(7, 1)).toBe(8);
  });

  test("calcula teste de Misticismo para magia arcana com armadura", () => {
    expect(
      validateSpellCasting({
        circle: 2,
        characterLevel: 5,
        spellType: "arcane",
        armorCategory: "heavy",
        armorPenalty: 5,
      }),
    ).toMatchObject({
      valid: true,
      manaLimit: 5,
      baseManaCost: 3,
      armorCheckDifficulty: 28,
      requiresArcaneArmorCheck: true,
    });
  });

  test("Magia Discreta remove componentes gestuais e verbais e o teste de armadura", () => {
    expect(
      validateSpellCasting({
        circle: 1,
        characterLevel: 1,
        spellType: "arcane",
        armorCategory: "heavy",
        hasFreeHand: false,
        canSpeak: false,
        discreetMagic: true,
      }),
    ).toMatchObject({
      valid: true,
      armorCheckDifficulty: null,
      ignoresGesturesAndWords: true,
    });
  });

  test("Celebrar Ritual dobra o limite e calcula o custo material", () => {
    expect(
      validateSpellCasting({
        circle: 5,
        manaSpent: 30,
        characterLevel: 15,
        isRitual: true,
        canCastRitual: true,
      }),
    ).toMatchObject({
      valid: true,
      baseManaLimit: 15,
      manaLimit: 30,
      ritualMaterialCost: 300,
      executionMinutes: 60,
    });
  });

  test("magia racial não sofre a limitação de armadura arcana", () => {
    expect(
      validateSpellCasting({
        circle: 1,
        characterLevel: 1,
        spellSource: "race",
        armorCategory: "heavy",
        armorPenalty: 5,
      }).armorCheckDifficulty,
    ).toBeNull();
  });

  test("magia divina não exige teste por armadura", () => {
    expect(
      validateSpellCasting({
        circle: 1,
        characterLevel: 1,
        spellType: "divine",
        armorCategory: "heavy",
        armorPenalty: 5,
      }).requiresArcaneArmorCheck,
    ).toBe(false);
  });

  test("soma 10 ao dano sofrido para calcular a CD de concentração", () => {
    expect(
      validateSpellCasting({
        circle: 1,
        characterLevel: 5,
        concentration: { type: "damage", damage: 12 },
      }).concentrationCheckDifficulty,
    ).toBe(22);
  });

  test("não permite custo zero para magias, mas permite truques sem custo", () => {
    expect(
      validateSpellCasting({
        circle: 1,
        characterLevel: 1,
        manaSpent: 0,
      }).valid,
    ).toBe(false);

    expect(
      validateSpellCasting({
        circle: 1,
        characterLevel: 1,
        isTrick: true,
      }),
    ).toMatchObject({ valid: true, baseManaCost: 0 });
  });

  test("Bruxo precisa estar com o foco disponível", () => {
    expect(
      validateSpellCasting({
        circle: 1,
        characterLevel: 1,
        classId: "arcanist",
        classPath: "bruxo",
        hasRequiredFocus: false,
      }).valid,
    ).toBe(false);
  });

  test("Mago e Feiticeiro não exigem foco arcano", () => {
    expect(
      validateSpellCasting({
        circle: 1,
        characterLevel: 1,
        classId: "arcanist",
        classPath: "mago",
        hasRequiredFocus: false,
      }).valid,
    ).toBe(true);
  });

  test("considera magias adicionais concedidas por poderes ao preparar o repertório", () => {
    const result = resolveSpellcastingLoadout({
      classId: "arcanist",
      classLevel: 1,
      classPath: "mago",
      additionalKnownSpells: 2,
    });

    expect(result.progress).toMatchObject({
      knownSpells: 6,
      preparedSpells: 3,
    });
  });

  test("exige foco do Bruxo e grimório do Mago para validar a preparação", () => {
    const bruxo = resolveSpellcastingLoadout({
      classId: "arcanist",
      classLevel: 1,
      classPath: "bruxo",
      hasRequiredFocus: false,
    });
    const mago = resolveSpellcastingLoadout({
      classId: "arcanist",
      classLevel: 1,
      classPath: "mago",
      hasGrimoire: false,
    });

    expect(bruxo.errors).toContain(
      "O caminho Bruxo exige que o foco esteja disponível.",
    );
    expect(mago.errors).toContain("O caminho Mago exige um grimório.");
  });

  test("valida a quantidade de magias conhecidas sem registrar preparação diária", () => {
    const knownSpellIds = ["alarme", "armadura-arcana", "aviso", "compreensao"];

    expect(
      resolveSpellcastingLoadout({
        classId: "arcanist",
        classLevel: 1,
        classPath: "mago",
        knownSpellIds,
      }).valid,
    ).toBe(true);
  });
});
