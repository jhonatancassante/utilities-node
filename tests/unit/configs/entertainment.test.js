import fs from "node:fs";
import path from "node:path";

import {
  entertainmentApps,
  getVisibleEntertainmentApps,
} from "@/configs/entertainment.js";

const getSlugs = (user) =>
  getVisibleEntertainmentApps(user).map((app) => app.slug);

describe("configs/entertainment.js", () => {
  describe("entertainmentApps", () => {
    test.each(entertainmentApps)(
      "A página $slug registra o uso no painel",
      ({ slug, href }) => {
        const pagePath = path.join(process.cwd(), "pages", href, "index.js");
        const content = fs.readFileSync(pagePath, "utf8");

        expect(content).toContain(
          `useUsageTracking("entertainment", "${slug}"`,
        );
      },
    );
  });

  describe(".getVisibleEntertainmentApps()", () => {
    test("Sem usuário ou sem a feature, esconde a aplicação restrita", () => {
      expect(getSlugs(undefined)).toContain("character-sheet");
      expect(getSlugs(undefined)).not.toContain("pokemon-pocket");
      expect(getSlugs({ features: [] })).not.toContain("pokemon-pocket");
    });

    test("Com a feature exigida", () => {
      expect(getSlugs({ features: ["read:pocket_collection"] })).toContain(
        "pokemon-pocket",
      );
    });
  });
});
