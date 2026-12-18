import fs from "node:fs";
import path from "node:path";

const globalsCss = fs.readFileSync(
  path.join(process.cwd(), "styles/globals.css"),
  "utf8",
);

function readTokens(selectorPattern) {
  const block = globalsCss.match(
    new RegExp(`${selectorPattern}\\s*\\{([^}]*)\\}`),
  )[1];
  const tokens = {};
  for (const [, name, value] of block.matchAll(/(--[\w-]+):\s*([^;]+);/g)) {
    tokens[name] = value.trim();
  }
  return tokens;
}

const light = readTokens(":root");
const dark = { ...light, ...readTokens('\\[data-theme="dark"\\]') };

function luminance(hex) {
  const [r, g, b] = [1, 3, 5]
    .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
    .map((channel) =>
      channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
    );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(foreground, background) {
  const [lighter, darker] = [luminance(foreground), luminance(background)].sort(
    (a, b) => b - a,
  );
  return (lighter + 0.05) / (darker + 0.05);
}

// Fundos translúcidos (rgba) são compostos sobre o cartão antes de medir.
function resolve(tokens, name) {
  const value = tokens[name];
  const rgba = value.match(/^rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/);

  if (!rgba) {
    return value;
  }

  const base = tokens["--bg-card"];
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

// [primeiro plano, fundo, mínimo]: 4,5 para texto, 3 para componentes de UI.
const pairs = [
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

describe("styles/globals.css", () => {
  describe("Contraste mínimo (WCAG 2.2 AA)", () => {
    for (const [theme, tokens] of Object.entries(themes)) {
      test.each(pairs)(
        `tema ${theme}: %s sobre %s ≥ %s:1`,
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
});
