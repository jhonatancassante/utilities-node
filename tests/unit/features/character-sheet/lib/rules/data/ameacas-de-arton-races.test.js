import {
  SOURCE_THREATS_OF_ARTON,
  races,
} from "@/features/character-sheet/lib/rules/data/index.js";
import { getRaceFeatureDetails } from "@/features/character-sheet/lib/rules/data/races.js";
import { applyRaceModifiers } from "@/features/character-sheet/lib/rules/attributes.js";
import { calculateDerivedStats } from "@/features/character-sheet/lib/rules/calculations.js";
import {
  canChooseDeity,
  getRaceBonusSkillCount,
  raceAllowsOrigin,
  resolveRaceChoices,
} from "@/features/character-sheet/lib/rules/choices.js";

// Fixture transcrita da Tabela A-1 do Apêndice A (modificadores de atributo)
// e da lista de devotos de cada raça: [id, página, atributos, devotos].
const BOOK_RACES = [
  [
    "bugbear",
    79,
    { strength: 2, dexterity: 1, charisma: -1 },
    ["arsenal", "megalokk", "tenebra"],
  ],
  [
    "centaur",
    105,
    { wisdom: 2, strength: 1, intelligence: -1 },
    ["allihanna", "megalokk"],
  ],
  [
    "ceratops",
    265,
    { constitution: 2, strength: 1, dexterity: -1, intelligence: -1 },
    ["allihanna", "arsenal", "azgher", "lena", "megalokk"],
  ],
  [
    "sea-elf",
    316,
    { dexterity: 2, constitution: 1, intelligence: -1 },
    ["allihanna", "arsenal", "hyninn", "megalokk", "oceano"],
  ],
  ["finntroll", 339, { intelligence: 2, constitution: 1, strength: -1 }, "any"],
  [
    "gnoll",
    115,
    { constitution: 2, wisdom: 1, intelligence: -1 },
    ["allihanna", "hyninn", "marah", "megalokk", "nimb", "tenebra"],
  ],
  [
    "harpy",
    201,
    { dexterity: 2, charisma: 1, intelligence: -1 },
    ["hyninn", "megalokk", "tenebra"],
  ],
  [
    "hobgoblin",
    84,
    { constitution: 2, dexterity: 1, charisma: -1 },
    ["arsenal", "megalokk", "tenebra"],
  ],
  [
    "kaijin",
    157,
    { strength: 2, constitution: 1, charisma: -2 },
    ["arsenal", "linwu"],
  ],
  [
    "kappa",
    158,
    { dexterity: 2, constitution: 1, charisma: -1 },
    ["hyninn", "lena", "linwu", "oceano"],
  ],
  [
    "kobold",
    182,
    { dexterity: 2, strength: -1 },
    ["kallyadranoch", "khalmyr", "lena", "megalokk", "tenebra"],
  ],
  [
    "nezumi",
    162,
    { constitution: 2, dexterity: 1, intelligence: -1 },
    ["arsenal", "megalokk", "tenebra"],
  ],
  [
    "ogre",
    40,
    { strength: 3, constitution: 2, intelligence: -1, charisma: -1 },
    ["allihanna", "arsenal", "megalokk", "tenebra"],
  ],
  [
    "orc",
    33,
    { strength: 2, constitution: 1, intelligence: -1 },
    ["allihanna", "arsenal", "megalokk", "nimb", "tenebra"],
  ],
  [
    "pteros",
    267,
    { wisdom: 2, dexterity: 1, intelligence: -1 },
    ["allihanna", "lena", "marah", "wynna"],
  ],
  [
    "tabrachi",
    37,
    { constitution: 2, strength: 1, charisma: -1 },
    ["allihanna", "megalokk", "nimb", "sszzaas", "tenebra"],
  ],
  [
    "tengu",
    164,
    { dexterity: 2, intelligence: 1 },
    ["arsenal", "khalmyr", "linwu", "tannaToh", "valkaria", "wynna"],
  ],
  [
    "dwarf-trog",
    39,
    { constitution: 2, strength: 1, dexterity: -1, intelligence: -1 },
    null,
  ],
  [
    "velocis",
    268,
    { dexterity: 2, wisdom: 1, intelligence: -1 },
    ["allihanna", "lena", "marah"],
  ],
  [
    "voracis",
    270,
    { dexterity: 2, constitution: 1, intelligence: -1 },
    ["allihanna", "arsenal", "megalokk"],
  ],
];

const ZERO = {
  strength: 0,
  dexterity: 0,
  constitution: 0,
  intelligence: 0,
  wisdom: 0,
  charisma: 0,
};
const FLEXIBLE_ALL = Object.keys(ZERO);

const bookRaces = Object.values(races).filter(
  ({ source }) => source === SOURCE_THREATS_OF_ARTON,
);

describe("Ameaças de Arton — raças", () => {
  test("traz as 28 raças jogáveis do livro, todas com página e descrições", () => {
    expect(bookRaces).toHaveLength(28);

    for (const race of bookRaces) {
      expect(race.sourcePage).toBeGreaterThan(0);
      expect(() => getRaceFeatureDetails(race.id)).not.toThrow();
      expect(getRaceFeatureDetails(race.id).length).toBeGreaterThan(0);
    }
  });

  test.each(BOOK_RACES)(
    "%s: modificadores, página e devotos conferem com a Tabela A-1",
    (id, page, modifiers, devotees) => {
      const race = races[id];

      expect(race.source).toBe(SOURCE_THREATS_OF_ARTON);
      expect(race.sourcePage).toBe(page);
      expect(applyRaceModifiers(ZERO, id)).toEqual({ ...ZERO, ...modifiers });

      expect(race.devotees ?? null).toEqual(devotees);
    },
  );

  test("kallyanach: +2 em um atributo ou +1 em dois", () => {
    expect(
      applyRaceModifiers(ZERO, "kallyanach", {
        flexibleAttributes: ["wisdom"],
      }),
    ).toEqual({ ...ZERO, wisdom: 2 });
    expect(
      applyRaceModifiers(ZERO, "kallyanach", {
        flexibleAttributes: ["wisdom", "charisma"],
      }),
    ).toEqual({ ...ZERO, wisdom: 1, charisma: 1 });
    expect(() =>
      applyRaceModifiers(ZERO, "kallyanach", {
        flexibleAttributes: ["wisdom", "charisma", "strength"],
      }),
    ).toThrow();
  });

  test("meio-orc: Força +2 e +1 em outro atributo, exceto Carisma", () => {
    expect(
      applyRaceModifiers(ZERO, "half-orc", {
        flexibleAttributes: ["dexterity"],
      }),
    ).toEqual({ ...ZERO, strength: 2, dexterity: 1 });
    expect(() =>
      applyRaceModifiers(ZERO, "half-orc", {
        flexibleAttributes: ["charisma"],
      }),
    ).toThrow();
  });

  test("minauro: Força +1 e +1 em dois atributos", () => {
    expect(
      applyRaceModifiers(ZERO, "minauro", {
        flexibleAttributes: ["wisdom", "charisma"],
      }),
    ).toEqual({ ...ZERO, strength: 1, wisdom: 1, charisma: 1 });
  });

  test("yidishan: +1 em três atributos (exceto Carisma) e Carisma –2", () => {
    expect(
      applyRaceModifiers(ZERO, "yidishan", {
        flexibleAttributes: ["strength", "dexterity", "wisdom"],
      }),
    ).toEqual({ ...ZERO, strength: 1, dexterity: 1, wisdom: 1, charisma: -2 });
    expect(races.yidishan.flexibleBonuses.allowedAttributes).not.toContain(
      "charisma",
    );
  });

  test("nagah: o conjunto de atributos depende do gênero escolhido", () => {
    expect(applyRaceModifiers(ZERO, "nagah", { attributeSet: "male" })).toEqual(
      {
        ...ZERO,
        strength: 1,
        dexterity: 1,
        constitution: 1,
      },
    );
    expect(
      applyRaceModifiers(ZERO, "nagah", { attributeSet: "female" }),
    ).toEqual({
      ...ZERO,
      intelligence: 1,
      wisdom: 1,
      charisma: 1,
    });
    expect(() => applyRaceModifiers(ZERO, "nagah", {})).toThrow();
  });

  test("moreau: cada herança dá +1 no seu atributo, mais +1 em dois outros", () => {
    const heritages = races.moreau.choices.lineage;

    expect(heritages).toHaveLength(12);

    const expected = {
      owl: "wisdom",
      hyena: "wisdom",
      fox: "intelligence",
      snake: "intelligence",
      buffalo: "strength",
      rabbit: "dexterity",
      crocodile: "constitution",
      cat: "charisma",
      lion: "strength",
      wolf: "charisma",
      bat: "dexterity",
      bear: "constitution",
    };

    for (const lineage of heritages) {
      const result = applyRaceModifiers(ZERO, "moreau", {
        lineage,
        flexibleAttributes: ["strength", "charisma"],
      });

      expect(result[expected[lineage]]).toBeGreaterThanOrEqual(1);
      expect(Object.values(result).reduce((a, b) => a + b, 0)).toBe(3);
    }

    expect(FLEXIBLE_ALL).toHaveLength(6);
  });

  test("moreau: habilidades e bônus em perícia seguem a herança", () => {
    const owl = getRaceFeatureDetails("moreau", { lineage: "owl" }).map(
      ({ id }) => id,
    );

    expect(owl).toEqual([
      "moreau-heritage",
      "moreau-owl-watcher",
      "moreau-claws",
      "moreau-owl-wisdom",
    ]);
    expect(races.moreau.traits.owl.skillBonuses).toEqual({
      perception: 2,
      will: 2,
    });
  });

  test("soterrado: herda do osteon e troca as duas habilidades de morto-vivo", () => {
    const { features, traits, flexibleBonuses } = races.soterrado;

    expect(flexibleBonuses).toEqual(races.osteon.flexibleBonuses);
    expect(features).not.toContain("bone-armor");
    expect(features).not.toContain("posthumous-memory");
    expect(features).toContain("soterrado-ice-casket");
    expect(traits.damageReduction).toEqual({
      cutting: 5,
      piercing: 5,
      cold: 10,
    });
    expect(races.soterrado.choices).toBeUndefined();
  });

  test("trog anão: sem o bônus de Defesa e de Furtividade do trog", () => {
    const { traits } = races["dwarf-trog"];

    expect(traits.defenseBonus).toBeUndefined();
    expect(traits.stealthBonusWithoutArmorOrHeavyClothing).toBeUndefined();
    expect(traits.movement).toBe(6);
    expect(traits.ignoresArmorAndLoadMovementPenalty).toBe(true);
  });

  test("devotos: lista própria, 'any' e herança de outra raça", () => {
    const ok = (deityId, raceId) =>
      canChooseDeity({ deityId, raceId, classIds: [] }).eligible;

    expect(ok("megalokk", "bugbear")).toBe(true);
    expect(ok("khalmyr", "bugbear")).toBe(false);
    expect(ok("khalmyr", "finntroll")).toBe(true);
    expect(ok("lena", "dwarf-trog")).toBe(ok("lena", "trog"));
    expect(ok("tenebra", "soterrado")).toBe(ok("tenebra", "osteon"));
  });

  test("orc: soma a Força aos pontos de vida", () => {
    const stats = (raceId, strength) =>
      calculateDerivedStats({
        attributes: { ...ZERO, strength, constitution: 1 },
        classId: "warrior",
        raceId,
      }).maximumHitPoints;

    expect(stats("orc", 3) - stats("orc", 0)).toBe(3);
    expect(stats("minotaur", 3) - stats("minotaur", 0)).toBe(0);
  });

  test("tamanho e deslocamento vêm dos traços", () => {
    const derived = (raceId) =>
      calculateDerivedStats({ attributes: ZERO, classId: "warrior", raceId });

    expect(derived("centaur").size).toBe("large");
    expect(derived("centaur").movement.land).toBe(12);
    expect(derived("nezumi").size).toBe("small");
    expect(derived("pteros").movement.flight.movement).toBe(12);
    expect(derived("velocis").movement.land).toBe(12);
  });

  test("kobolds: Talentos do Bando exigem dois talentos e respeitam pré-requisitos", () => {
    const resolve = (flockTalents) =>
      resolveRaceChoices({ raceId: "kobold", selections: { flockTalents } });

    expect(resolve(["amontoados", "tatica-de-enxame"]).valid).toBe(true);
    expect(resolve(["organizadinhos", "os-do-fundo"]).valid).toBe(true);
    expect(resolve(["os-do-fundo", "amontoados"]).valid).toBe(false);
    expect(resolve(["tatica-de-enxame", "diferentao"]).valid).toBe(false);
    expect(resolve(["amontoados"]).valid).toBe(false);
    expect(resolve(["amontoados", "amontoados"]).valid).toBe(false);
    expect(resolve(["amontoados", "invalido"]).valid).toBe(false);
  });

  test("kallyanach: herança dracônica e duas bênçãos", () => {
    const resolve = (dragonHeritage, dragonBlessings) =>
      resolveRaceChoices({
        raceId: "kallyanach",
        selections: { dragonHeritage, dragonBlessings },
      });

    expect(resolve("fire", ["dragon-breath", "draconic-senses"]).valid).toBe(
      true,
    );
    expect(resolve("sound", ["dragon-breath", "draconic-senses"]).valid).toBe(
      false,
    );
    expect(resolve("fire", ["dragon-breath"]).valid).toBe(false);
    // Armamento Kallyanach exige a arma natural escolhida.
    expect(resolve("fire", ["armament", "dragon-breath"]).valid).toBe(false);
    expect(
      resolveRaceChoices({
        raceId: "kallyanach",
        selections: {
          dragonHeritage: "fire",
          dragonBlessings: ["armament", "dragon-breath"],
          powerOptions: { armament: { weapon: "tail" } },
        },
      }).valid,
    ).toBe(true);
  });

  test("minauro: Plurivalente exige um poder geral válido", () => {
    expect(
      resolveRaceChoices({
        raceId: "minauro",
        selections: { generalPower: "inexistente" },
      }).errors[0],
    ).toContain("Plurivalente");
  });

  test("hobgoblin: treinado em Guerra; ceratops: perícia restrita", () => {
    expect(races.hobgoblin.traits.fixedTrainedSkills).toEqual(["war"]);
    expect(races.ceratops.traits.bonusTrainedSkillOptions).toEqual([
      "medicine",
      "intimidation",
      "craft",
      "survival",
    ]);
  });

  test("mashin: chassi de golem com +1 em dois atributos e sem origem", () => {
    expect(
      applyRaceModifiers(ZERO, "mashin", {
        flexibleAttributes: ["dexterity", "wisdom"],
      }),
    ).toEqual({ ...ZERO, strength: 1, charisma: -1, dexterity: 1, wisdom: 1 });
    expect(races.mashin.sourcePage).toBe(160);
    expect(raceAllowsOrigin("mashin")).toBe(false);
    expect(raceAllowsOrigin("golem")).toBe(false);
    expect(raceAllowsOrigin("human")).toBe(true);
    expect(races.mashin.traits.size).toBeUndefined();
    expect(races.mashin.traits.creatureType).toBe("construct");
  });

  test("mashin: duas perícias, ou uma se trocar por uma maravilha mecânica", () => {
    expect(getRaceBonusSkillCount("mashin", {})).toBe(2);
    expect(getRaceBonusSkillCount("mashin", { mechanicalWonder: "" })).toBe(2);
    expect(
      getRaceBonusSkillCount("mashin", { mechanicalWonder: "mana-dynamo" }),
    ).toBe(1);
    expect(getRaceBonusSkillCount("hobgoblin", {})).toBe(0);
  });

  test("mashin: maravilha mecânica é opcional e precisa ser válida", () => {
    const resolve = (mechanicalWonder) =>
      resolveRaceChoices({
        raceId: "mashin",
        selections: {
          energySource: "steam",
          generalPower: "esquiva",
          mechanicalWonder,
        },
      });

    expect(resolve(undefined).valid).toBe(true);
    expect(resolve("").valid).toBe(true);
    expect(resolve("improved-legs").valid).toBe(true);
    expect(resolve("inventada").valid).toBe(false);
    expect(races.mashin.choices.mechanicalWonder).toHaveLength(10);
  });

  test("mashin: devotos de Lin-Wu, Tanna-Toh e Wynna (lista atualizada de Deuses de Arton, p. 34)", () => {
    expect(races.mashin.devotees).toEqual(["linwu", "tannaToh", "wynna"]);
    expect(
      canChooseDeity({ deityId: "linwu", raceId: "mashin", classIds: [] })
        .eligible,
    ).toBe(true);
    expect(
      canChooseDeity({ deityId: "khalmyr", raceId: "mashin", classIds: [] })
        .eligible,
    ).toBe(false);
  });
});
