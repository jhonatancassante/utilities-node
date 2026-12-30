import {
  collectTrainerBuild,
  getTrainerCompanionSheet,
  getTrainerFeatureChoices,
  getTrainerTrickSlots,
  validateTrainerBuild,
  validateTrainerMascots,
  validateTrainerTrickOption,
} from "@/features/character-sheet/lib/rules/trainer.ts";
import type {
  FeatureChoices,
  TrainerCompanionChoice,
} from "@/features/character-sheet/lib/rules/creation-draft.ts";
import type {
  PowerChoice,
  ProgressionLevel,
} from "@/features/character-sheet/lib/rules/progression.ts";
import { trainerCompanionTricks } from "@/features/character-sheet/lib/rules/data/books/herois-de-arton/trainer.ts";

// Truque, opção e nível em que foi escolhido.
type TrickRow = [trickId?: string, option?: string, level?: number];

const companion = (
  overrides: TrainerCompanionChoice = {},
): TrainerCompanionChoice => ({
  type: "animal",
  size: "medium",
  weaponType: "slashing",
  skills: ["athletics", "fight", "reflexes"],
  tricks: [{ id: "fierce" }, { id: "pack-tactics" }],
  ...overrides,
});

const firstLevel = (definition = companion()): ProgressionLevel => ({
  classId: "trainer",
  featureChoices: { companion: definition },
});

const nextLevel = (
  powerId: string,
  options?: PowerChoice["options"],
  featureChoices?: FeatureChoices,
): ProgressionLevel => ({
  classId: "trainer",
  power: { type: "class", id: powerId, options },
  featureChoices,
});

const toFourthLevel = () => [
  firstLevel(),
  nextLevel("mascot", { mascotId: "eagle" }),
  nextLevel("deserved-treat"),
  nextLevel("creature-tongue", undefined, {
    trainerTricks: [{ companion: 0, id: "swift" }],
  }),
];

describe("features/character-sheet/lib/rules/trainer.ts", () => {
  describe(".getTrainerTrickSlots()", () => {
    test("Antes, no nível e depois do nível que concede truque", () => {
      expect([1, 3, 4, 18, 19].map(getTrainerTrickSlots)).toEqual([
        2, 2, 3, 7, 8,
      ]);
    });
  });

  describe(".validateTrainerTrickOption()", () => {
    const validate = (trickId: string, option?: string) =>
      validateTrainerTrickOption(trainerCompanionTricks[trickId]!, option);

    test("Com truque sem opção", () => {
      expect(validate("fierce", undefined)).toBe(true);
      expect(validate("fierce", "climb")).toBe(false);
    });

    test("Com magia de 1º círculo e de círculo maior", () => {
      expect(validate("innate-magic", "luz")).toBe(true);
      expect(validate("innate-magic", "desejo")).toBe(false);
      expect(validate("innate-magic", undefined)).toBe(false);
    });

    test("Com par de atributos diferente, igual e incompleto", () => {
      expect(validate("conditioning", "wisdom|charisma")).toBe(true);
      expect(validate("conditioning", "wisdom|wisdom")).toBe(false);
      expect(validate("conditioning", "wisdom")).toBe(false);
    });
  });

  describe(".validateTrainerBuild()", () => {
    const validate = (
      definition: TrainerCompanionChoice,
      grants?: TrickRow[],
    ) =>
      validateTrainerBuild([
        {
          definition,
          createdAtLevel: 1,
          grants: (
            grants ||
            definition.tricks!.map(({ id, option }): TrickRow => [id, option])
          ).map(([trickId, option, level = 1]) => ({ trickId, option, level })),
        },
      ]);

    test("Com melhor amigo incompleto", () => {
      expect(
        validate(companion({ type: "dragão", skills: ["fight"] })),
      ).toEqual({
        valid: false,
        errors: [
          "Melhor amigo: Escolha o tipo do melhor amigo.",
          "Melhor amigo: Escolha 3 perícias treinadas diferentes para o melhor amigo.",
        ],
      });
    });

    test("Com truque que exige tipo, nível, tamanho ou opção", () => {
      const isValid = (overrides: TrainerCompanionChoice) =>
        validate(companion(overrides)).valid;

      // Reanimação Sombria só para mortos-vivos.
      expect(isValid({ tricks: [{ id: "dark-reanimation" }] })).toBe(false);
      expect(
        isValid({ type: "undead", tricks: [{ id: "dark-reanimation" }] }),
      ).toBe(true);
      // Amigão exige amigo Grande e 7º nível.
      expect(isValid({ tricks: [{ id: "huge" }] })).toBe(false);
      expect(
        validate(companion({ size: "large" }), [["huge", undefined, 7]]).valid,
      ).toBe(true);
      expect(
        validate(companion({ size: "medium" }), [["huge", undefined, 7]]).valid,
      ).toBe(false);
      // Sopro exige o tipo de energia.
      expect(isValid({ type: "monster", tricks: [{ id: "breath" }] })).toBe(
        false,
      );
      expect(
        isValid({
          type: "monster",
          tricks: [{ id: "breath", option: "fire" }],
        }),
      ).toBe(true);
    });

    test("Com Bote, exige duas armas naturais", () => {
      const isValid = (type: string, grants: TrickRow[]) =>
        validate(companion({ type }), grants).valid;

      expect(isValid("animal", [["pounce"]])).toBe(false);
      expect(isValid("animal", [["extra-weapon"], ["pounce"]])).toBe(true);
      // O monstro já tem uma segunda arma natural.
      expect(isValid("monster", [["pounce"]])).toBe(true);
    });

    test("Com Anatomia Humanoide, dispensa o dano da arma natural", () => {
      const unarmed = companion({ type: "undead", weaponType: undefined });

      expect(validate(unarmed, [["humanoid"]]).errors).toEqual([]);
      expect(validate(unarmed, [["fierce"]]).errors).toEqual([
        "Melhor amigo: Escolha o tipo de dano da arma natural do melhor amigo (corte, impacto ou perfuração).",
      ]);
    });

    test("Com espírito sem e com a energia escolhida", () => {
      expect(validate(companion({ type: "spirit" })).errors).toEqual([
        "Melhor amigo: Escolha a energia (positiva ou negativa) da forma incorpórea do espírito.",
      ]);
      expect(
        validate(companion({ type: "spirit", energy: "positive" })).errors,
      ).toEqual([]);
    });

    test("Com truque repetido", () => {
      expect(validate(companion(), [["fierce"], ["fierce"]]).errors).toEqual([
        "Melhor amigo: o truque Amigo Feroz só pode ser escolhido uma vez.",
      ]);
      // Deslocamento Especial vale duas vezes, com opções diferentes.
      expect(
        validate(companion(), [
          ["special-movement", "climb"],
          ["special-movement", "swim"],
        ]).valid,
      ).toBe(true);
      expect(
        validate(companion(), [
          ["special-movement", "climb"],
          ["special-movement", "climb"],
        ]).errors.join(" "),
      ).toMatch(/mesma opção/);
    });

    test("Com Condicionamento repetido no mesmo patamar e no seguinte", () => {
      const withSecondAt = (level: number) =>
        validate(companion(), [
          ["conditioning", "strength|dexterity", 1],
          ["conditioning", "wisdom|charisma", level],
        ]).errors;

      expect(withSecondAt(4).join(" ")).toMatch(/uma vez por patamar/);
      expect(withSecondAt(5)).toEqual([]);
    });

    test("Com truque só de criação escolhido em nível posterior", () => {
      expect(
        validate(companion({ type: "construct" }), [
          ["humanoid", undefined, 4],
        ]).errors.join(" "),
      ).toMatch(/só pode ser escolhido na criação/);
    });
  });

  describe(".validateTrainerMascots()", () => {
    test("Com mascote inexistente e repetido", () => {
      expect(validateTrainerMascots(["eagle"])).toEqual([]);
      expect(validateTrainerMascots(["inexistente"])).toEqual([
        "Escolha um mascote válido.",
      ]);
      expect(validateTrainerMascots(["eagle", "eagle"])).toHaveLength(1);
    });
  });

  describe(".collectTrainerBuild()", () => {
    test("No 1º nível, com e sem o melhor amigo completo", () => {
      expect(collectTrainerBuild([firstLevel()]).errors).toEqual([]);
      expect(
        collectTrainerBuild([{ classId: "trainer" }]).errors.join(" "),
      ).toMatch(/melhor amigo/i);
      expect(
        collectTrainerBuild([
          firstLevel(companion({ tricks: [{ id: "fierce" }] })),
        ]).errors,
      ).toEqual(["Nível 1: escolha 2 truques para o melhor amigo."]);
    });

    test("Conta só os níveis de treinador e ignora as outras classes", () => {
      const build = collectTrainerBuild([
        { classId: "warrior" },
        firstLevel(),
        nextLevel("deserved-treat"),
      ]);

      expect(build.errors).toEqual([]);
      expect(build.trainerLevel).toBe(2);
    });

    test("No 4º nível, exige o truque novo", () => {
      const levels = toFourthLevel();

      expect(collectTrainerBuild(levels).errors).toEqual([]);

      levels[3] = nextLevel("creature-tongue");
      expect(collectTrainerBuild(levels).errors).toEqual([
        "Nível 4: escolha 1 truque(s) para o melhor amigo.",
      ]);
    });

    test("No 5º nível, Treino Intensivo dá um truque a mais", () => {
      const build = collectTrainerBuild([
        ...toFourthLevel(),
        nextLevel("summon-swarm", undefined, {
          training: "intensive",
          trainerTricks: [{ companion: 0, id: "wings" }],
        }),
      ]);

      expect(build.errors).toEqual([]);
      expect(build.training).toBe("intensive");
      expect(build.companions).toHaveLength(1);
      expect(build.companions[0]!.grants.map(({ trickId }) => trickId)).toEqual(
        ["fierce", "pack-tactics", "swift", "wings"],
      );
      expect(build.mascots).toEqual(["eagle"]);
    });

    test("No 5º nível, Conquistar pelos Números cria o segundo melhor amigo", () => {
      const withSecond = (secondCompanion: TrainerCompanionChoice) =>
        collectTrainerBuild([
          ...toFourthLevel(),
          nextLevel("pack-leader", undefined, {
            training: "numbers",
            secondCompanion,
          }),
        ]);
      const build = withSecond(
        companion({
          type: "construct",
          tricks: [{ id: "humanoid" }, { id: "wings" }, { id: "fierce" }],
        }),
      );

      expect(build.errors).toEqual([]);
      expect(build.companions).toHaveLength(2);
      expect(withSecond(companion()).errors).toEqual([
        "Nível 5: escolha 3 truques para o segundo melhor amigo.",
      ]);
    });

    test("Com Ensinar Truque, soma o truque ao amigo escolhido", () => {
      const withTrick = (teachedTrick: string) =>
        collectTrainerBuild([
          firstLevel(),
          nextLevel("teach-trick", { teachedTrick }),
        ]);

      expect(
        withTrick("0:swift").companions[0]!.grants.map(
          ({ trickId }) => trickId,
        ),
      ).toEqual(["fierce", "pack-tactics", "swift"]);
      expect(withTrick("1:swift").errors).toEqual([
        "Nível 2: escolha o melhor amigo e o truque de Ensinar Truque.",
      ]);
    });
  });

  describe(".getTrainerFeatureChoices()", () => {
    test("Com Treino Especializado e montaria e sem nenhum dos dois", () => {
      expect(getTrainerFeatureChoices([firstLevel()])).toEqual({});
      expect(
        getTrainerFeatureChoices([
          firstLevel(companion({ isMount: true })),
          ...toFourthLevel().slice(1),
          nextLevel("summon-swarm", undefined, {
            training: "intensive",
            trainerTricks: [{ companion: 0, id: "wings" }],
          }),
        ]),
      ).toEqual({ training: "intensive", mount: "yes" });
    });
  });

  describe(".getTrainerCompanionSheet()", () => {
    const [animal] = collectTrainerBuild([firstLevel()]).companions;

    test("No 1º nível, calcula PV, Defesa, perícias e arma natural", () => {
      const sheet = getTrainerCompanionSheet(animal!, {
        trainerLevel: 1,
        trainerCharisma: 3,
      });

      // Animal: For 2, Des 2, Con 1, Sab 2.
      expect(sheet.attributes).toMatchObject({
        strength: 2,
        dexterity: 2,
        constitution: 1,
        intelligence: -4,
        wisdom: 2,
      });
      expect(sheet.hitPoints).toBe(16 + 1);
      expect(sheet.defense).toBe(10 + 2 + 3 + 0);
      // Percepção é treinada pelo tipo animal.
      expect(sheet.skills.perception!.trained).toBe(true);
      expect(sheet.skills.athletics!.bonus).toBe(0 + 2 + 2);
      expect(sheet.naturalWeapons).toMatchObject({
        count: 1,
        damageSteps: 1,
        threatMargin: 3,
      });
      expect(sheet.movement).toEqual({ walk: 12 });
    });

    test("Com Treino Intensivo, Treinador Eclético e Sincronia Perfeita", () => {
      const sheet = getTrainerCompanionSheet(
        { ...animal!, useCharacterLevel: true },
        {
          trainerLevel: 6,
          characterLevel: 10,
          trainerCharisma: 3,
          training: "intensive",
          perfectSynchrony: true,
        },
      );

      expect(sheet.level).toBe(10);
      expect(sheet.damageReduction).toBe(5);
      expect(sheet.size).toBe("large");
      // 16 + Con 1 + 9 níveis x (4 + Con) + 4 PV x nível
      expect(sheet.hitPoints).toBe(16 + 1 + 9 * 5 + 40);
    });

    test("Com truques que mudam atributos, Defesa, tamanho e deslocamento", () => {
      const sheet = getTrainerCompanionSheet(
        {
          definition: companion({ size: "large" }),
          grants: [
            { trickId: "swift" },
            { trickId: "huge" },
            { trickId: "conditioning", option: "dexterity|constitution" },
            { trickId: "special-movement", option: "swim" },
          ],
        },
        { trainerLevel: 8 },
      );

      expect(sheet.attributes).toMatchObject({
        strength: 3,
        dexterity: 4,
        constitution: 2,
      });
      expect(sheet.size).toBe("huge");
      // 10 + Des 4 + metade do nível 4 + Amigo Veloz 2.
      expect(sheet.defense).toBe(20);
      expect(sheet.movement).toEqual({ walk: 15, swim: 15 });
    });
  });
});
