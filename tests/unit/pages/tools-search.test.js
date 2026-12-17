import fs from "node:fs";
import path from "node:path";

const read = (file) => fs.readFileSync(path.join(process.cwd(), file), "utf8");

describe("catálogo de ferramentas", () => {
  test("a página /tools tem busca com rótulo e contagem anunciada", () => {
    const js = read("pages/tools/index.js");
    expect(js).toContain('type="search"');
    expect(js).toContain("Buscar ferramenta");
    expect(js).toContain('role="status"');
    expect(js).toContain('.normalize("NFD")');
  });

  test("os cartões ficam compactos no celular", () => {
    const css = read("styles/catalog.module.css");
    const mobile = css.slice(css.indexOf("@media (max-width: 600px)"));
    expect(mobile).toContain("grid-template-columns: 44px");
    expect(mobile).toContain("grid-row: 1 / span 3");
  });

  test("o campo de busca tem alvo de toque de 44px", () => {
    expect(read("styles/catalog.module.css")).toMatch(
      /\.search input \{[^}]*min-height: 44px/,
    );
  });
});
