import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

function read(file) {
  return fs.readFileSync(path.join(root, file), "utf8");
}

function listFiles(dir, extension) {
  return fs
    .readdirSync(path.join(root, dir), { withFileTypes: true })
    .flatMap((entry) => {
      const relative = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        return listFiles(relative, extension);
      }
      return relative.endsWith(extension) ? [relative] : [];
    });
}

describe("acessibilidade (verificações estáticas)", () => {
  test("FileDropzone: o nome acessível é o texto visível, sem aria-label", () => {
    const js = read("components/FileDropzone/index.js");

    expect(js).not.toMatch(/aria-label=/);
    expect(js).toContain("aria-describedby");
    expect(js).toContain("<span>{label}</span>");
  });

  test("Layout: tem o link para pular ao conteúdo", () => {
    const js = read("components/Layout/index.js");

    expect(js).toContain('href="#conteudo"');
    expect(js).toContain("Pular para o conteúdo");
  });

  test('todo <main> tem id="conteudo" (destino do link de atalho)', () => {
    const files = [
      ...listFiles("components", ".js"),
      ...listFiles("features", ".js"),
      ...listFiles("pages", ".js"),
    ];
    const without = files.filter((file) => {
      const source = read(file);
      return (
        /<main\b/.test(source) &&
        [...source.matchAll(/<main\b[^>]*>/g)].some(
          (match) => !match[0].includes('id="conteudo"'),
        )
      );
    });

    expect(without).toEqual([]);
  });

  test("tema inicial segue o sistema quando não há escolha salva", () => {
    const document = read("pages/_document.js");

    expect(document).toContain("prefers-color-scheme: dark");
    expect(document).toContain('localStorage.getItem("theme")');
  });

  test("globals.css: foco visível e modo de alto contraste", () => {
    const css = read("styles/globals.css");

    expect(css).toMatch(/:focus-visible\s*\{[^}]*outline:\s*3px/);
    expect(css).toContain("forced-colors: active");
    expect(css).not.toMatch(/outline:\s*(none|0)\s*;[^}]*:focus-visible/);
  });
});
