import fs from "node:fs";
import path from "node:path";
import { __unstable__loadDesignSystem, compile } from "tailwindcss";

type Tokens = Record<string, string>;

const globalsCss = fs.readFileSync(
  path.join(process.cwd(), "styles/globals.css"),
  "utf8",
);

function readTokens(selectorPattern: string) {
  const [, block = ""] =
    globalsCss.match(new RegExp(`${selectorPattern}\\s*\\{([^}]*)\\}`)) ?? [];

  return Object.fromEntries(
    [...block.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [
      name,
      value!.trim(),
    ]),
  ) as Tokens;
}

const light = readTokens(":root");
const dark: Tokens = { ...light, ...readTokens('\\[data-theme="dark"\\]') };

function luminance(hex: string) {
  const channel = (start: number) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

function contrast(foreground: string, background: string) {
  const values = [luminance(foreground), luminance(background)];
  return (Math.max(...values) + 0.05) / (Math.min(...values) + 0.05);
}

function toChannels(hex: string) {
  return [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
}

// `--destructive/10`: a cor com 10% de opacidade, sobre `behind`.
function resolve(tokens: Tokens, color: string, behind: string) {
  const [name, percentage] = color.split("/");
  const alpha = Number(percentage ?? 100) / 100;
  const back = toChannels(behind);
  return `#${toChannels(tokens[name!]!)
    .map((channel, index) =>
      Math.round(channel * alpha + back[index]! * (1 - alpha))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

const themes = { light, dark };

// WCAG 2.2 AA. [primeiro plano, fundo, mínimo]: 4,5 para texto, 3 para componentes de UI.
const pairs: [foreground: string, background: string, minimum: number][] = [
  ["--foreground", "--background", 4.5],
  ["--foreground", "--card", 4.5],
  ["--foreground", "--popover", 4.5],
  ["--foreground", "--accent", 4.5],
  ["--foreground", "--secondary", 4.5],
  ["--foreground", "--muted", 4.5],
  ["--background", "--foreground", 4.5],
  ["--muted-foreground", "--background", 4.5],
  ["--muted-foreground", "--card", 4.5],
  ["--muted-foreground", "--popover", 4.5],
  ["--muted-foreground", "--accent", 4.5],
  ["--muted-foreground", "--muted", 4.5],
  ["--primary", "--card", 4.5],
  ["--primary", "--background", 4.5],
  ["--primary", "--accent", 4.5],
  ["--primary-foreground", "--primary", 4.5],
  ["--primary-foreground", "--primary-hover", 4.5],
  ["--success", "--card", 4.5],
  ["--success", "--success/10", 4.5],
  ["--warning", "--card", 4.5],
  ["--warning", "--warning/10", 4.5],
  ["--destructive", "--card", 4.5],
  ["--destructive/90", "--card", 4.5],
  ["--destructive", "--destructive/15", 4.5],
  ["--header-text", "--header-grad-start", 4.5],
  ["--header-text", "--header-grad-end", 4.5],
  ["--ring", "--background", 3],
  ["--ring-on-dark", "--header-grad-start", 3],
  ["--ring-on-dark", "--header-grad-end", 3],
  ["--input", "--card", 3],
  ["--input", "--background", 3],
  ["--code-fg", "--code-bg", 4.5],
  ["--on-media", "--media-bg", 4.5],
  // Botão que exclui e selo de sucesso das telas ainda não convertidas.
  ["--primary-foreground", "--destructive", 4.5],
  ["--primary-foreground", "--success", 4.5],
];

// Das telas que ainda usam `index.module.css`.
const BREAKPOINTS = [360, 400, 480, 600, 768, 900, 901, 1023, 1024, 1100, 1280];
// Iguais nos dois temas: branco e o verde de sucesso com texto branco.
const FIXED_COLORS = ["#ffffff", "#137a52"];
// Cores decorativas (uma por papel do criador de aventuras de Magic).
const DECORATIVE_COLORS_FILE =
  "features/mtg-adventure-creator/components/MtgAdventureCreator/index.module.css";
// Medidas passadas pelo `style={{ ... }}` do componente que usa o módulo.
const STYLE_VARIABLES = [
  "--field-gap",
  "--field-label-size",
  "--field-label-weight",
  "--field-control-min-height",
  "--field-control-padding",
  "--progress-width",
];

// Medidas que o Base UI escreve no elemento enquanto a página roda.
const RUNTIME_VARIABLE =
  /^--(?:accordion-panel|anchor|available|popup|positioner|toast|transform-origin|spacing)/;

// Palavras com cara de classe do Tailwind: `bg-card`, `max-sm:p-4`... (`pt-BR`
// é o idioma, e `scale-mail`, uma armadura).
const UTILITY =
  /^(?:[^\s:]+:)*-?(?:bg|text|border|ring|shadow|rounded|fill|stroke|outline|font|leading|tracking|z|max|min|inset|top|right|bottom|left|p(?!t-BR)[xytrbl]?|m[xytrbl]?|gap|grid|flex|size|w|h|animate|duration|opacity|translate|scale(?!-mail))-\S+$/;

function listFiles(folder: string, extension: string) {
  return fs
    .readdirSync(path.join(process.cwd(), folder), {
      encoding: "utf8",
      recursive: true,
    })
    .filter((file) => file.endsWith(extension))
    .map((file) => `${folder}/${file.split(path.sep).join("/")}`);
}

const FOLDERS = ["app", "components", "features"];
const screens = FOLDERS.flatMap((folder) => listFiles(folder, ".tsx"));
const modules = [...FOLDERS, "styles"].flatMap((folder) =>
  listFiles(folder, ".module.css"),
);
const read = (file: string) =>
  fs.readFileSync(path.join(process.cwd(), file), "utf8");

async function loadStylesheet(id: string) {
  const file =
    id === "tailwindcss"
      ? "node_modules/tailwindcss/index.css"
      : `node_modules/${id}/dist/tw-animate.css`;
  return { path: file, base: ".", content: read(file) };
}

describe("styles/globals.css", () => {
  describe("contraste", () => {
    for (const [theme, tokens] of Object.entries(themes)) {
      test.each(pairs)(
        `No tema ${theme}, %s sobre %s tem ao menos %s:1`,
        (foreground, background, minimum) => {
          // Um fundo translúcido aparece no cartão e nas janelas.
          for (const surface of ["--card", "--popover"]) {
            const back = resolve(tokens, background, tokens[surface]!);

            expect(
              contrast(resolve(tokens, foreground, back), back),
            ).toBeGreaterThanOrEqual(minimum);
          }
        },
      );
    }
  });

  // Fora de `@layer`, a regra venceria toda classe do Tailwind.
  test("Com toda regra de elemento dentro de `@layer`", () => {
    const selectors = [...globalsCss.matchAll(/^[^\s@/}][^{]*(?=\{)/gm)].map(
      ([selector]) => selector.trim(),
    );

    expect(selectors).toEqual([":root", '[data-theme="dark"]']);
  });

  describe("telas", () => {
    // O Tailwind ignora em silêncio uma classe que não existe.
    test("Com toda classe existente no tema", async () => {
      const compiler = await compile(globalsCss, { loadStylesheet });
      let css = compiler.build([]);
      const known = new Set<string>();
      const unknown = [];

      for (const file of screens) {
        for (const [, text] of read(file).matchAll(/["`]([^"`\n]*)["`]/g)) {
          for (const word of text!.split(/\s+/)) {
            if (!UTILITY.test(word) || known.has(word)) {
              continue;
            }
            const nextCss = compiler.build([word]);
            if (nextCss === css) {
              unknown.push(`${file}: ${word}`);
            } else {
              known.add(word);
            }
            css = nextCss;
          }
        }
      }

      expect(unknown).toEqual([]);
    });

    // O aviso `suggestCanonicalClasses` do editor: `max-w-[1120px]` é `max-w-280`.
    test("Com toda classe na forma mais curta", async () => {
      const designSystem = await __unstable__loadDesignSystem(globalsCss, {
        loadStylesheet,
      });
      const longer = [];

      for (const file of screens) {
        for (const [, text] of read(file).matchAll(/["`]([^"`\n]*)["`]/g)) {
          for (const word of text!.split(/\s+/)) {
            if (
              !word.includes("[") ||
              !designSystem.candidatesToCss([word])[0]
            ) {
              continue;
            }
            const [canonical] = designSystem.canonicalizeCandidates([word], {
              rem: 16,
            });
            if (canonical !== word) {
              longer.push(`${file}: ${word} → ${canonical}`);
            }
          }
        }
      }

      expect(longer).toEqual([]);
    });

    test("Com toda variável existente em globals.css ou no próprio arquivo", () => {
      const unknown = [];
      for (const file of screens) {
        const source = read(file);
        for (const [, name] of source.matchAll(/\((--[\w-]+)/g)) {
          if (
            !RUNTIME_VARIABLE.test(name!) &&
            !globalsCss.includes(`${name}:`) &&
            // `ChartContainer` cria `--color-total` a partir de `total` na config.
            !(
              source.includes("ChartContainer") &&
              source.includes(`${name!.slice(8)}: {`)
            ) &&
            !new RegExp(`${name}"?:`).test(source)
          ) {
            unknown.push(`${file}: ${name}`);
          }
        }
      }
      expect(unknown).toEqual([]);
    });

    test("Sem cor escrita direto na tela", () => {
      const invalid = [];
      for (const file of screens) {
        for (const [color] of read(file).matchAll(
          /\[(?:[\w-]+:)?#[0-9a-fA-F]{3,8}/g,
        )) {
          invalid.push(`${file}: ${color}`);
        }
      }
      expect(invalid).toEqual([]);
    });
  });

  describe("arquivos `.module.css`", () => {
    test("Com `@media` só nos tamanhos da escala", () => {
      const invalid = [];
      for (const file of modules) {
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

    test("Sem cor escrita direto no arquivo", () => {
      const invalid = [];
      for (const file of modules) {
        if (file === DECORATIVE_COLORS_FILE) {
          continue;
        }
        for (const [color] of read(file).matchAll(/#[0-9a-fA-F]{3,8}\b/g)) {
          if (!FIXED_COLORS.includes(color)) {
            invalid.push(`${file}: ${color}`);
          }
        }
      }
      expect(invalid).toEqual([]);
    });

    // `--accent` é o fundo suave. A cor da marca é `--primary`.
    test("Sem `--accent` no texto nem no fundo de texto claro", () => {
      const invalid = [];
      for (const file of modules) {
        for (const [, rule] of read(file).matchAll(/\{([^{}]*)\}/g)) {
          if (
            /(?<![\w-])color:\s*var\(--accent\)/.test(rule!) ||
            (/background(?:-color)?:\s*var\(--accent\)/.test(rule!) &&
              /(?<![\w-])color:\s*var\(--primary-foreground\)/.test(rule!))
          ) {
            invalid.push(`${file}: ${rule!.trim()}`);
          }
        }
      }
      expect(invalid).toEqual([]);
    });

    // O Tailwind só escreve no CSS final as variáveis do tema que alguém usa.
    test("Com toda variável existente no CSS final ou no próprio arquivo", async () => {
      const compiler = await compile(globalsCss, { loadStylesheet });
      const css = compiler.build([]);
      const unknown = new Set<string>();
      for (const file of modules) {
        const source = read(file);
        for (const [, name] of source.matchAll(/var\((--[\w-]+)/g)) {
          if (
            !STYLE_VARIABLES.includes(name!) &&
            !css.includes(`${name}:`) &&
            !source.includes(`${name}:`)
          ) {
            unknown.add(`${file}: ${name}`);
          }
        }
      }
      expect([...unknown]).toEqual([]);
    });
  });
});
