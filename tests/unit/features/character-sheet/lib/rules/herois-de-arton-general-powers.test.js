import { generalPowers } from "features/character-sheet/lib/rules/data/general-powers.js";
import { classPowers } from "features/character-sheet/lib/rules/data/class-powers/index.js";
import { tormentaPowers } from "features/character-sheet/lib/rules/data/tormenta-powers.js";
import { races } from "features/character-sheet/lib/rules/data/races.js";
import { evaluateRequirements } from "features/character-sheet/lib/rules/choices.js";
import { formatGeneralPowerRequirement } from "features/character-sheet/lib/requirement-descriptions.js";
import { SOURCE_HEROES_OF_ARTON } from "features/character-sheet/lib/rules/data/sources.js";

const heroesPowers = Object.values(generalPowers).filter(
  ({ source }) => source === SOURCE_HEROES_OF_ARTON,
);
const byCategory = (category) =>
  heroesPowers.filter((power) => power.category === category);

const collect = (requirement, found = []) => {
  if (!requirement || typeof requirement !== "object") {
    return found;
  }
  found.push(requirement);
  for (const item of [...(requirement.all || []), ...(requirement.any || [])]) {
    collect(item, found);
  }
  return found;
};

describe("poderes gerais de Heróis de Arton", () => {
  it("traz as categorias do livro", () => {
    expect(byCategory("combat")).toHaveLength(25);
    expect(byCategory("destiny")).toHaveLength(13);
    expect(byCategory("magic")).toHaveLength(14);
    expect(byCategory("race")).toHaveLength(77);
    expect(byCategory("group")).toHaveLength(20);
    expect(
      Object.values(tormentaPowers).filter(
        ({ source }) => source === SOURCE_HEROES_OF_ARTON,
      ),
    ).toHaveLength(6);
  });

  it("os pré-requisitos de poder, raça e magia apontam para ids existentes", () => {
    const missing = [];
    for (const power of [
      ...heroesPowers,
      ...Object.values(tormentaPowers).filter(
        ({ source }) => source === SOURCE_HEROES_OF_ARTON,
      ),
    ]) {
      for (const requirement of collect(power.requirements)) {
        if (
          requirement.power &&
          !generalPowers[requirement.power] &&
          !tormentaPowers[requirement.power] &&
          !classPowers.fighter.some(({ id }) => id === requirement.power)
        ) {
          missing.push(`${power.id} -> ${requirement.power}`);
        }
        for (const raceId of [
          ...(requirement.races || []),
          ...(requirement.notRaces || []),
        ]) {
          // Naidora é id reservado em Deuses de Arton, ainda sem raça própria.
          if (!races[raceId] && raceId !== "naidora") {
            missing.push(`${power.id} -> raça ${raceId}`);
          }
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it("poder de raça só fica disponível para a raça certa", () => {
    const { requirements } = generalPowers["conforto-do-aco"];
    expect(
      evaluateRequirements(requirements, { raceId: "dwarf" }).eligible,
    ).toBe(true);
    expect(evaluateRequirements(requirements, { raceId: "elf" })).toEqual({
      eligible: false,
      missing: ["raça dwarf"],
    });
    expect(formatGeneralPowerRequirement("raça dwarf")).toBe("Raça: Anão");
  });

  it("confere linhagem e elemento escolhidos na raça", () => {
    const light = generalPowers["crianca-da-luz"].requirements;
    expect(
      evaluateRequirements(light, {
        raceId: "suraggel",
        raceChoices: { lineage: "aggelus" },
      }).eligible,
    ).toBe(true);
    expect(
      evaluateRequirements(light, {
        raceId: "suraggel",
        raceChoices: { lineage: "sulfure" },
      }).eligible,
    ).toBe(false);
    const familiar = generalPowers["familiar-de-elemento"].requirements;
    expect(
      evaluateRequirements(familiar, {
        raceId: "qareen",
        raceChoices: { elementalResistance: "fire" },
      }).eligible,
    ).toBe(true);
  });

  it("Briga de Rua aceita Briga (lutador) ou Estilo Desarmado", () => {
    const { requirements } = generalPowers["briga-de-rua"];
    expect(evaluateRequirements(requirements, { powers: [] }).eligible).toBe(
      false,
    );
    for (const power of ["brawling", "estilo-desarmado"]) {
      expect(
        evaluateRequirements(requirements, { powers: [power] }).eligible,
      ).toBe(true);
    }
  });

  it("Tradição Perdida exige não humano e magias", () => {
    const { requirements } = generalPowers["tradicao-perdida"];
    const spellcaster = { classFeatures: ["spellcasting"] };
    expect(
      evaluateRequirements(requirements, { ...spellcaster, raceId: "human" })
        .eligible,
    ).toBe(false);
    expect(
      evaluateRequirements(requirements, { ...spellcaster, raceId: "elf" })
        .eligible,
    ).toBe(true);
  });

  it("Repulsivo exige Carisma –1 ou menor; poderes da Tormenta contam", () => {
    const { requirements } = tormentaPowers.repulsivo;
    expect(
      evaluateRequirements(requirements, { attributes: { charisma: -1 } })
        .eligible,
    ).toBe(true);
    expect(
      evaluateRequirements(requirements, { attributes: { charisma: 0 } })
        .eligible,
    ).toBe(false);
    expect(
      evaluateRequirements(tormentaPowers["simetria-radial"].requirements, {
        tormentaPowers: ["carapaca", "antenas", "olhos-vermelhos"],
      }).eligible,
    ).toBe(false);
  });

  it("Espírito de União exige Exército de Um Grupo Só e outro poder de grupo", () => {
    const { requirements } = generalPowers["espirito-de-uniao"];
    expect(
      evaluateRequirements(requirements, {
        powers: ["exercito-de-um-grupo-so"],
      }).eligible,
    ).toBe(false);
    expect(
      evaluateRequirements(requirements, {
        powers: ["exercito-de-um-grupo-so", "mao-amiga"],
      }).eligible,
    ).toBe(true);
  });
});
