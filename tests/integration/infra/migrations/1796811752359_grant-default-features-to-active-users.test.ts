import database from "@/infra/database.ts";
import { ACTIVE_USER_FEATURES } from "@/configs/features.ts";
import user from "@/models/user.ts";
import orchestrator from "@/tests/orchestrator.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

// As migrations antigas ficam em `.js`: pelo caminho em uma variável, o
// TypeScript não procura os tipos que elas não têm. O `@/` só vale em caminho
// escrito direto no import.
const migrationPath: string =
  "../../../../infra/migrations/1796811752359_grant-default-features-to-active-users.js";
const { up: grantDefaultFeatures } = await import(migrationPath);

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
  const pending: Promise<unknown>[] = [];
  grantDefaultFeatures({
    sql: (query: string) => pending.push(database.query(query)),
  });
  await Promise.all(pending);
}

describe("infra/migrations/1796811752359_grant-default-features-to-active-users.js", () => {
  describe(".up()", () => {
    test("Com contas já ativadas, dá as features sem duplicar e sem tocar nas demais", async () => {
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

    test("Com contas que ainda aguardam ativação, não dá as features", async () => {
      const pending = await orchestrator.createUser();
      const before = await user.findOneById(pending.id);

      await runMigration();

      const after = await user.findOneById(pending.id);
      expect(after.features).toEqual(before.features);
      expect(after.features).not.toContain("create:character");
    });
  });
});
