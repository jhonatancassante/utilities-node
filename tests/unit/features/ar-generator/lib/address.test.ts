import { fillFromCep } from "@/features/ar-generator/lib/address.ts";

const EMPTY = {
  cep: "01001-000",
  name: "",
  address: "",
  number: "",
  complement: "",
  neighborhood: "",
  uf: "",
  city: "",
};
const RESULT = {
  logradouro: "Praça da Sé",
  bairro: "Sé",
  complemento: "lado ímpar",
  uf: "SP",
  localidade: "São Paulo",
};
const FILLED = {
  ...EMPTY,
  address: "Praça da Sé",
  neighborhood: "Sé",
  complement: "lado ímpar",
  uf: "SP",
  city: "São Paulo",
};

describe("features/ar-generator/lib/address.ts", () => {
  describe(".fillFromCep()", () => {
    test("Preenche o endereço, no lugar do que era do CEP anterior", () => {
      const old = { ...EMPTY, address: "Rua A", uf: "RJ", city: "Niterói" };

      expect(fillFromCep(EMPTY, EMPTY, RESULT)).toEqual(FILLED);
      expect(fillFromCep(old, old, RESULT)).toEqual(FILLED);
    });

    test("Mantém o que a pessoa escreveu depois da consulta", () => {
      const typed = {
        address: "Rua B",
        neighborhood: "Centro",
        complement: "Casa 2",
        city: "Santos",
      };

      expect(fillFromCep(EMPTY, { ...EMPTY, ...typed }, RESULT)).toEqual({
        ...EMPTY,
        ...typed,
      });
    });

    test("CEP de cidade inteira não apaga a rua nem o bairro", () => {
      const current = { ...EMPTY, address: "Rua A", neighborhood: "Centro" };

      expect(
        fillFromCep(current, current, { uf: "SP", localidade: "Nova Odessa" }),
      ).toEqual({ ...current, uf: "SP", city: "Nova Odessa" });
    });
  });
});
