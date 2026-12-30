import { parsePropertiesCsv } from "@/lib/client/real-estate-property-csv.ts";

const HEADER =
  "IdFisico;InscrFisico;Ctm;CtmCount;Englobamento;ImovelQuadra;ImovelLotes;AreaTerreno;AreaEdificada;ImovelBairro;Proprietario;Compromissario;SetorTerreno;ImovelLogradouro;ImovelNumero;ImovelComplemento;TipoConstr;FracaoIdeal;Pontos";
const ROW =
  '10;12.12345.1234.12;12.12345.1234;1;i;;;250,50;;Centro;"Silva; ""Zé""";;1;Rua A;12;;10;;70';
const OPTIONS = { delimiter: ";", year: 2026, annual: false };

describe("lib/client/real-estate-property-csv.ts", () => {
  describe(".parsePropertiesCsv()", () => {
    test("Lê um imóvel, com aspas, campos vazios e vírgula decimal", () => {
      const [record] = parsePropertiesCsv(
        `\uFEFF${HEADER}\r\n${ROW}\r\n\r\n`,
        OPTIONS,
      );

      expect(record).toMatchObject({
        year: 2026,
        annual: false,
        physical_property_id: 10,
        grouping: "I",
        land_area: 250.5,
        built_area: 0,
        owner_name: 'Silva; "Zé"',
        property_block: null,
        points: 70,
      });
    });

    test("Recusa número com ponto que pode ser de milhar", () => {
      expect(() =>
        parsePropertiesCsv(
          `${HEADER}\n${ROW.replace("250,50", "1.250")}`,
          OPTIONS,
        ),
      ).toThrow("Linha 2: valor numérico inválido no campo land_area (1.250)");
    });

    test.each([
      [
        "coluna ausente",
        HEADER.replace(";Pontos", ""),
        "Colunas ausentes: pontos",
      ],
      ["coluna desconhecida", `${HEADER};Extra`, "Colunas não reconhecidas"],
      ["coluna repetida", `${HEADER};Pontos`, "colunas duplicadas"],
    ])("Recusa cabeçalho com %s", (_, header, message) => {
      expect(() => parsePropertiesCsv(`${header}\n${ROW}`, OPTIONS)).toThrow(
        message,
      );
    });

    test("Recusa aspas abertas e linha incompleta", () => {
      expect(() =>
        parsePropertiesCsv(`${HEADER}\n"10;${ROW}`, OPTIONS),
      ).toThrow("aspas não fechadas");
      expect(() => parsePropertiesCsv(`${HEADER}\n10;11`, OPTIONS)).toThrow(
        "Linha 2: quantidade de colunas",
      );
    });
  });
});
