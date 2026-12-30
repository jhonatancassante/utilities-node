import type { MigrationBuilder } from "node-pg-migrate";

// A tela tratava o número da casa como dinheiro: quem digitava 123 gravava 1.23. Número
// de casa não tem centavos, então toda fração é desse erro e volta multiplicada por 100.
// O 100 virou 1 e o 1200 virou 12, que parecem números certos: esses ficam como estão. As
// certidões já emitidas não mudam.
export const up = (pgm: MigrationBuilder) => {
  pgm.sql(`
    UPDATE
      real_estate_properties
    SET
      property_number = property_number * 100,
      updated_at = timezone('utc', now())
    WHERE
      property_number <> trunc(property_number)
      AND property_number * 100 = trunc(property_number * 100)
  ;`);
};

export const down = false;
