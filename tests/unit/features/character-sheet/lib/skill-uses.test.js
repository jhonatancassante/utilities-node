import {
  skillUses,
  getSkillUses,
} from "@/features/character-sheet/lib/rules/data/skill-uses.js";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.js";
import {
  filterOptions,
  normalizeSearch,
} from "@/features/character-sheet/components/PowerChoiceList";

describe("skill-uses", () => {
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

  test("perícia desconhecida volta lista vazia", () => {
    expect(getSkillUses("nope")).toEqual([]);
  });
});

describe("busca do combobox", () => {
  test("ignora acentos e maiúsculas", () => {
    expect(normalizeSearch("  Ação ")).toBe("acao");
  });

  test("filtra pelo nome", () => {
    const options = [{ name: "Acuidade com Arma" }, { name: "Esquiva" }];
    expect(filterOptions(options, "acui")).toEqual([options[0]]);
    expect(filterOptions(options, "")).toEqual(options);
  });
});
