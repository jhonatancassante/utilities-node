import { validateCharacterProgression } from "@/features/tormenta20-character-creator/lib/character-progression.js";

describe("progressão de personagens de Tormenta20", () => {
  test("aceita personagem de 1º nível na classe inicial", () => {
    const result = validateCharacterProgression({
      levels: [{ classId: "warrior" }],
      attributes: { constitution: 1, dexterity: 2 },
      raceId: "human",
    });

    expect(result.valid).toBe(true);
    expect(result.characterLevel).toBe(1);
    expect(result.primaryClassId).toBe("warrior");
    expect(result.classLevels).toEqual({ warrior: 1 });
    expect(result.stats.maximumHitPoints).toBe(26);
  });

  test("exige uma escolha de poder a partir do 2º nível", () => {
    const result = validateCharacterProgression({
      levels: [{ classId: "warrior" }, { classId: "warrior" }],
      attributes: { constitution: 0, dexterity: 1 },
    });

    expect(result.valid).toBe(false);
    expect(result.errors).toContain("Escolha um poder para o 2º nível.");
  });

  test("valida pré-requisitos de poderes gerais na progressão", () => {
    const result = validateCharacterProgression({
      levels: [
        { classId: "warrior" },
        { classId: "warrior", power: { type: "general", id: "esquiva" } },
      ],
      attributes: { constitution: 0, dexterity: 0 },
    });

    expect(result.valid).toBe(false);
    expect(result.errors[0]).toContain("Pré-requisitos não atendidos para Esquiva");
  });

  test("aceita progressão multiclasse e calcula os níveis por classe", () => {
    const result = validateCharacterProgression({
      levels: [
        { classId: "arcanist" },
        {
          classId: "arcanist",
          power: { type: "class", id: "arcane-battle" },
        },
        {
          classId: "warrior",
          power: { type: "general", id: "esquiva" },
        },
      ],
      attributes: { constitution: 1, dexterity: 1, intelligence: 2 },
      classChoices: { arcanist: { magicPath: "mago" } },
    });

    expect(result.valid).toBe(true);
    expect(result.characterLevel).toBe(3);
    expect(result.primaryClassId).toBe("arcanist");
    expect(result.classLevels).toEqual({ arcanist: 2, warrior: 1 });
    expect(result.stats.maximumHitPoints).toBe(17);
    expect(result.selectedPowers.class).toEqual(["arcane-battle"]);
    expect(result.selectedPowers.general).toEqual(["esquiva"]);
  });

  test("impede repetir poder geral não repetível", () => {
    const result = validateCharacterProgression({
      levels: [
        { classId: "warrior" },
        { classId: "warrior", power: { type: "general", id: "esquiva" } },
        { classId: "warrior", power: { type: "general", id: "esquiva" } },
      ],
      attributes: { constitution: 0, dexterity: 1 },
    });

    expect(result.valid).toBe(false);
    expect(result.errors).toContain(
      "Nível 3: Esquiva não pode ser escolhido mais de uma vez.",
    );
  });

  test("rejeita personagem acima do 20º nível", () => {
    const levels = Array.from({ length: 21 }, () => ({
      classId: "warrior",
      power: { type: "general", id: "esquiva" },
    }));
    levels[0] = { classId: "warrior" };

    const result = validateCharacterProgression({ levels });

    expect(result.valid).toBe(false);
    expect(result.errors).toContain("O personagem não pode ultrapassar o 20º nível.");
  });
});
