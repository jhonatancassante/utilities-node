import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const BREAKPOINTS = [400, 480, 600, 768, 900, 901, 1023, 1024, 1100, 1280];
// Cores categóricas decorativas (uma por "slot" do criador de aventuras MTG).
// Variáveis definidas em tempo de execução, via `style={{ ... }}` nos componentes.
const RUNTIME_VARIABLES = [
  "--field-gap",
  "--field-label-size",
  "--field-label-weight",
  "--field-control-min-height",
  "--field-control-padding",
  "--progress-width",
];
const HEX_ALLOWLIST = [
  "features/mtg-adventure-creator/components/MtgAdventureCreator/index.module.css",
];

function listCss(dir) {
  return fs
    .readdirSync(path.join(root, dir), { withFileTypes: true })
    .flatMap((entry) => {
      const relative = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        return listCss(relative);
      }
      return relative.endsWith(".css") ? [relative] : [];
    });
}

const files = [
  ...listCss("components"),
  ...listCss("features"),
  ...listCss("pages"),
  "styles/shared.module.css",
];
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const globals = read("styles/globals.css");

describe("styles/**/*.css", () => {
  describe("Escalas e tokens do design system", () => {
    test("@media usa apenas os breakpoints da escala", () => {
      const invalid = [];
      for (const file of files) {
        for (const [, width] of read(file).matchAll(
          /@media[^{]*\((?:max|min)-width:\s*(\d+)px\)/g,
        )) {
          if (!BREAKPOINTS.includes(Number(width))) {
            invalid.push(`${file}: ${width}px`);
          }
        }
      }
      expect(invalid).toEqual([]);
    });

    test("font-size em px/rem usa a escala --fs-*", () => {
      const invalid = [];
      for (const file of files) {
        for (const [declaration] of read(file).matchAll(
          /font-size:\s*[0-9.]+(?:px|rem)\b(?!\s*[,)*+/-])/g,
        )) {
          invalid.push(`${file}: ${declaration}`);
        }
      }
      expect(invalid).toEqual([]);
    });

    test("z-index usa os tokens --z-*", () => {
      const invalid = [];
      for (const file of files) {
        for (const [declaration] of read(file).matchAll(/z-index:\s*-?\d+/g)) {
          invalid.push(`${file}: ${declaration}`);
        }
      }
      expect(invalid).toEqual([]);
    });

    test("não há cores fixas fora de globals.css (exceto a lista permitida)", () => {
      const invalid = [];
      for (const file of files.filter(
        (item) => !HEX_ALLOWLIST.includes(item),
      )) {
        for (const [color] of read(file).matchAll(
          /#[0-9a-fA-F]{3,8}\b|:\s*white\b/g,
        )) {
          invalid.push(`${file}: ${color}`);
        }
      }
      expect(invalid).toEqual([]);
    });

    test("todo var(--token) usado existe em globals.css ou é local", () => {
      const unknown = new Set();
      for (const file of files) {
        const css = read(file);
        const local = new Set(
          [...css.matchAll(/(--[\w-]+)\s*:/g)].map((match) => match[1]),
        );
        for (const [, name] of css.matchAll(/var\((--[\w-]+)/g)) {
          if (
            !local.has(name) &&
            !RUNTIME_VARIABLES.includes(name) &&
            !globals.includes(`${name}:`)
          ) {
            unknown.add(`${file}: ${name}`);
          }
        }
      }
      expect([...unknown]).toEqual([]);
    });
  });
});
