import { resolveSorcererBloodline } from "@/features/tormenta20-character-creator/lib/rules-engine/bloodlines.js";

describe("linhagens sobrenaturais do Feiticeiro", () => {
  test("valida o tipo de dano da linhagem dracônica", () => {
    expect(
      resolveSorcererBloodline({
        bloodlineId: "draconic",
        characterChoices: { damageType: "fire" },
      }),
    ).toMatchObject({ valid: true, rules: { damageResistance: 5 } });
  });

  test("exige uma magia de 1º círculo para a linhagem feérica básica", () => {
    expect(
      resolveSorcererBloodline({ bloodlineId: "fey" }).valid,
    ).toBe(false);
  });

  test("exige uma magia por poder da Tormenta na herança rubra aprimorada", () => {
    expect(
      resolveSorcererBloodline({
        bloodlineId: "red",
        tier: "improved",
        characterChoices: {
          tormentaPowerCount: 2,
          spellIds: ["alarme"],
        },
      }).valid,
    ).toBe(false);
  });
});
