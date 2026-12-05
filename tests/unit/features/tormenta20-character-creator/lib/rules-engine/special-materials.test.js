import { specialMaterials } from "@/features/tormenta20-character-creator/lib/rules-engine/data/special-materials.js";

describe("materiais especiais de Tormenta20", () => {
  test("aplica os efeitos da Matéria Vermelha a todas as categorias de item", () => {
    const redMatter = specialMaterials.find(({ id }) => id === "red-matter");

    expect(redMatter).toBeDefined();
    expect(redMatter.effect.any).toContain(
      "–2 em testes de perícias baseadas em Carisma",
    );
    expect(redMatter.effect.any).toContain("exceto Intimidação");
    expect(redMatter.effect.armor).toContain("Lefou ignoram este efeito");
    expect(redMatter.effect.armor).not.toContain("Carisma");
    expect(redMatter.effect.armor).not.toContain("Lefeu");
    expect(redMatter.effect.weapon).toContain("+1d6 de dano");
    expect(redMatter.effect.weapon).toContain("perde 1 PV por acerto");
    expect(redMatter.effect.weapon).toContain("Lefou e lefeu são imunes");
    expect(redMatter.effect.esoteric).toContain(
      "–2 em testes de resistência contra efeitos mágicos",
    );
  });
});
