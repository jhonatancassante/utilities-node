import { getRaceFeatureDetails } from "@/features/character-sheet/lib/rules/data/races.js";

describe("features/character-sheet/lib/rules/data/races.js", () => {
  describe(".getRaceFeatureDetails()", () => {
    test("Cria da Tormenta cita os lefeu (e não os lefou), como no livro", () => {
      const feature = getRaceFeatureDetails("lefou").find(
        ({ id }) => id === "spawn-of-tormenta",
      );

      expect(feature.description).toContain(
        "causados por lefeu e pela Tormenta",
      );
    });

    test("Suraggel sem linhagem recebe só a herança divina", () => {
      expect(getRaceFeatureDetails("suraggel", {}).map(({ id }) => id)).toEqual(
        ["divine-heritage"],
      );
    });

    test("Suraggel aggelus acrescenta Luz Sagrada", () => {
      expect(
        getRaceFeatureDetails("suraggel", { lineage: "aggelus" }).map(
          ({ id }) => id,
        ),
      ).toEqual(["divine-heritage", "holy-light"]);
    });

    test("Suraggel sulfure acrescenta Sombras Profanas", () => {
      expect(
        getRaceFeatureDetails("suraggel", { lineage: "sulfure" }).map(
          ({ id }) => id,
        ),
      ).toEqual(["divine-heritage", "unholy-shadows"]);
    });

    test("Raça sem habilidades condicionais devolve todas as suas habilidades", () => {
      expect(getRaceFeatureDetails("dwarf").map(({ id }) => id)).toEqual([
        "rock-knowledge",
        "slow-and-steady",
        "tough-as-stone",
        "heredrimm-tradition",
      ]);
    });
  });
});
