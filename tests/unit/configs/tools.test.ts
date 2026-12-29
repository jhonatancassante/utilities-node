import fs from "node:fs";
import path from "node:path";

import { tools } from "@/configs/tools.ts";

function readFilesRecursively(directory: string): string[] {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      return readFilesRecursively(fullPath);
    }
    return /\.tsx?$/.test(fullPath) ? [fs.readFileSync(fullPath, "utf8")] : [];
  });
}

describe("configs/tools.ts", () => {
  describe("tools", () => {
    const sources = [
      ...readFilesRecursively(path.join(process.cwd(), "app", "tools")),
      ...readFilesRecursively(path.join(process.cwd(), "components")),
    ];

    // Uma ferramenta só entra no painel de uso se alguma página ou componente
    // dela registrar o uso: via <ToolPage ... slug="..."> ou useUsageTracking.
    test.each(tools.filter((tool) => tool.isAvailable))(
      "A ferramenta $slug registra o uso no painel",
      ({ slug }) => {
        const toolPage = new RegExp(`<ToolPage\\b[^>]*\\bslug="${slug}"`);

        expect(
          sources.some(
            (content) =>
              toolPage.test(content) ||
              content.includes(`useUsageTracking("tool", "${slug}"`),
          ),
        ).toBe(true);
      },
    );

    test.each([
      "app/tools/certificates/client.tsx",
      "components/CertificateEditor/index.tsx",
    ])("A tela de certidões %s registra o uso da mesma ferramenta", (file) => {
      const content = fs.readFileSync(path.join(process.cwd(), file), "utf8");

      expect(content).toContain('useUsageTracking("tool", "certificates"');
    });
  });
});
