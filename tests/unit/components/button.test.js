import fs from "node:fs";
import path from "node:path";

const dir = path.join(process.cwd(), "components/Button");
const js = fs.readFileSync(path.join(dir, "index.js"), "utf8");
const css = fs.readFileSync(path.join(dir, "index.module.css"), "utf8");

describe("components/Button", () => {
  test("Toda classe usada no componente existe no CSS", () => {
    const used = [...js.matchAll(/styles\.(\w+)/g)].map((match) => match[1]);

    expect(used.length).toBeGreaterThan(0);
    used.forEach((name) => {
      expect(css).toMatch(new RegExp(`\\.${name}\\b`));
    });
  });

  test("A variante delete é neutra e só fica vermelha em hover/foco", () => {
    const base = css.match(/\.delete \{[^}]*\}/)[0];

    expect(base).toContain("var(--border-color)");
    expect(base).toContain("var(--text-secondary)");
    expect(css).toMatch(/\.delete:hover,\s*\.delete:focus-visible/);
  });

  test("O modo só-ícone esconde o texto apenas em telas estreitas", () => {
    expect(css).toMatch(/@media \(max-width: 600px\)[\s\S]*\.label/);
    expect(js).toContain("iconOnlyOnMobile");
  });
});
