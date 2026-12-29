import fs from "node:fs";
import path from "node:path";

import { buildBreadcrumb } from "@/lib/client/breadcrumb.ts";

const PAGES_DIRECTORY = path.join(process.cwd(), "app");
const RECORD_ID = "4b7f3a52-1c1e-4f0a-9a53-0d6f2f1c8e11";

// Endereços de todas as páginas do site, a partir da pasta `app/`.
const routes = fs
  .readdirSync(PAGES_DIRECTORY, { encoding: "utf8", recursive: true })
  .map((file) => file.split(path.sep).join("/"))
  .filter((file) => /\/page\.(js|tsx)$/.test(file))
  .map((file) => `/${file.replace(/\/page\.(js|tsx)$/, "")}`);

describe("lib/client/breadcrumb.ts", () => {
  describe(".buildBreadcrumb()", () => {
    test("Na página inicial", () => {
      expect(buildBreadcrumb("/")).toEqual([]);
      expect(buildBreadcrumb("/?search=pdf#end")).toEqual([]);
    });

    test("Com parâmetros no endereço", () => {
      expect(buildBreadcrumb("/admin/users?page=2#list")).toEqual([
        { href: "/", label: "Início" },
        { href: "/admin", label: "Administração" },
        { href: "/admin/users", label: "Gerenciar usuários" },
      ]);
    });

    test("Com um token no fim do endereço", () => {
      expect(buildBreadcrumb(`/signup/activate/${RECORD_ID}`)).toEqual([
        { href: "/", label: "Início" },
        { href: "/signup", label: "Criar conta" },
        { href: `/signup/activate/${RECORD_ID}`, label: "Ativar conta" },
      ]);
    });

    test.each(routes)("Todo item de %s tem nome e página", (route) => {
      const items = buildBreadcrumb(route.replace(/\[\w+\]/, RECORD_ID));

      for (const { href, label } of items) {
        expect(label).not.toBe(href.slice(href.lastIndexOf("/") + 1));
        expect(["/", ...routes]).toContain(
          href.endsWith(RECORD_ID) ? route : href,
        );
      }
    });
  });
});
