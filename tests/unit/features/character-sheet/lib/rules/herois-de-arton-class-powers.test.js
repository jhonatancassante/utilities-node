import { heroesClassPowers } from "features/character-sheet/lib/rules/data/books/herois-de-arton/class-powers/index.js";
import {
  classPowers,
  getClassPowers,
} from "features/character-sheet/lib/rules/data/class-powers/index.js";
import { spells } from "features/character-sheet/lib/rules/data/spells/index.js";
import { evaluateClassPowerRequirements } from "features/character-sheet/lib/rules/class-powers.js";

const allSpellIds = new Set(spells.map((spell) => spell.id));

describe("poderes de classe de Heróis de Arton", () => {
  it("cobre as 14 classes do Livro Base", () => {
    expect(Object.keys(heroesClassPowers).sort()).toEqual(
      [
        "arcanist",
        "barbarian",
        "bard",
        "buccaneer",
        "cleric",
        "druid",
        "fighter",
        "hunter",
        "inventor",
        "knight",
        "noble",
        "paladin",
        "rogue",
        "warrior",
      ].sort(),
    );
  });

  it("não repete ids dentro de cada classe", () => {
    for (const classId of Object.keys(heroesClassPowers)) {
      const ids = getClassPowers(classId).map((power) => power.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it("todo poder referenciado em pré-requisito existe na classe", () => {
    const missing = [];
    for (const [classId, powers] of Object.entries(heroesClassPowers)) {
      const ids = new Set(getClassPowers(classId).map((power) => power.id));
      for (const power of powers) {
        for (const requirement of power.requirements) {
          if (!requirement.startsWith("power:")) {
            continue;
          }
          for (const id of requirement.slice(6).split("-or-")) {
            if (!ids.has(id) && id !== "dissipar-magia") {
              missing.push(`${classId}/${power.id} -> ${id}`);
            }
          }
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it("magias referenciadas existem", () => {
    const missing = [];
    for (const [classId, powers] of Object.entries(heroesClassPowers)) {
      for (const power of powers) {
        for (const requirement of power.requirements) {
          if (requirement.startsWith("spell:")) {
            const id = requirement.slice(6);
            if (!allSpellIds.has(id)) {
              missing.push(`${classId}/${power.id}:${id}`);
            }
          }
        }
        if (typeof power.effect?.learnSpell === "string") {
          if (!allSpellIds.has(power.effect.learnSpell)) {
            missing.push(`${classId}/${power.id}:${power.effect.learnSpell}`);
          }
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it("os poderes novos aparecem junto com os do Livro Base", () => {
    expect(classPowers.rogue.some((p) => p.id === "crime-king")).toBe(true);
    expect(classPowers.rogue.some((p) => p.id === "assassinate")).toBe(true);
  });

  it("confere os novos pré-requisitos prefix, druid-of e not-power", () => {
    const find = (cls, id) => getClassPowers(cls).find((p) => p.id === id);
    const master = find("fighter", "combination-master");
    expect(
      evaluateClassPowerRequirements("fighter", master, {
        classLevel: 5,
        classPowerIds: ["combo-one-two"],
      }).eligible,
    ).toBe(false);
    expect(
      evaluateClassPowerRequirements("fighter", master, {
        classLevel: 5,
        classPowerIds: ["combo-stomach", "combo-knee-kick"],
      }).eligible,
    ).toBe(true);

    const shaman = find("druid", "mystic-shaman");
    expect(
      evaluateClassPowerRequirements("druid", shaman, {
        classLevel: 5,
        classPowerIds: ["wild-shape"],
      }).eligible,
    ).toBe(false);
  });

  it("poder do paladino com requisito de sangue/linhagem: bloodline", () => {
    const apotheosis = getClassPowers("arcanist").find((p) =>
      p.requirements.some((r) => r.startsWith("bloodline:")),
    );
    expect(apotheosis).toBeDefined();
    expect(
      evaluateClassPowerRequirements("arcanist", apotheosis, {
        classLevel: 17,
        classPowerIds: ["superior-heritage"],
        bloodlineId: "none",
      }).eligible,
    ).toBe(false);
  });
});
