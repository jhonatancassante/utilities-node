import {
  amountToCertificateWords,
  getCertificateDiscountPercentage,
} from "@/lib/client/certificate-format.js";

describe("lib/client/certificate-format.js", () => {
  describe(".amountToCertificateWords()", () => {
    test.each([
      [0, "Zero Reais"],
      [1, "Um Real"],
      [0.01, "Zero Reais e Um Centavo"],
      [
        73882.38,
        "Setenta Três Mil Oitocentos Oitenta Dois Reais e Trinta Oito Centavos",
      ],
      [100, "Cem Reais"],
      [1000, "Mil Reais"],
      [1000000, "Um Milhão de Reais"],
      [2000000, "Dois Milhões de Reais"],
      [2000001, "Dois Milhões Um Reais"],
      [
        1452047.65,
        "Um Milhão Quatrocentos Cinquenta Dois Mil Quarenta Sete Reais e Sessenta Cinco Centavos",
      ],
      [
        726023.83,
        "Setecentos Vinte Seis Mil Vinte Três Reais e Oitenta Três Centavos",
      ],
    ])(
      "escreve o valor %s por extenso no padrão da certidão",
      (value, expected) => {
        expect(amountToCertificateWords(value)).toBe(expected);
      },
    );
  });

  describe(".getCertificateDiscountPercentage()", () => {
    test.each([
      [{ owner_rg: "123", land_area: 500 }, 50],
      [{ owner_rg: "123", land_area: 500.01 }, 30],
      [{ owner_rg: "123", land_area: 1000 }, 30],
      [{ owner_rg: "123", land_area: 1000.01 }, 0],
      [{ owner_rg: null, land_area: 100 }, 0],
    ])("calcula o desconto conforme a área", (record, expected) => {
      expect(getCertificateDiscountPercentage(record)).toBe(expected);
    });
  });
});
