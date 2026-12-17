import fs from "node:fs";
import path from "node:path";

const read = (file) => fs.readFileSync(path.join(process.cwd(), file), "utf8");

describe("estrutura compartilhada (sem duplicação)", () => {
  test.each([
    "components/PositionEditor/index.js",
    "components/RealEstatePropertyEditor/index.js",
  ])("%s carrega o registro com useRecord", (file) => {
    const js = read(file);
    expect(js).toContain("useRecord(");
    expect(js).not.toContain("setIsLoadingRecord");
  });

  test.each([
    "pages/admin/audit/banned/index.js",
    "pages/admin/audit/migrations/index.js",
  ])("%s usa AdminAuditShell", (file) => {
    const js = read(file);
    expect(js).toContain("<AdminAuditShell");
    expect(js).not.toContain("<AdminBackButton");
  });

  test.each([
    "features/csv-to-json/components/CsvToJson/index.js",
    "features/json-to-csv/components/JsonToCsv/index.js",
    "features/markitdown/components/MarkItDown/index.js",
  ])("%s usa useTransientFlag para o aviso de cópia", (file) => {
    const js = read(file);
    expect(js).toContain("useTransientFlag(");
    expect(js).not.toContain("window.setTimeout(() => setIsCopied");
  });

  test("conversores usam os utilitários de arquivo compartilhados", () => {
    for (const file of [
      "features/csv-to-json/components/CsvToJson/index.js",
      "features/json-to-csv/components/JsonToCsv/index.js",
    ]) {
      const js = read(file);
      expect(js).toContain("readTextFile(");
      expect(js).not.toContain("new FileReader");
    }
  });

  test("Header delega menus, links e conta a subcomponentes", () => {
    const js = read("components/Header/index.js");
    expect(js).toContain("useHeaderMenus(");
    expect(js).toContain("<NavDropdown");
    expect(js).toContain("<AccountMenu");
    expect(js).toContain("<AuthLinks");
    expect(js.split("\n").length).toBeLessThan(260);
  });

  test("useHeaderMenus mantém apenas uma lista expandida por vez", () => {
    const js = read("components/Header/use-header-menus.js");
    expect(js).toContain("expandedSection");
    expect(js).toContain('"Escape"');
    expect(js).toContain("routeChangeStart");
  });
});
