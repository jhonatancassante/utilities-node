import fs from "node:fs";
import path from "node:path";

const componentsDir = path.join(
  process.cwd(),
  "features/character-sheet/components",
);
const globalsCss = fs.readFileSync(
  path.join(process.cwd(), "styles/globals.css"),
  "utf8",
);

const components = fs
  .readdirSync(componentsDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

function readIfExists(file) {
  return fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
}

describe("features/character-sheet/components/*/index.module.css", () => {
  describe("classes usadas", () => {
    test.each(components)("%s: toda classe usada existe no seu CSS", (name) => {
      const js = readIfExists(path.join(componentsDir, name, "index.js"));
      const css = readIfExists(
        path.join(componentsDir, name, "index.module.css"),
      );
      const used = [...(js || "").matchAll(/styles\.(\w+)/g)].map(
        (match) => match[1],
      );

      if (used.length === 0) {
        return;
      }

      expect(css).not.toBeNull();
      const defined = new Set(
        [...css.matchAll(/\.([A-Za-z_][\w-]*)/g)].map((match) => match[1]),
      );
      expect(used.filter((className) => !defined.has(className))).toEqual([]);
    });

    test.each(components)(
      "%s: importa apenas o CSS do próprio componente",
      (name) => {
        const js =
          readIfExists(path.join(componentsDir, name, "index.js")) || "";
        const imports = [...js.matchAll(/import \w+ from "([^"]+\.css)"/g)].map(
          (match) => match[1],
        );

        expect(
          imports.filter((specifier) => specifier !== "./index.module.css"),
        ).toEqual([]);
      },
    );
  });

  describe("variáveis e valores", () => {
    const cssFiles = components
      .map((name) => path.join(componentsDir, name, "index.module.css"))
      .filter((file) => fs.existsSync(file));

    test("usa apenas variáveis definidas em globals.css ou localmente", () => {
      const unknown = [];

      for (const file of cssFiles) {
        const css = fs.readFileSync(file, "utf8");

        for (const [, variable] of css.matchAll(/var\((--[\w-]+)/g)) {
          if (!globalsCss.includes(`${variable}:`)) {
            unknown.push(`${path.basename(path.dirname(file))} ${variable}`);
          }
        }
      }

      expect(unknown).toEqual([]);
    });

    test("não usa raios de borda nem cores fixas", () => {
      const fixed = [];

      for (const file of cssFiles) {
        const css = fs.readFileSync(file, "utf8");
        const name = path.basename(path.dirname(file));

        for (const match of css.matchAll(/border-radius: (\d[^;]*);/g)) {
          if (!/^0\b|^50%$|^999px$/.test(match[1])) {
            fixed.push(`${name} border-radius: ${match[1]}`);
          }
        }
        for (const match of css.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) {
          fixed.push(`${name} ${match[0]}`);
        }
      }

      expect(fixed).toEqual([]);
    });
  });
});
