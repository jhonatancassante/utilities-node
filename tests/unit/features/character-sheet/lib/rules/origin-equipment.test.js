import {
  getOriginStartingEquipment,
  resolveOriginStartingEquipment,
} from "@/features/character-sheet/lib/rules/origin-equipment.js";

describe("features/character-sheet/lib/rules/origin-equipment.js", () => {
  describe(".getOriginStartingEquipment()", () => {
    test("Retorna os itens fixos de uma origem", () => {
      expect(getOriginStartingEquipment("acolyte")).toEqual([
        { item: "Símbolo sagrado" },
        { item: "Traje de sacerdote" },
      ]);
    });

    test("Retorna erro para origem inexistente", () => {
      expect(() => getOriginStartingEquipment("unknown")).toThrow(
        "Equipamento inicial não encontrado para a origem: unknown.",
      );
    });
  });

  describe(".resolveOriginStartingEquipment()", () => {
    test("Exige a escolha de uma opção quando a origem oferece alternativas", () => {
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

    test("Permite ao Amnésico escolher itens até T$ 500", () => {
      expect(
        resolveOriginStartingEquipment({
          originId: "amnesiac",
          choices: {
            0: [
              { item: "Adaga antiga", value: 20 },
              { item: "Medalhão misterioso", value: 300 },
            ],
          },
        }),
      ).toMatchObject({ valid: true });
    });

    test("Rejeita itens do Amnésico acima do limite de T$ 500", () => {
      expect(
        resolveOriginStartingEquipment({
          originId: "amnesiac",
          choices: {
            0: [{ item: "Relíquia", value: 501 }],
          },
        }).valid,
      ).toBe(false);
    });

    test("Valida o valor do item escolhido pelo Artesão", () => {
      expect(
        resolveOriginStartingEquipment({
          originId: "artisan",
          choices: { 1: { item: "Ferramenta artesanal", value: 50 } },
        }).valid,
      ).toBe(true);

      expect(
        resolveOriginStartingEquipment({
          originId: "artisan",
          choices: { 1: { item: "Armadura", value: 51 } },
        }).valid,
      ).toBe(false);
    });

    test("Valida a perícia beneficiada pela coleção de livros do Estudioso", () => {
      expect(
        resolveOriginStartingEquipment({
          originId: "scholar",
          choices: { 0: "knowledge" },
        }).valid,
      ).toBe(true);

      expect(
        resolveOriginStartingEquipment({
          originId: "scholar",
          choices: { 0: "diplomacy" },
        }).valid,
      ).toBe(false);
    });

    test("Permite ao Forasteiro escolher uma perícia baseada em Carisma", () => {
      expect(
        resolveOriginStartingEquipment({
          originId: "outsider",
          choices: { 1: "diplomacy" },
        }).valid,
      ).toBe(true);
    });

    test("Rejeita perícia que não seja baseada em Carisma para o Forasteiro", () => {
      expect(
        resolveOriginStartingEquipment({
          originId: "outsider",
          choices: { 1: "mysticism" },
        }).valid,
      ).toBe(false);
    });

    test("Rejeita perícia inexistente para o bônus do Forasteiro", () => {
      expect(
        resolveOriginStartingEquipment({
          originId: "outsider",
          choices: { 1: "invalid-skill" },
        }).valid,
      ).toBe(false);
    });

    test("Rejeita valores não finitos ou nomes vazios em itens escolhidos", () => {
      expect(
        resolveOriginStartingEquipment({
          originId: "amnesiac",
          choices: { 0: [{ item: "Relíquia", value: Number.NaN }] },
        }).valid,
      ).toBe(false);

      expect(
        resolveOriginStartingEquipment({
          originId: "artisan",
          choices: { 1: { item: " ", value: 10 } },
        }).valid,
      ).toBe(false);
    });
  });

  describe(".resolveOriginStartingEquipment() com perícias treinadas", () => {
    test("Recusa perícia exclusiva de treinados sem treinamento", () => {
      const result = resolveOriginStartingEquipment({
        originId: "scholar",
        choices: { 0: "war" },
        trainedSkillIds: [],
      });

      expect(result.valid).toBe(false);
      expect(result.errors[0]).toContain("exige treinamento");
    });

    test("Aceita a perícia quando o personagem é treinado", () => {
      const result = resolveOriginStartingEquipment({
        originId: "scholar",
        choices: { 0: "war" },
        trainedSkillIds: ["war"],
      });

      expect(result.valid).toBe(true);
    });
  });
});
