import type { MigrationBuilder } from "node-pg-migrate";

import database from "@/infra/database.ts";
import { up as fixNumbers } from "@/infra/migrations/1798670365292_fix-property-numbers.ts";
import realEstateProperty, {
  type RealEstateProperty,
} from "@/models/real-estate-property.ts";
import orchestrator from "@/tests/orchestrator.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

// `up` só enfileira o SQL em `pgm.sql`; aqui o SQL é executado e aguardado.
async function runMigration() {
  const pending: Promise<unknown>[] = [];
  fixNumbers({
    sql: (query: string) => pending.push(database.query(query)),
  } as unknown as MigrationBuilder);
  await Promise.all(pending);
}

let nextPropertyId = 1000;

async function createPropertyWith(propertyNumber: number | null) {
  const property = await realEstateProperty.create({
    year: 2026,
    physical_property_id: nextPropertyId++,
    physical_registration: "25.00003.0163.01",
    ctm: "00.00000.1000",
    ctm_count: 1,
    grouping: "I",
    land_area: 100,
    built_area: 50,
    property_neighborhood: "Centro",
    owner_name: "Teste",
    land_sector: "1",
    property_street: "Rua A",
    property_number: propertyNumber,
  });
  return findById(property.id);
}

async function findById(id: string) {
  const results = await database.query<RealEstateProperty>({
    text: `
      SELECT
        *
      FROM
        real_estate_properties
      WHERE
        id = $1
    ;`,
    values: [id],
  });
  return results.rows[0]!;
}

describe("infra/migrations/1798670365292_fix-property-numbers.ts", () => {
  describe(".up()", () => {
    test.each([
      [1.23, 123],
      [0.05, 5],
      [12.5, 1250],
      [1234.56, 123456],
    ])("Com o número %s, grava %s", async (propertyNumber, expected) => {
      const before = await createPropertyWith(propertyNumber);

      await runMigration();

      const migrated = await findById(before.id);
      expect(migrated).toEqual({
        ...before,
        property_number: migrated.property_number,
        updated_at: migrated.updated_at,
      });
      expect(Number(migrated.property_number)).toBe(expected);
      expect(migrated.updated_at > before.updated_at).toBe(true);
    });

    test.each([null, 0, 1, 100, 1234])(
      "Com o número %s, não altera",
      async (propertyNumber) => {
        const before = await createPropertyWith(propertyNumber);

        await runMigration();

        expect(await findById(before.id)).toEqual(before);
      },
    );
  });
});
