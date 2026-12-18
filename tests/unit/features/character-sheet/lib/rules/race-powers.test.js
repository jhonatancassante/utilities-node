import { validateCharacterProgression } from "@/features/character-sheet/lib/rules/progression-validation.js";
import { racePowers } from "@/features/character-sheet/lib/rules/data/index.js";
import {
  collectOwnedRacePowers,
  getRacePowerEffects,
  getRacePowerPool,
  getRacePowerTier,
  validateLevelRacePower,
  validateRacePowerOptions,
} from "@/features/character-sheet/lib/rules/race-powers.js";
import { resolveRaceChoices } from "@/features/character-sheet/lib/rules/choices.js";
import { calculateEquipmentLoad } from "@/features/character-sheet/lib/rules/equipment.js";

const mashin = (selections) =>
  resolveRaceChoices({
    raceId: "mashin",
    selections: { generalPower: "esquiva", ...selections },
  });

describe("features/character-sheet/lib/rules/race-powers.js", () => {
  describe(".validateLevelRacePower()", () => {
    test("catálogo: Mashin tem as 10 maravilhas, com página e descrição", () => {
      const pool = getRacePowerPool("mashin");
      expect(pool).toHaveLength(10);
      for (const id of pool) {
        expect(racePowers[id].raceId).toBe("mashin");
        expect(racePowers[id].sourcePage).toBeGreaterThanOrEqual(160);
        expect(racePowers[id].description.length).toBeGreaterThan(20);
      }
      expect(racePowers["energy-cannon"].requires).toEqual({
        powers: ["integrated-weapon"],
      });
      expect(racePowers["alchemical-reservoir"].requires).toEqual({
        energySource: "alchemical",
      });
    });

    test("patamares: 1–4, 5–10, 11–16 e 17–20", () => {
      expect(getRacePowerTier(1)).toBe("beginner");
      expect(getRacePowerTier(5)).toBe("veteran");
      expect(getRacePowerTier(11)).toBe("champion");
      expect(getRacePowerTier(20)).toBe("legend");
    });

    test("criação: Canhão Energético exige Arma Acoplada", () => {
      expect(
        mashin({ energySource: "steam", mechanicalWonder: "energy-cannon" })
          .valid,
      ).toBe(false);
      expect(
        mashin({ energySource: "steam", mechanicalWonder: "integrated-weapon" })
          .valid,
      ).toBe(true);
    });

    test("criação: Reservatório Alquímico exige fonte alquímica", () => {
      expect(
        mashin({
          energySource: "alchemical",
          mechanicalWonder: "alchemical-reservoir",
        }).valid,
      ).toBe(true);
      expect(
        mashin({
          energySource: "steam",
          mechanicalWonder: "alchemical-reservoir",
        }).valid,
      ).toBe(false);
    });

    test("criação: fonte elemental e sagrada pedem a escolha complementar", () => {
      expect(mashin({ energySource: "elemental" }).valid).toBe(false);
      expect(
        mashin({ energySource: "elemental", elementalSource: "fire" }).valid,
      ).toBe(true);
      expect(mashin({ energySource: "sacred" }).valid).toBe(false);
      expect(mashin({}).valid).toBe(false);
    });

    test("níveis: um poder por patamar, sem repetir, com pré-requisitos", () => {
      const raceChoices = {
        energySource: "steam",
        mechanicalWonder: "integrated-weapon",
      };
      const base = { raceId: "mashin", raceChoices };

      expect(
        validateLevelRacePower({
          ...base,
          choice: { id: "energy-cannon" },
          previousChoices: [],
          characterLevel: 2,
        }),
      ).toBeNull();
      expect(
        validateLevelRacePower({
          ...base,
          choice: { id: "integrated-weapon" },
          characterLevel: 2,
        }),
      ).toMatch(/já foi escolhido/);
      expect(
        validateLevelRacePower({
          ...base,
          choice: { id: "improved-legs" },
          previousChoices: [{ id: "mana-dynamo", tier: "beginner" }],
          characterLevel: 3,
        }),
      ).toMatch(/um poder de raça por patamar/);
      expect(
        validateLevelRacePower({
          raceId: "mashin",
          raceChoices: { energySource: "steam" },
          choice: { id: "energy-cannon" },
          characterLevel: 5,
        }),
      ).toMatch(/Pré-requisitos/);
      expect(
        validateLevelRacePower({
          raceId: "human",
          choice: { id: "energy-cannon" },
          characterLevel: 5,
        }),
      ).toMatch(/não tem poderes/);
    });

    test("opções: perícia obrigatória e magia válida", () => {
      expect(
        validateRacePowerOptions(racePowers["path-of-perfection"], {}),
      ).toMatch(/Complete/);
      expect(
        validateRacePowerOptions(racePowers["path-of-perfection"], {
          skillId: "inexistente",
        }),
      ).toMatch(/perícia válida/);
      expect(
        validateRacePowerOptions(racePowers["path-of-perfection"], {
          skillId: "athletics",
        }),
      ).toBeNull();
    });

    test("efeitos: soma Defesa, PM, voo, perícia e carga", () => {
      const owned = collectOwnedRacePowers("kallyanach", {
        dragonBlessings: ["elemental-scales", "draconic-wings"],
      });
      const effects = getRacePowerEffects([
        ...owned,
        { id: "ex-familiar" },
        { id: "organizadinhos" },
        { id: "path-of-perfection", options: { skillId: "athletics" } },
      ]);

      expect(effects.defenseBonus).toBe(2);
      expect(effects.flight).toBeTruthy();
      expect(effects.additionalMana).toBe(2);
      expect(effects.loadAttribute).toBe("dexterity");
      expect(effects.extraWornItem).toBe(1);
      expect(effects.skillBonuses).toEqual({ athletics: 2 });
    });

    test("Organizadinhos: capacidade de carga usa Destreza", () => {
      const attributes = { strength: 0, dexterity: 3 };
      const normal = calculateEquipmentLoad({ attributes });
      const kobold = calculateEquipmentLoad({
        attributes,
        loadAttribute: "dexterity",
      });

      expect(kobold.carryingCapacity).toBeGreaterThan(normal.carryingCapacity);
    });
  });

  describe(".validateCharacterProgression()", () => {
    const kobold = (levels, extra = {}) =>
      validateCharacterProgression({
        levels,
        attributes: { constitution: 1, dexterity: 1 },
        raceId: "kobold",
        raceChoices: { flockTalents: ["amontoados", "ex-familiar"] },
        ...extra,
      });

    test("Ex-Familiar soma 2 PM; Poder de raça no nível 2 é aceito", () => {
      const withFamiliar = kobold([{ classId: "warrior" }]);
      const without = kobold([{ classId: "warrior" }], {
        raceChoices: { flockTalents: ["amontoados", "diferentao"] },
      });
      expect(withFamiliar.stats.maximumMana - without.stats.maximumMana).toBe(
        2,
      );

      const result = kobold([
        { classId: "warrior" },
        {
          classId: "warrior",
          power: { type: "race", id: "diferentao", options: {} },
        },
      ]);
      expect(
        result.errors.filter((error) => error.includes("diferentao")),
      ).toEqual([]);
    });

    test("Poder de raça inválido (repetido) é recusado no nível", () => {
      const result = kobold([
        { classId: "warrior" },
        { classId: "warrior", power: { type: "race", id: "amontoados" } },
      ]);

      expect(result.valid).toBe(false);
      expect(result.errors.join(" ")).toMatch(/já foi escolhido/);
    });
  });

  describe(".validateRacePowerOptions()", () => {
    const kobold = (powerOptions) =>
      resolveRaceChoices({
        raceId: "kobold",
        selections: {
          flockTalents: ["amontoados", "ex-familiar"],
          powerOptions,
        },
      });

    test("Ex-Familiar exige um dos familiares básicos do arcanista", () => {
      expect(kobold({}).valid).toBe(false);
      expect(kobold({ "ex-familiar": { familiarId: "dragon" } }).valid).toBe(
        false,
      );
      for (const familiarId of ["cat", "toad", "rat", "owl"]) {
        expect(kobold({ "ex-familiar": { familiarId } }).valid).toBe(true);
      }
    });

    test("efeitos aplicados: Gato (Furtividade), Sapo (PV) e Rato (Fortitude)", () => {
      const effects = (familiarId) =>
        getRacePowerEffects([{ id: "ex-familiar", options: { familiarId } }]);

      expect(effects("cat").skillBonuses).toEqual({ stealth: 2 });
      expect(effects("toad").hitPointsFromKeyAttribute).toBe(true);
      expect(effects("rat").fortitudeUsesKeyAttribute).toBe(true);
      expect(effects("owl").skillBonuses).toEqual({});
      expect(effects("owl").hitPointsFromKeyAttribute).toBe(false);
      // O +2 PM vale para qualquer familiar.
      expect(effects("owl").additionalMana).toBe(2);
    });

    test("na ficha: Gato soma +2 em Furtividade, Sapo soma Carisma aos PV e Rato usa Carisma em Fortitude", () => {
      const run = (familiarId) =>
        validateCharacterProgression({
          levels: [{ classId: "warrior" }],
          attributes: { constitution: 0, dexterity: 0, charisma: 3 },
          raceId: "kobold",
          raceChoices: {
            flockTalents: ["amontoados", "ex-familiar"],
            powerOptions: { "ex-familiar": { familiarId } },
          },
        });
      const owl = run("owl");
      const cat = run("cat");
      const toad = run("toad");
      const rat = run("rat");

      expect(cat.skillScores.stealth - owl.skillScores.stealth).toBe(2);
      expect(toad.stats.maximumHitPoints - owl.stats.maximumHitPoints).toBe(3);
      // Sem classe conjuradora, o atributo-chave é Carisma (3) no lugar de Constituição (0).
      expect(rat.skillScores.fortitude - owl.skillScores.fortitude).toBe(3);
    });

    test("Diferentão: o poder precisa existir e ser de outra classe", () => {
      const power = racePowers.diferentao;

      expect(validateRacePowerOptions(power, { powerRef: "x:y" })).toMatch(
        /poder de classe válido/,
      );
      expect(
        validateRacePowerOptions(
          power,
          { powerRef: "barbarian:frightening-shout" },
          { classIds: ["barbarian"] },
        ),
      ).toMatch(/outra classe/);
      expect(
        validateRacePowerOptions(
          power,
          { powerRef: "barbarian:frightening-shout" },
          { classIds: ["warrior"] },
        ),
      ).toBeNull();
    });

    test("Diferentão: poderes que pedem escolhas extras ou concedem magia/atributo não valem", () => {
      const power = racePowers.diferentao;

      for (const powerRef of [
        "arcanist:familiar",
        "arcanist:attribute-increase",
      ]) {
        expect(
          validateRacePowerOptions(
            power,
            { powerRef },
            { classIds: ["warrior"] },
          ),
        ).toMatch(/escolhas extras/);
      }
    });

    test("Diferentão: requisitos usam o nível de personagem –4 como nível na classe", () => {
      const power = racePowers.diferentao;
      const check = (powerRef, characterLevel, trainedSkills = []) =>
        validateRacePowerOptions(
          power,
          { powerRef },
          {
            classIds: ["warrior"],
            characterLevel,
            character: {
              attributes: {},
              trainedSkills,
              classLevels: { warrior: characterLevel },
            },
          },
        );

      expect(check("barbarian:frightening-shout", 1)).toMatch(/Pré-requisitos/);
      expect(
        check("barbarian:frightening-shout", 1, ["intimidation"]),
      ).toBeNull();
      // Crítico Brutal exige nível 6 na classe: só a partir do nível 10 de personagem.
      expect(check("barbarian:brutal-critical", 9)).toMatch(/Pré-requisitos/);
      expect(check("barbarian:brutal-critical", 10)).toBeNull();
    });

    test("Diferentão no nível: aceito com requisitos cumpridos e recusado sem eles", () => {
      const run = (powerRef, trainedSkills) =>
        validateCharacterProgression({
          levels: [
            { classId: "warrior" },
            {
              classId: "warrior",
              power: { type: "race", id: "diferentao", options: { powerRef } },
            },
          ],
          attributes: { constitution: 1, dexterity: 1 },
          raceId: "kobold",
          raceChoices: { flockTalents: ["amontoados", "ex-familiar"] },
          trainedSkills,
        });

      expect(
        run("barbarian:frightening-shout", ["intimidation"]).errors,
      ).not.toEqual(
        expect.arrayContaining([expect.stringMatching(/Diferent/)]),
      );
      expect(run("barbarian:frightening-shout", []).errors.join(" ")).toMatch(
        /Pré-requisitos não atendidos/,
      );
      expect(run("warrior:inexistente", []).errors.join(" ")).toMatch(
        /poder de classe válido/,
      );
    });
  });
});
