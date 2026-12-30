import {
  getOriginEquipmentErrors,
  getOriginStartingEquipment,
  resolveOriginStartingEquipment,
} from "@/features/character-sheet/lib/rules/origin-equipment.ts";

describe("features/character-sheet/lib/rules/origin-equipment.ts", () => {
  describe(".getOriginStartingEquipment()", () => {
    test("Com origem inexistente", () => {
      expect(() => getOriginStartingEquipment("unknown")).toThrow(
        "Equipamento inicial não encontrado para a origem: unknown.",
      );
    });
  });

  describe(".resolveOriginStartingEquipment()", () => {
    test("Com origem de itens fixos", () => {
      expect(resolveOriginStartingEquipment({ originId: "acolyte" })).toEqual({
        valid: true,
        errors: [],
        selected: [{ item: "Símbolo sagrado" }, { item: "Traje de sacerdote" }],
      });
    });

    test("Com alternativa válida, inválida e ausente", () => {
      const resolve = (choices: Record<number, string | undefined>) =>
        resolveOriginStartingEquipment({ originId: "animal-friend", choices });
      expect(resolve({ 0: "Cavalo" })).toEqual({
        valid: true,
        errors: [],
        selected: [{ item: "Cavalo" }],
      });
      for (const choices of [{ 0: "Dragão" }, {}]) {
        expect(resolve(choices)).toEqual({
          valid: false,
          errors: ["Escolha uma opção válida para o item inicial 1."],
          selected: [],
        });
      }
    });

    test("Com itens do Amnésico até T$ 500", () => {
      expect(
        resolveOriginStartingEquipment({
          originId: "amnesiac",
          choices: {
            0: [
              { item: "Adaga antiga", value: 20 },
              { item: "Medalhão misterioso", value: 480 },
            ],
          },
        }),
      ).toMatchObject({ valid: true });
    });

    test("Com itens do Amnésico acima de T$ 500", () => {
      expect(
        resolveOriginStartingEquipment({
          originId: "amnesiac",
          choices: {
            0: [{ item: "Relíquia", value: 501 }],
          },
        }).valid,
      ).toBe(false);
    });

    test("Com item do Artesão no limite e acima dele", () => {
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

    test("Com perícia dentro e fora da lista do Estudioso", () => {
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

    test("Com perícia do Forasteiro de Carisma, de outro atributo e inexistente", () => {
      const isValid = (skillId: string) =>
        resolveOriginStartingEquipment({
          originId: "outsider",
          choices: { 1: skillId },
        }).valid;
      expect(["diplomacy", "mysticism", "invalid-skill"].map(isValid)).toEqual([
        true,
        false,
        false,
      ]);
    });

    test("Com valor não finito ou nome vazio", () => {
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

    test("Com perícia que exige treinamento, sem treinamento", () => {
      const result = resolveOriginStartingEquipment({
        originId: "scholar",
        choices: { 0: "war" },
        trainedSkillIds: [],
      });

      expect(result.valid).toBe(false);
      expect(result.errors[0]).toContain("exige treinamento");
    });

    test("Com perícia que exige treinamento, treinada", () => {
      const result = resolveOriginStartingEquipment({
        originId: "scholar",
        choices: { 0: "war" },
        trainedSkillIds: ["war"],
      });

      expect(result.valid).toBe(true);
    });
  });

  describe(".getOriginEquipmentErrors()", () => {
    const pending = ["Escolha um item válido de até T$ 100."];
    const getErrors = (
      originId: string,
      item?: string,
      savedOriginId = originId,
    ) =>
      getOriginEquipmentErrors({
        originId,
        startingEquipment: {
          classId: "warrior",
          originId: savedOriginId,
          choices: { origin: { 0: { item, value: "100" } } },
        },
      });

    test("Antes de chegar ao equipamento, nada falta", () => {
      expect(
        getOriginEquipmentErrors({
          originId: "refugee",
          startingEquipment: undefined,
        }),
      ).toEqual([]);
    });

    test("Com a escolha feita e em branco", () => {
      expect(getErrors("refugee", "Joia")).toEqual([]);
      expect(getErrors("refugee")).toEqual(pending);
    });

    test("Com a origem trocada depois, vale a pendência da nova", () => {
      expect(getErrors("refugee", "Joia", "acolyte")).toEqual(pending);
      expect(getErrors("acolyte", undefined, "refugee")).toEqual([]);
    });
  });
});
