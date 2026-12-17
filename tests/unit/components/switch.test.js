import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

describe("Switch", () => {
  test("renderiza checkbox com role=switch e repassa propriedades", () => {
    const js = read("components/Switch/index.js");
    expect(js).toContain('type="checkbox"');
    expect(js).toContain('role="switch"');
    expect(js).toContain("{...inputProps}");
  });

  test("nenhuma tela refaz o interruptor com CSS próprio", () => {
    const files = [
      "components/CertificateEditor",
      "components/RealEstatePropertyEditor",
      "components/RealEstatePropertyModal",
      "components/RealEstatePropertyBulkModal",
      "pages/admin/real-estate-properties",
      "features/txt-to-csv/components/TxtToCsv",
      "features/pdf-merger/components/PdfMerger",
    ];
    for (const dir of files) {
      expect(read(`${dir}/index.module.css`)).not.toMatch(
        /switchControl|switchTrack|\.slider/,
      );
      expect(read(`${dir}/index.js`)).toContain("components/Switch");
    }
  });

  test("a cor de fundo do botão não é mais fixa em branco", () => {
    expect(read("components/Switch/index.module.css")).not.toMatch(
      /background:\s*(white|#fff)/i,
    );
  });
});
