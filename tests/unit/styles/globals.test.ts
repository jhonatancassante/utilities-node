import fs from "node:fs";
import path from "node:path";

type Tokens = Record<string, string>;

const globalsCss = fs.readFileSync(
  path.join(process.cwd(), "styles/globals.css"),
  "utf8",
);

function readTokens(selectorPattern: string) {
  const block = globalsCss.match(
    new RegExp(`${selectorPattern}\\s*\\{([^}]*)\\}`),
  )![1]!;
  const tokens: Tokens = {};
  for (const [, name, value] of block.matchAll(/(--[\w-]+):\s*([^;]+);/g)) {
    tokens[name!] = value!.trim();
  }
  return tokens;
}

const light = readTokens(":root");
const dark: Tokens = { ...light, ...readTokens('\\[data-theme="dark"\\]') };

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5]
    .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
    .map((channel) =>
      channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
    ) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(foreground: string, background: string) {
  const [lighter, darker] = [luminance(foreground), luminance(background)].sort(
    (a, b) => b - a,
  ) as [number, number];
  return (lighter + 0.05) / (darker + 0.05);
}

// Fundos translúcidos (rgba) são compostos sobre o cartão antes de medir.
function resolve(tokens: Tokens, name: string) {
  const value = tokens[name]!;
  const rgba = value.match(/^rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/);

  if (!rgba) {
    return value;
  }

  const base = tokens["--bg-card"]!;
  const alpha = Number(rgba[4]);
  return `#${[1, 2, 3]
    .map((index, position) => {
      const background = parseInt(
        base.slice(1 + position * 2, 3 + position * 2),
        16,
      );
      return Math.round(Number(rgba[index]) * alpha + background * (1 - alpha))
        .toString(16)
        .padStart(2, "0");
    })
    .join("")}`;
}

const themes = { claro: light, escuro: dark };

// WCAG 2.2 AA. [primeiro plano, fundo, mínimo]: 4,5 para texto, 3 para componentes de UI.
const pairs: [foreground: string, background: string, minimum: number][] = [
  ["--text-primary", "--bg-primary", 4.5],
  ["--text-primary", "--bg-card", 4.5],
  ["--text-secondary", "--bg-primary", 4.5],
  ["--text-secondary", "--bg-card", 4.5],
  ["--text-faint", "--bg-card", 4.5],
  ["--text-faint", "--bg-primary", 4.5],
  ["--text-faint", "--box-bg", 4.5],
  ["--accent", "--bg-card", 4.5],
  ["--accent", "--bg-primary", 4.5],
  ["--on-accent", "--accent", 4.5],
  ["--on-danger", "--danger", 4.5],
  ["--on-success", "--success-solid", 4.5],
  ["--danger-fg", "--danger-bg", 4.5],
  ["--success-fg", "--success-bg", 4.5],
  ["--warning-fg", "--warning-bg", 4.5],
  ["--focus-ring", "--bg-primary", 3],
  ["--focus-ring-surface", "--bg-card", 3],
  ["--focus-ring-on-dark", "--header-grad-start", 3],
  ["--focus-ring-on-dark", "--header-grad-end", 3],
  ["--input-border", "--bg-card", 3],
  ["--input-border", "--bg-primary", 3],
];

const BREAKPOINTS = [400, 480, 600, 768, 900, 901, 1023, 1024, 1100, 1280];
// Variáveis definidas em tempo de execução, via `style={{ ... }}` nos componentes.
const RUNTIME_VARIABLES = [
  "--field-gap",
  "--field-label-size",
  "--field-label-weight",
  "--field-control-min-height",
  "--field-control-padding",
  "--progress-width",
];
// Cores categóricas decorativas (uma por papel do criador de aventuras MTG).
const HEX_ALLOWLIST = [
  "features/mtg-adventure-creator/components/MtgAdventureCreator/index.module.css",
];

function listCss(dir: string): string[] {
  return fs
    .readdirSync(path.join(process.cwd(), dir), { withFileTypes: true })
    .flatMap((entry) => {
      const relative = `${dir}/${entry.name}`;
      if (entry.isDirectory()) {
        return listCss(relative);
      }
      return relative.endsWith(".css") ? [relative] : [];
    });
}

const files = [
  ...listCss("components"),
  ...listCss("features"),
  ...listCss("app"),
  "styles/shared.module.css",
];
const read = (file: string) =>
  fs.readFileSync(path.join(process.cwd(), file), "utf8");

describe("styles/globals.css", () => {
  describe("contraste", () => {
    for (const [theme, tokens] of Object.entries(themes)) {
      test.each(pairs)(
        `No tema ${theme}, %s sobre %s tem ao menos %s:1`,
        (foreground, background, minimum) => {
          expect(tokens[foreground]).toBeDefined();
          expect(tokens[background]).toBeDefined();
          expect(
            contrast(resolve(tokens, foreground), resolve(tokens, background)),
          ).toBeGreaterThanOrEqual(minimum);
        },
      );
    }
  });

  describe("tokens", () => {
    test("@media usa apenas os breakpoints da escala", () => {
      const invalid: string[] = [];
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

    test("Font-size em px/rem usa a escala --fs-*", () => {
      const invalid: string[] = [];
      for (const file of files) {
        for (const [declaration] of read(file).matchAll(
          /font-size:\s*[0-9.]+(?:px|rem)\b(?!\s*[,)*+/-])/g,
        )) {
          invalid.push(`${file}: ${declaration}`);
        }
      }
      expect(invalid).toEqual([]);
    });

    test("Z-index usa os tokens --z-*", () => {
      const invalid: string[] = [];
      for (const file of files) {
        for (const [declaration] of read(file).matchAll(/z-index:\s*-?\d+/g)) {
          invalid.push(`${file}: ${declaration}`);
        }
      }
      expect(invalid).toEqual([]);
    });

    test("Não há cores fixas fora de globals.css (exceto a lista permitida)", () => {
      const invalid: string[] = [];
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

    test("Todo var(--token) usado existe em globals.css ou é local", () => {
      const unknown = new Set<string>();
      for (const file of files) {
        const css = read(file);
        const local = new Set(
          [...css.matchAll(/(--[\w-]+)\s*:/g)].map((match) => match[1]),
        );
        for (const [, name] of css.matchAll(/var\((--[\w-]+)/g)) {
          if (
            !local.has(name!) &&
            !RUNTIME_VARIABLES.includes(name!) &&
            !globalsCss.includes(`${name}:`)
          ) {
            unknown.add(`${file}: ${name}`);
          }
        }
      }
      expect([...unknown]).toEqual([]);
    });
  });
});
