import { draftReducer } from "@/features/character-sheet/lib/rules/creation-draft.js";
import { validateCharacterCreation } from "@/features/character-sheet/lib/rules/creation-validation.js";
import { classPowers } from "@/features/character-sheet/lib/rules/data/class-powers/index.js";
import { getClassLevelFeatures } from "@/features/character-sheet/lib/rules/data/class-progressions.js";
import { deities } from "@/features/character-sheet/lib/rules/data/deities.js";
import { SOURCE_HEROES_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.js";
import { validateCharacterProgression } from "@/features/character-sheet/lib/rules/progression-validation.js";
import {
  collectTrainerBuild,
  getTrainerCompanionSheet,
  getTrainerTrickSlots,
  validateTrainerBuild,
} from "@/features/character-sheet/lib/rules/trainer.js";

const companion = (overrides = {}) => ({
  type: "animal",
  size: "medium",
  weaponType: "slashing",
  skills: ["athletics", "fight", "reflexes"],
  tricks: [{ id: "fierce" }, { id: "pack-tactics" }],
  ...overrides,
});

const level1 = (definition = companion()) => ({
  classId: "trainer",
  featureChoices: { companion: definition },
});

const attributes = {
  strength: 1,
  dexterity: 1,
  constitution: 2,
  intelligence: 0,
  wisdom: 1,
  charisma: 3,
};

const validate = (levels, extra = {}) =>
  validateCharacterProgression({
    levels,
    attributes,
    raceId: "human",
    trainedSkills: ["animalHandling", "will"],
    ...extra,
  });

describe("features/character-sheet/lib/rules/trainer.js", () => {
  describe(".getTrainerTrickSlots()", () => {
    test("Tabela 1-1: poder de treinador a partir do 2º nível e habilidades", () => {
      expect(getClassLevelFeatures("trainer", 1).classPowerChoice).toBe(false);
      expect(getClassLevelFeatures("trainer", 2).classPowerChoice).toBe(true);
      expect(getClassLevelFeatures("trainer", 1).features).toEqual([
        "trainer-direct",
        "best-friend-2",
      ]);
      expect(getClassLevelFeatures("trainer", 5).features).toContain(
        "specialized-training",
      );
      expect(getClassLevelFeatures("trainer", 20).features).toContain(
        "perfect-synchrony",
      );
      expect(getTrainerTrickSlots(1)).toBe(2);
      expect(getTrainerTrickSlots(4)).toBe(3);
      expect(getTrainerTrickSlots(19)).toBe(8);
    });
  });

  describe("deities", () => {
    test("devoção: o Treinador entra na lista de devotos reservada em Deuses de Arton", () => {
      expect(deities.allihanna.allowedClasses).toContain("trainer");
      expect(deities.khalmyr.allowedClasses).not.toContain("trainer");
    });
  });

  describe("classPowers", () => {
    test("os poderes de treinador têm ids únicos e origem Heróis de Arton", () => {
      const ids = classPowers.trainer.map(({ id }) => id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids).toHaveLength(21);
      expect(
        classPowers.trainer.every(
          ({ source }) => source === SOURCE_HEROES_OF_ARTON,
        ),
      ).toBe(true);
    });
  });

  describe("Treinador no criador (1)", () => {
    test("1º nível exige o melhor amigo completo", () => {
      expect(validate([level1()]).valid).toBe(true);

      const noCompanion = validate([{ classId: "trainer" }]);
      expect(noCompanion.valid).toBe(false);
      expect(noCompanion.errors.join(" ")).toMatch(/melhor amigo/i);

      const oneTrick = validate([
        level1(companion({ tricks: [{ id: "fierce" }] })),
      ]);
      expect(oneTrick.errors.join(" ")).toMatch(/2 truques/);

      const twoSkills = validate([
        level1(companion({ skills: ["athletics", "fight"] })),
      ]);
      expect(twoSkills.errors.join(" ")).toMatch(/3 perícias/);
    });
  });

  describe(".validateTrainerBuild()", () => {
    test("pré-requisitos dos truques: tipo, nível, tamanho e opções", () => {
      const check = (definition) =>
        validateTrainerBuild([
          {
            definition,
            createdAtLevel: 1,
            grants: definition.tricks.map(({ id, option }) => ({
              trickId: id,
              option,
              level: 1,
            })),
          },
        ]);

      expect(
        check(
          companion({ tricks: [{ id: "fierce" }, { id: "dark-reanimation" }] }),
        ).valid,
      ).toBe(false);
      expect(
        check(
          companion({
            type: "undead",
            tricks: [{ id: "dark-reanimation" }, { id: "humanoid" }],
          }),
        ).valid,
      ).toBe(true);
      expect(
        check(companion({ tricks: [{ id: "fierce" }, { id: "huge" }] })).valid,
      ).toBe(false);
      expect(
        check(companion({ tricks: [{ id: "breath" }, { id: "fierce" }] }))
          .valid,
      ).toBe(false);
      expect(
        check(
          companion({
            type: "monster",
            tricks: [{ id: "breath", option: "fire" }, { id: "pounce" }],
          }),
        ).valid,
      ).toBe(true);
      expect(
        check(
          companion({
            type: "spirit",
            energy: "positive",
            tricks: [
              { id: "innate-magic", option: "luz" },
              { id: "conditioning", option: "wisdom|charisma" },
            ],
          }),
        ).errors,
      ).toEqual([]);
    });

    test("truques repetíveis e limites: Deslocamento Especial e Condicionamento por patamar", () => {
      const grants = [
        { trickId: "conditioning", option: "strength|dexterity", level: 1 },
        { trickId: "conditioning", option: "wisdom|charisma", level: 4 },
      ];
      const result = validateTrainerBuild([
        { definition: companion(), createdAtLevel: 1, grants },
      ]);
      expect(result.errors.join(" ")).toMatch(/uma vez por patamar/);

      expect(
        validateTrainerBuild([
          {
            definition: companion(),
            createdAtLevel: 1,
            grants: [
              { trickId: "special-movement", option: "climb", level: 1 },
              { trickId: "special-movement", option: "swim", level: 1 },
            ],
          },
        ]).valid,
      ).toBe(true);
    });
  });

  describe("Treinador no criador (2)", () => {
    test("evolução: truque novo no 4º nível, Treino Especializado no 5º e poderes", () => {
      const base = [
        level1(),
        {
          classId: "trainer",
          power: {
            type: "class",
            id: "mascot",
            options: { mascotId: "eagle" },
          },
        },
        { classId: "trainer", power: { type: "class", id: "deserved-treat" } },
      ];

      const missingTrick = validate([
        ...base,
        { classId: "trainer", power: { type: "class", id: "teamwork" } },
      ]);
      expect(missingTrick.valid).toBe(false);

      const level4 = {
        classId: "trainer",
        power: { type: "class", id: "creature-tongue" },
        featureChoices: { trainerTricks: [{ companion: 0, id: "swift" }] },
      };
      const level5 = {
        classId: "trainer",
        power: { type: "class", id: "summon-swarm" },
        featureChoices: {
          training: "intensive",
          trainerTricks: [{ companion: 0, id: "wings" }],
        },
      };
      const result = validate([...base, level4, level5]);

      expect(result.errors).toEqual([]);
      expect(result.trainerBuild.training).toBe("intensive");
      expect(result.trainerBuild.companions[0].grants).toHaveLength(4);
      expect(result.trainerBuild.mascots).toEqual(["eagle"]);
    });

    test("Conquistar pelos Números cria um segundo melhor amigo e libera Líder da Matilha", () => {
      const levels = [
        level1(),
        { classId: "trainer", power: { type: "class", id: "deserved-treat" } },
        { classId: "trainer", power: { type: "class", id: "creature-tongue" } },
        {
          classId: "trainer",
          power: { type: "class", id: "defensive-command" },
          featureChoices: {
            trainerTricks: [{ companion: 0, id: "swift" }],
          },
        },
        {
          classId: "trainer",
          power: { type: "class", id: "pack-leader" },
          featureChoices: {
            training: "numbers",
            secondCompanion: companion({
              type: "construct",
              tricks: [{ id: "humanoid" }, { id: "wings" }, { id: "fierce" }],
            }),
          },
        },
      ];
      const result = validate(levels);

      expect(result.errors).toEqual([]);
      expect(result.trainerBuild.companions).toHaveLength(2);

      const withoutNumbers = structuredClone(levels);
      withoutNumbers[4].featureChoices = {
        training: "intensive",
        trainerTricks: [{ companion: 0, id: "wings" }],
      };
      expect(validate(withoutNumbers).valid).toBe(false);
    });
  });

  describe(".collectTrainerBuild()", () => {
    test("Ensinar Truque adiciona um truque ao amigo escolhido", () => {
      const levels = [
        level1(),
        {
          classId: "trainer",
          power: {
            type: "class",
            id: "teach-trick",
            options: { teachedTrick: "0:swift" },
          },
        },
      ];
      const result = validate(levels);

      expect(result.errors).toEqual([]);
      expect(
        result.trainerBuild.companions[0].grants.map((g) => g.trickId),
      ).toEqual(["fierce", "pack-tactics", "swift"]);
      expect(collectTrainerBuild(levels).trainerLevel).toBe(2);
    });

    test("ficha do melhor amigo: PV, Defesa, perícias e truques", () => {
      const build = collectTrainerBuild([level1()]);
      const sheet = getTrainerCompanionSheet(build.companions[0], {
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
      expect(sheet.hitPoints).toBe(17);
      expect(sheet.defense).toBe(10 + 2 + 3 + 0);
      expect(sheet.skills.perception.trained).toBe(true);
      expect(sheet.skills.athletics.bonus).toBe(0 + 2 + 2);
      expect(sheet.naturalWeapons).toMatchObject({
        count: 1,
        damageSteps: 1,
        threatMargin: 3,
      });
      expect(sheet.movement.walk).toBe(12);
    });

    test("Treino Intensivo, Treinador Eclético e Sincronia Perfeita alteram a ficha", () => {
      const build = collectTrainerBuild([level1()]);
      const base = build.companions[0];
      const sheet = getTrainerCompanionSheet(
        { ...base, useCharacterLevel: true },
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
  });

  describe(".validateCharacterCreation()", () => {
    const creation = (classFeatureChoices) =>
      validateCharacterCreation(
        draftReducer(
          {
            name: "Domadora",
            gender: "female",
            raceId: "human",
            classId: "trainer",
            originId: "",
            deityId: "",
            baseAttributes: {
              strength: 0,
              dexterity: 1,
              constitution: 2,
              intelligence: 0,
              wisdom: 1,
              charisma: 3,
            },
            flexibleAttributes: ["charisma", "wisdom", "dexterity"],
            raceSelections: {},
            classChoices: {},
            classSkillGroupSelections: {},
            classSkills: ["perception", "survival", "athletics", "fight"],
            classFeatureChoices,
            deityPowers: [],
            versatilitySkills: [],
            deformitySkills: [],
            originSkills: [],
            originPowers: [],
            originSpecialSelections: {},
          },
          { type: "noop" },
        ),
      );

    test("exige o melhor amigo completo", () => {
      const missing = creation({});
      expect(missing.errors.join(" ")).toMatch(/melhor amigo/i);

      const ok = creation({ companion: companion() });
      expect(
        ok.errors.filter((error) => /melhor amigo|truque/i.test(error)),
      ).toEqual([]);
    });
  });
});
