import type { MigrationBuilder } from "node-pg-migrate";

import database from "@/infra/database.ts";
import { up as addDots } from "@/infra/migrations/1798663987803_add-dots-to-property-registrations.ts";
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
  addDots({
    sql: (query: string) => pending.push(database.query(query)),
  } as unknown as MigrationBuilder);
  await Promise.all(pending);
}

let nextPropertyId = 1000;

// O model já grava com os pontos: o valor antigo vai direto no banco.
async function createPropertyWith(registration: string) {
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
  });
  await database.query({
    text: `
      UPDATE
        real_estate_properties
      SET
        physical_registration = $2
      WHERE
        id = $1
    ;`,
    values: [property.id, registration],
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

describe("infra/migrations/1798663987803_add-dots-to-property-registrations.ts", () => {
  describe(".up()", () => {
    test.each([
      ["2500003016301", "25.00003.0163.01"],
      ["25000030163012", "25.00003.0163.012"],
      ["250000301630123", "25.00003.0163.0123"],
    ])("Com a inscrição %s, grava %s", async (registration, expected) => {
      const before = await createPropertyWith(registration);

      await runMigration();

      const migrated = await findById(before.id);
      expect(migrated).toEqual({
        ...before,
        physical_registration: expected,
        updated_at: migrated.updated_at,
      });
      expect(migrated.updated_at > before.updated_at).toBe(true);
    });

    test.each([
      "25.00003.0163.01",
      "001.002.001",
      "250000301630",
      "2500003016301234",
    ])("Com a inscrição %s, não altera", async (registration) => {
      const before = await createPropertyWith(registration);

      await runMigration();

      expect(await findById(before.id)).toEqual(before);
    });
  });
});
