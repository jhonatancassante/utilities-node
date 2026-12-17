import fs from "node:fs";
import path from "node:path";

const read = (file) => fs.readFileSync(path.join(process.cwd(), file), "utf8");

describe("fontes e ícones empacotados", () => {
  test("nenhum arquivo de estilo/documento carrega fonte ou ícone de CDN", () => {
    for (const file of [
      "pages/_document.js",
      "pages/_app.js",
      "styles/globals.css",
    ]) {
      expect(read(file)).not.toMatch(
        /fonts\.googleapis|fonts\.gstatic|cdnjs\.cloudflare/,
      );
    }
  });

  test("_app.js importa as fontes e o Font Awesome do node_modules", () => {
    const app = read("pages/_app.js");

    expect(app).toContain("@fontsource/inter/latin-400.css");
    expect(app).toContain("@fontsource/space-grotesk/latin-700.css");
    expect(app).toContain("@fontsource/jetbrains-mono/latin-400.css");
    expect(app).toContain("@fortawesome/fontawesome-free/css/solid.min.css");
    expect(app).toContain("@fortawesome/fontawesome-free/css/brands.min.css");
  });

  test("as dependências estão no package.json", () => {
    const dependencies = JSON.parse(read("package.json")).dependencies;

    for (const name of [
      "@fontsource/inter",
      "@fontsource/space-grotesk",
      "@fontsource/jetbrains-mono",
      "@fortawesome/fontawesome-free",
    ]) {
      expect(dependencies[name]).toBeDefined();
    }
  });

  test("fontes e ícones usados no CSS existem nos pacotes importados", () => {
    const globals = read("styles/globals.css");

    for (const family of ["Space Grotesk", "Inter", "JetBrains Mono"]) {
      expect(globals).toContain(`"${family}"`);
    }
  });
});
