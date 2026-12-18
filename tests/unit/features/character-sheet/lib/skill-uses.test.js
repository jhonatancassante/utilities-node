import {
  skillUses,
  getSkillUses,
} from "@/features/character-sheet/lib/rules/data/skill-uses.js";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.js";
import {
  filterOptions,
  normalizeSearch,
} from "@/features/character-sheet/components/PowerChoiceList";

describe("features/character-sheet/lib/rules/data/skill-uses.js", () => {
  describe(".getSkillUses()", () => {
    test("toda perícia do catálogo tem ao menos um uso", () => {
      const missing = Object.keys(skills).filter(
        (id) => getSkillUses(id).length === 0,
      );
      expect(missing).toEqual([]);
    });

    test("todo id de uso corresponde a uma perícia existente", () => {
      const unknown = Object.keys(skillUses).filter((id) => !skills[id]);
      expect(unknown).toEqual([]);
    });

    test("Acrobacia traz Amortecer Queda com CD 15 e apenas treinado", () => {
      const use = getSkillUses("acrobatics").find(
        ({ name }) => name === "Amortecer Queda",
      );
      expect(use).toMatchObject({ cd: "15", trainedOnly: true });
    });

    test("todo uso tem nome, CD em texto e resumo preenchidos", () => {
      const invalid = Object.entries(skillUses).flatMap(([id, items]) =>
        items
          .filter(
            (use) =>
              !use.name ||
              typeof use.cd !== "string" ||
              typeof use.trainedOnly !== "boolean" ||
              use.summary.length < 20,
          )
          .map((use) => `${id}:${use.name}`),
      );
      expect(invalid).toEqual([]);
    });

    test("nomes de uso não se repetem dentro da mesma perícia", () => {
      const repeated = Object.entries(skillUses).filter(
        ([, items]) =>
          new Set(items.map(({ name }) => name)).size !== items.length,
      );
      expect(repeated).toEqual([]);
    });

    test("traz os usos que o livro descreve em Acrobacia, Ofício e Ladinagem", () => {
      const names = (id) => getSkillUses(id).map(({ name }) => name);
      expect(names("acrobatics")).toEqual(
        expect.arrayContaining([
          "Escapar",
          "Passar por Inimigo",
          "Levantar-se Rapidamente",
        ]),
      );
      expect(names("craft")).toEqual(
        expect.arrayContaining([
          "Consertar",
          "Fabricar",
          "Identificar",
          "Sustento",
        ]),
      );
      expect(names("thievery")).toEqual(
        expect.arrayContaining([
          "Abrir Fechadura",
          "Ocultar",
          "Punga",
          "Sabotar",
        ]),
      );
    });

    test("usos que exigem treinamento no livro estão marcados", () => {
      const trained = (id) =>
        getSkillUses(id)
          .filter(({ trainedOnly }) => trainedOnly)
          .map(({ name }) => name);
      expect(trained("acrobatics")).toEqual([
        "Amortecer Queda",
        "Levantar-se Rapidamente",
        "Passar por Espaço Apertado",
      ]);
      expect(trained("survival")).toEqual(["Rastrear"]);
      expect(trained("insight")).toEqual(["Pressentimento"]);
    });

    test("perícia desconhecida volta lista vazia", () => {
      expect(getSkillUses("nope")).toEqual([]);
    });
  });

  describe(".filterOptions()", () => {
    test("ignora acentos e maiúsculas", () => {
      expect(normalizeSearch("  Ação ")).toBe("acao");
    });

    test("filtra pelo nome", () => {
      const options = [{ name: "Acuidade com Arma" }, { name: "Esquiva" }];
      expect(filterOptions(options, "acui")).toEqual([options[0]]);
      expect(filterOptions(options, "")).toEqual(options);
    });
  });
});
