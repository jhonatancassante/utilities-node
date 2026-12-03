import {
  getOriginStartingEquipment,
  resolveOriginStartingEquipment,
} from "@/features/tormenta20-character-creator/lib/rules-engine/origin-equipment.js";

describe("equipamentos iniciais por origem", () => {
  test("retorna os itens fixos de uma origem", () => {
    expect(getOriginStartingEquipment("acolyte")).toEqual([
      { item: "Símbolo sagrado" },
      { item: "Traje de sacerdote" },
    ]);
  });

  test("exige a escolha de uma opção quando a origem oferece alternativas", () => {
    expect(
      resolveOriginStartingEquipment({
        originId: "animal-friend",
        choices: { 0: "Cavalo" },
      }),
    ).toEqual({
      valid: true,
      errors: [],
      selected: [{ item: "Cavalo" }],
    });
  });

  test("rejeita uma opção que não pertence à origem", () => {
    expect(
      resolveOriginStartingEquipment({
        originId: "animal-friend",
        choices: { 0: "Dragão" },
      }).valid,
    ).toBe(false);
  });

  test("retorna erro para origem inexistente", () => {
    expect(() => getOriginStartingEquipment("unknown")).toThrow(
      "Equipamento inicial não encontrado para a origem: unknown.",
    );
  });
});
