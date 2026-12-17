import fs from "node:fs";
import path from "node:path";

const read = (file) => fs.readFileSync(path.join(process.cwd(), file), "utf8");
const sheet = (name) =>
  read(`features/character-sheet/components/${name}/index.module.css`);

describe("criador de fichas: alvos de toque e contraste", () => {
  test("opções de rádio das perícias têm 44px de altura e controle de 20px", () => {
    const css = sheet("SkillPicker");
    expect(css).toMatch(/\.radioGroup label \{[^}]*min-height: 44px/);
    expect(css).toMatch(/\.radioGroup input \{[^}]*width: 20px/);
  });

  test("checkbox 'Vestido/Empunhado' tem área de 44px", () => {
    const css = sheet("InventoryRow");
    expect(css).toMatch(/\.inUse \{[^}]*min-height: 44px/);
  });

  test("botão '?' amplia a área de toque para 44px sem mudar o ícone", () => {
    const css = sheet("SkillInfoButton");
    expect(css).toMatch(/\.inline::after \{[^}]*inset: -10px/);
  });

  test.each(["CreationWizard", "LevelUpWizard"])(
    "%s usa tokens de contraste nos marcadores de etapa",
    (name) => {
      const css = sheet(name);
      expect(css).not.toMatch(/var\(--header-text\)/);
    },
  );

  test("o marcador de nível do assistente usa --on-accent", () => {
    expect(sheet("LevelUpWizard")).toMatch(
      /\.levelChip \{[^}]*color: var\(--on-accent\)/,
    );
  });
});
