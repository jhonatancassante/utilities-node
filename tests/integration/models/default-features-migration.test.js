import database from "@/infra/database.js";
import { ACTIVE_USER_FEATURES } from "@/models/activation.js";
import user from "@/models/user.js";
import orchestrator from "@/tests/orchestrator";
import { up as grantDefaultFeatures } from "@/infra/migrations/1796811752359_grant-default-features-to-active-users.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

const DEFAULTS = [
  "read:pocket_collection",
  "update:pocket_collection",
  "create:character",
  "read:character",
  "update:character",
  "delete:character",
];

// `up` só enfileira o SQL em `pgm.sql`; aqui o SQL é executado e aguardado.
async function runMigration() {
  const pending = [];
  grantDefaultFeatures({ sql: (query) => pending.push(database.query(query)) });
  await Promise.all(pending);
}

describe("infra/migrations/1796811752359_grant-default-features-to-active-users.js", () => {
  describe(".up()", () => {
    test("As features existem na tabela features", async () => {
      const results = await database.query({
        text: "SELECT name FROM features WHERE name = ANY($1::varchar[]);",
        values: [DEFAULTS],
      });

      expect(results.rows.map(({ name }) => name).sort()).toEqual(
        [...DEFAULTS].sort(),
      );
    });

    test("Dá as features a quem já estava ativado, sem duplicar e sem tocar nas demais", async () => {
      const legacy = await orchestrator.createUser();
      await user.setFeatures(legacy.id, [
        "create:session",
        "read:session",
        "update:user",
        "read:status:all",
        "read:character",
      ]);

      const complete = await orchestrator.createUser();
      await user.setFeatures(complete.id, ACTIVE_USER_FEATURES);
      const before = await user.findOneById(complete.id);

      await runMigration();
      await runMigration(); // idempotente

      const migrated = await user.findOneById(legacy.id);
      expect(migrated.features).toEqual(
        expect.arrayContaining([...DEFAULTS, "read:status:all"]),
      );
      expect(
        migrated.features.filter((f) => f === "read:character"),
      ).toHaveLength(1);
      expect(new Set(migrated.features).size).toBe(migrated.features.length);

      const untouched = await user.findOneById(complete.id);
      expect(untouched.features).toEqual(before.features);
      expect(untouched.updated_at).toEqual(before.updated_at);
    });

    test("Não ativa contas que ainda aguardam ativação", async () => {
      const pending = await orchestrator.createUser();
      const before = await user.findOneById(pending.id);

      await runMigration();

      const after = await user.findOneById(pending.id);
      expect(after.features).toEqual(before.features);
      expect(after.features).not.toContain("create:character");
    });
  });
});
