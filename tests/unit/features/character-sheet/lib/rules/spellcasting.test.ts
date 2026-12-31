import {
  calculateSpellManaCost,
  getMaximumSpellMana,
  getSpellManaCost,
  getSpellcastingProgress,
  isSpellAllowedForDeity,
  resolveSpellcastingLoadout,
  validateSpellCasting,
  validateSpellEnhancements,
  getHighestArcaneCircle,
} from "@/features/character-sheet/lib/rules/spellcasting.ts";

type ProgressInput = Parameters<typeof getSpellcastingProgress>[0];

describe("features/character-sheet/lib/rules/spellcasting.ts", () => {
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

    test("Com nível, caminho ou escolas inválidos", () => {
      const progressOf =
        (options: Partial<ProgressInput> & Pick<ProgressInput, "classId">) =>
        () =>
          getSpellcastingProgress({ classLevel: 1, ...options });

      expect(progressOf({ classId: "warrior" })).toThrow(
        "A classe warrior não possui progressão de magias.",
      );
      expect(progressOf({ classId: "cleric", classLevel: 21 })).toThrow(
        "O nível de classe deve estar entre 1 e 20.",
      );
      expect(progressOf({ classId: "arcanist" })).toThrow(
        "Escolha um caminho de arcanista válido.",
      );
      expect(
        progressOf({ classId: "bard", selectedSchools: ["illusion"] }),
      ).toThrow("Escolha exatamente 3 escolas de magia.");
      expect(
        progressOf({
          classId: "bard",
          selectedSchools: ["illusion", "illusion", "evocation"],
        }),
      ).toThrow("As escolas de magia escolhidas devem ser diferentes.");
    });
  });

  describe(".getSpellManaCost()", () => {
    test("Com círculo inexistente", () => {
      expect(() => getSpellManaCost(6)).toThrow("Círculo de magia inválido.");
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

    test("No 20º nível, a Alta Arcana cobra metade, no mínimo 1 PM", () => {
      const cost = (circle: number, enhancementCosts: number[] = []) =>
        calculateSpellManaCost({ circle, enhancementCosts, halved: true });
      expect(cost(5, [2])).toBe(8);
      expect(cost(1)).toBe(1);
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
          ] as { id: string; changes: string[] }[],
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
          casterLevel: 5,
          spellType: "arcane",
          armorCategory: "heavy",
        }),
      ).toMatchObject({
        valid: true,
        manaLimit: 5,
        baseManaCost: 3,
        armorCheckDifficulty: 23,
        requiresArcaneArmorCheck: true,
      });
    });

    test("Magia Discreta remove componentes gestuais e verbais e o teste de armadura", () => {
      expect(
        validateSpellCasting({
          circle: 1,
          casterLevel: 1,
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
          casterLevel: 15,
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
          casterLevel: 1,
          spellSource: "race",
          armorCategory: "heavy",
        }).armorCheckDifficulty,
      ).toBeNull();
    });

    test("Magia divina não exige teste por armadura", () => {
      expect(
        validateSpellCasting({
          circle: 1,
          casterLevel: 1,
          spellType: "divine",
          armorCategory: "heavy",
        }).requiresArcaneArmorCheck,
      ).toBe(false);
    });

    test("Usa o dano sofrido como CD de concentração", () => {
      expect(
        validateSpellCasting({
          circle: 1,
          casterLevel: 5,
          concentration: { type: "damage", damage: 12 },
        }).concentrationCheckDifficulty,
      ).toBe(12);
    });

    test("Não permite custo zero para magias, mas permite truques sem custo", () => {
      expect(
        validateSpellCasting({
          circle: 1,
          casterLevel: 1,
          manaSpent: 0,
        }).valid,
      ).toBe(false);

      expect(
        validateSpellCasting({
          circle: 1,
          casterLevel: 1,
          isTrick: true,
        }),
      ).toMatchObject({ valid: true, baseManaCost: 0 });
    });

    test("Bruxo sem o foco precisa passar em Misticismo", () => {
      expect(
        validateSpellCasting({
          circle: 1,
          casterLevel: 1,
          classId: "arcanist",
          classPath: "witch",
          hasRequiredFocus: false,
        }).focusCheckDifficulty,
      ).toBe(21);
    });

    test("Mago e Feiticeiro não exigem foco arcano", () => {
      expect(
        validateSpellCasting({
          circle: 1,
          casterLevel: 1,
          classId: "arcanist",
          classPath: "wizard",
          hasRequiredFocus: false,
        }).focusCheckDifficulty,
      ).toBeNull();
    });

    test("Recusa gasto acima do limite e ritual sem o poder Celebrar Ritual", () => {
      expect(
        validateSpellCasting({ circle: 2, casterLevel: 3, manaSpent: 4 })
          .errors,
      ).toEqual(["O limite de PM por magia é 3."]);
      expect(
        validateSpellCasting({ circle: 1, casterLevel: 1, isRitual: true })
          .errors,
      ).toEqual([
        "Celebrar Ritual é necessário para conjurar uma magia como ritual.",
      ]);
    });

    test("O custo mínimo da magia pode ser pago mesmo acima do limite", () => {
      expect(validateSpellCasting({ circle: 2, casterLevel: 1 }).valid).toBe(
        true,
      );
    });

    test("Bardo com armadura leve não faz o teste, e com pesada faz", () => {
      const difficulty = (armorCategory: string) =>
        validateSpellCasting({
          circle: 1,
          casterLevel: 1,
          classId: "bard",
          armorCategory,
        }).armorCheckDifficulty;
      expect(difficulty("light")).toBeNull();
      expect(difficulty("heavy")).toBe(21);
    });

    test("Soma o gasto de PM à CD de concentração em situação difícil e terrível", () => {
      const difficultyOf = (type: string) =>
        validateSpellCasting({
          circle: 2,
          casterLevel: 5,
          concentration: { type },
        }).concentrationCheckDifficulty;

      expect(difficultyOf("difficult")).toBe(18);
      expect(difficultyOf("terrible")).toBe(23);
      expect(difficultyOf("none")).toBeNull();
    });
  });

  describe(".resolveSpellcastingLoadout()", () => {
    const clericLoadout = {
      classId: "cleric",
      classLevel: 1,
      knownSpellIds: ["arma-espiritual", "consagrar", "curar-ferimentos"],
    };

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

    test("Recusa Arma Espiritual para devoto de Lena", () => {
      const result = resolveSpellcastingLoadout({
        ...clericLoadout,
        deityId: "lena",
      });

      expect(result.errors).toContain(
        "Devotos de divindades sem arma preferida não podem aprender Arma Espiritual.",
      );
    });

    test("Não acrescenta o erro de divindade para devoto de Khalmyr", () => {
      const result = resolveSpellcastingLoadout({
        ...clericLoadout,
        deityId: "khalmyr",
      });

      expect(result.errors.join(" ")).not.toContain("sem arma preferida");
    });

    test("Recusa magia repetida, de outro tipo ou de círculo indisponível", () => {
      const errorsFor = (lastSpellId: string) =>
        resolveSpellcastingLoadout({
          classId: "arcanist",
          classLevel: 1,
          classPath: "wizard",
          knownSpellIds: ["alarme", "armadura-arcana", "aviso", lastSpellId],
        }).errors;
      const incompatible =
        "Há magias incompatíveis com o tipo, círculo ou escolas disponíveis.";

      expect(errorsFor("alarme")).toEqual([
        "Não escolha a mesma magia mais de uma vez.",
      ]);
      expect(errorsFor("curar-ferimentos")).toEqual([incompatible]);
      expect(errorsFor("bola-de-fogo")).toEqual([incompatible]);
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

  describe(".getHighestArcaneCircle()", () => {
    test("Com arcanista e com classe sem magias", () => {
      expect(getHighestArcaneCircle({ arcanist: 9 })).toBe(3);
      expect(getHighestArcaneCircle({ warrior: 9 })).toBe(0);
    });
  });
});
