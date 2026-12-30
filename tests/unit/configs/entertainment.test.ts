import fs from "node:fs";
import path from "node:path";

import {
  entertainmentApps,
  getVisibleEntertainmentApps,
} from "@/configs/entertainment.ts";

const getSlugs = (user?: { features: string[] }) =>
  getVisibleEntertainmentApps(user).map((app) => app.slug);

describe("configs/entertainment.ts", () => {
  describe("entertainmentApps", () => {
    test.each(entertainmentApps)(
      "A página $slug registra o uso no painel",
      ({ slug, href }) => {
        const content = fs.readFileSync(
          path.join(process.cwd(), "app", href, "client.tsx"),
          "utf8",
        );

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
