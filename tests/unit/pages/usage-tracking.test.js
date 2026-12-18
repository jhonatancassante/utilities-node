import fs from "node:fs";
import path from "node:path";

import { entertainmentApps } from "@/configs/entertainment.js";
import { tools } from "@/configs/tools.js";

const PAGES_DIRECTORY = path.join(process.cwd(), "pages", "tools");
const COMPONENTS_DIRECTORY = path.join(process.cwd(), "components");

function readFilesRecursively(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    return entry.isDirectory()
      ? readFilesRecursively(fullPath)
      : [{ path: fullPath, content: fs.readFileSync(fullPath, "utf8") }];
  });
}

// Uma ferramenta só entra no painel de uso se alguma página ou componente dela
// registrar o uso: via <ToolPage ... slug="..."> ou useUsageTracking("tool", "...").
function isTracked(slug, sources) {
  return sources.some(
    ({ content }) =>
      new RegExp(`<ToolPage\\b[^>]*\\bslug="${slug}"`).test(content) ||
      content.includes(`useUsageTracking("tool", "${slug}"`),
  );
}

describe("pages/usage-tracking.js", () => {
  describe("tools", () => {
    describe("Registro de uso", () => {
      const sources = [
        ...readFilesRecursively(PAGES_DIRECTORY),
        ...readFilesRecursively(COMPONENTS_DIRECTORY),
      ].filter(({ path: filePath }) => filePath.endsWith(".js"));

      test.each(tools.filter((tool) => tool.isAvailable))(
        "A ferramenta $slug registra o uso no painel",
        ({ slug }) => {
          expect(isTracked(slug, sources)).toBe(true);
        },
      );

      test("Todas as páginas de certidões registram o uso da mesma ferramenta", () => {
        const certificatePages = [
          "pages/tools/certificates/index.js",
          "components/CertificateEditor/index.js",
        ];

        for (const relativePath of certificatePages) {
          const content = fs.readFileSync(
            path.join(process.cwd(), relativePath),
            "utf8",
          );
          expect(content).toContain('useUsageTracking("tool", "certificates"');
        }
      });
    });
  });

  describe("entertainmentApps", () => {
    describe("Registro de uso", () => {
      test("Existe ao menos uma página de entretenimento configurada", () => {
        expect(entertainmentApps.length).toBeGreaterThan(0);
      });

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
  });
});
