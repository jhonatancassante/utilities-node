import type { MigrationBuilder } from "node-pg-migrate";

// A tela gravava a inscrição física só com os números. Ela passa a ter os pontos, como o
// servidor grava hoje (lib/shared/property-registration.ts). Qualquer outro formato fica
// como está, e as certidões já emitidas não mudam.
export const up = (pgm: MigrationBuilder) => {
  pgm.sql(`
    UPDATE
      real_estate_properties
    SET
      physical_registration = regexp_replace(
        physical_registration,
        '^([0-9]{2})([0-9]{5})([0-9]{4})([0-9]{2,4})$',
        '\\1.\\2.\\3.\\4'
      ),
      updated_at = timezone('utc', now())
    WHERE
      physical_registration ~ '^[0-9]{13,15}$'
  ;`);
};

export const down = false;
