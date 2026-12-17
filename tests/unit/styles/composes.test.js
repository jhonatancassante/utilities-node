import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

function listCss(dir) {
  return fs
    .readdirSync(path.join(root, dir), { withFileTypes: true })
    .flatMap((entry) => {
      if (["node_modules", ".next", ".git"].includes(entry.name)) {
        return [];
      }
      const relative = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        return listCss(relative);
      }
      return relative.endsWith(".module.css") ? [relative] : [];
    });
}

describe("composes: (CSS Modules)", () => {
  const files = listCss(".");
  const rules = files.flatMap((file) => {
    const css = fs.readFileSync(path.join(root, file), "utf8");
    return [
      ...css.matchAll(/composes:\s*([\w\s-]+?)\s+from\s+"([^"]+)"\s*;/g),
    ].map((match) => ({ file, names: match[1].split(/\s+/), from: match[2] }));
  });

  test("há classes compartilhadas sendo reaproveitadas", () => {
    expect(rules.length).toBeGreaterThan(20);
  });

  test.each(rules.map((rule) => [rule.file, rule]))(
    "%s: o módulo de origem existe e define as classes",
    (_file, rule) => {
      const target = path.join(path.dirname(rule.file), rule.from);
      expect(fs.existsSync(path.join(root, target))).toBe(true);
      const css = fs.readFileSync(path.join(root, target), "utf8");
      for (const name of rule.names) {
        expect(css).toMatch(new RegExp(`\\.${name}(?![\\w-])`));
      }
    },
  );
});
