import {
  calculateSpellManaCost,
  getMaximumSpellMana,
  getSpellManaCost,
  getSpellcastingProgress,
  isSpellAllowedForDeity,
  resolveSpellcastingLoadout,
  validateSpellCasting,
  validateSpellEnhancements,
} from "@/features/character-sheet/lib/rules/spellcasting.js";

describe("features/character-sheet/lib/rules/spellcasting.js", () => {
  describe(".getSpellcastingProgress()", () => {
    test("Calcula o caminho Bruxo com Inteligência e foco", () => {
      expect(
        getSpellcastingProgress({
          classId: "arcanist",
          classLevel: 9,
          classPath: "witch",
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

    test("Calcula a preparação de magias do Mago", () => {
      expect(
        getSpellcastingProgress({
          classId: "arcanist",
          classLevel: 5,
          classPath: "wizard",
        }),
      ).toMatchObject({
        maximumCircle: 2,
        knownSpells: 9,
        preparedSpells: 4,
        requiresGrimoire: true,
        studyMinutes: 60,
      });
    });

    test("Aplica a progressão de magias do Feiticeiro apenas em níveis ímpares após o primeiro", () => {
      expect(
        getSpellcastingProgress({
          classId: "arcanist",
          classLevel: 5,
          classPath: "sorcerer",
        }).knownSpells,
      ).toBe(5);
    });

    test("Calcula círculos e quantidade de magias do Bardo", () => {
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
  });

  describe(".getSpellManaCost()", () => {
    test("Retorna o custo-base por círculo", () => {
      expect(getSpellManaCost(1)).toBe(1);
      expect(getSpellManaCost(5)).toBe(15);
    });
  });

  describe(".calculateSpellManaCost()", () => {
    test("Aplica reduções não cumulativas e exceções cumulativas ao custo de magias", () => {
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

    test("Impede combinar truque com outros aprimoramentos", () => {
      expect(() =>
        calculateSpellManaCost({
          circle: 1,
          enhancementCosts: [2],
          isTrick: true,
        }),
      ).toThrow("Truques não podem ser combinados com outros aprimoramentos.");
    });
  });

  describe(".validateSpellEnhancements()", () => {
    test("Não acumula aprimoramentos que alteram a mesma característica", () => {
      expect(
        validateSpellEnhancements({
          enhancements: [
            { id: "area", changes: ["area"] },
            { id: "area-larger", changes: ["area"] },
          ],
        }).valid,
      ).toBe(false);
    });
  });

  describe(".getMaximumSpellMana()", () => {
    test("Aplica o limite de PM do personagem e bônus de item", () => {
      expect(getMaximumSpellMana(7, 1)).toBe(8);
    });
  });

  describe(".validateSpellCasting()", () => {
    test("Calcula teste de Misticismo para magia arcana com armadura", () => {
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

    test("Magia racial não sofre a limitação de armadura arcana", () => {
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

    test("Magia divina não exige teste por armadura", () => {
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

    test("Soma 10 ao dano sofrido para calcular a CD de concentração", () => {
      expect(
        validateSpellCasting({
          circle: 1,
          characterLevel: 5,
          concentration: { type: "damage", damage: 12 },
        }).concentrationCheckDifficulty,
      ).toBe(22);
    });

    test("Não permite custo zero para magias, mas permite truques sem custo", () => {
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
          classPath: "witch",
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
          classPath: "wizard",
          hasRequiredFocus: false,
        }).valid,
      ).toBe(true);
    });
  });

  describe(".resolveSpellcastingLoadout()", () => {
    test("Considera magias adicionais concedidas por poderes ao preparar o repertório", () => {
      const result = resolveSpellcastingLoadout({
        classId: "arcanist",
        classLevel: 1,
        classPath: "wizard",
        additionalKnownSpells: 2,
      });

      expect(result.progress).toMatchObject({
        knownSpells: 6,
        preparedSpells: 3,
      });
    });

    test("Exige foco do Bruxo e grimório do Mago para validar a preparação", () => {
      const bruxo = resolveSpellcastingLoadout({
        classId: "arcanist",
        classLevel: 1,
        classPath: "witch",
        hasRequiredFocus: false,
      });
      const mago = resolveSpellcastingLoadout({
        classId: "arcanist",
        classLevel: 1,
        classPath: "wizard",
        hasGrimoire: false,
      });

      expect(bruxo.errors).toContain(
        "O caminho Bruxo exige que o foco esteja disponível.",
      );
      expect(mago.errors).toContain("O caminho Mago exige um grimório.");
    });

    test("Valida a quantidade de magias conhecidas sem registrar preparação diária", () => {
      const knownSpellIds = [
        "alarme",
        "armadura-arcana",
        "aviso",
        "compreensao",
      ];

      expect(
        resolveSpellcastingLoadout({
          classId: "arcanist",
          classLevel: 1,
          classPath: "wizard",
          knownSpellIds,
        }).valid,
      ).toBe(true);
    });
  });

  describe(".isSpellAllowedForDeity()", () => {
    test("Bloqueia Arma Espiritual para devotos de Lena e Marah", () => {
      expect(isSpellAllowedForDeity("arma-espiritual", "lena")).toBe(false);
      expect(isSpellAllowedForDeity("arma-espiritual", "marah")).toBe(false);
    });

    test("Permite Arma Espiritual para outras divindades e sem divindade", () => {
      expect(isSpellAllowedForDeity("arma-espiritual", "khalmyr")).toBe(true);
      expect(isSpellAllowedForDeity("arma-espiritual", null)).toBe(true);
    });

    test("Não restringe outras magias", () => {
      expect(isSpellAllowedForDeity("curar-ferimentos", "lena")).toBe(true);
    });
  });

  describe(".resolveSpellcastingLoadout() com divindade", () => {
    const base = {
      classId: "cleric",
      classLevel: 1,
      knownSpellIds: ["arma-espiritual", "consagrar", "curar-ferimentos"],
    };

    test("Recusa Arma Espiritual para devoto de Lena", () => {
      const result = resolveSpellcastingLoadout({ ...base, deityId: "lena" });

      expect(result.errors).toContain(
        "Devotos de divindades sem arma preferida não podem aprender Arma Espiritual.",
      );
    });

    test("Não acrescenta o erro de divindade para devoto de Khalmyr", () => {
      const result = resolveSpellcastingLoadout({
        ...base,
        deityId: "khalmyr",
      });

      expect(result.errors.join(" ")).not.toContain("sem arma preferida");
    });
  });
});
