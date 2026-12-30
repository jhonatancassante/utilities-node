import type { MigrationBuilder } from "node-pg-migrate";

import {
  ACTIVE_USER_FEATURES,
  ADMIN_ROLE_ID,
  DEFAULT_ROLE_ID,
  ESSENTIAL_FEATURES,
} from "@/configs/features.ts";
import database from "@/infra/database.ts";
import { up as grantDefaultRole } from "@/infra/migrations/1798602717990_grant-default-role-to-active-users.ts";
import user from "@/models/user.ts";
import orchestrator from "@/tests/orchestrator.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

// `up` só enfileira o SQL em `pgm.sql`; aqui o SQL é executado e aguardado.
async function runMigration() {
  const pending: Promise<unknown>[] = [];
  grantDefaultRole({
    sql: (query: string) => pending.push(database.query(query)),
  } as unknown as MigrationBuilder);
  await Promise.all(pending);
}

async function createUserWith(features: string[], roleId: string | null) {
  const createdUser = await orchestrator.createUser();
  await database.query({
    text: `
      UPDATE
        users
      SET
        features = $2,
        role_id = $3
      WHERE
        id = $1
    ;`,
    values: [createdUser.id, features, roleId],
  });
  return user.findOneById(createdUser.id);
}

describe("infra/migrations/1798602717990_grant-default-role-to-active-users.ts", () => {
  describe(".up()", () => {
    test("Com conta ativada sem perfil, dá o perfil e tira das avulsas o que ele já dá", async () => {
      const legacy = await createUserWith(
        ["read:status:all", ...ACTIVE_USER_FEATURES, "create:certificate"],
        null,
      );

      await runMigration();

      const migrated = await user.findOneById(legacy.id);
      expect(migrated.role).toMatchObject({ id: DEFAULT_ROLE_ID, level: 1 });
      expect(migrated.standalone_features).toEqual([
        ...ESSENTIAL_FEATURES,
        "read:status:all",
        "create:certificate",
      ]);
      expect(migrated.features.toSorted()).toEqual(legacy.features.toSorted());
    });

    test("Com feature do perfil faltando na conta, passa a tê-la pelo perfil", async () => {
      const legacy = await createUserWith(["create:session"], null);

      await runMigration();

      const migrated = await user.findOneById(legacy.id);
      expect(migrated.standalone_features).toEqual(ESSENTIAL_FEATURES);
      expect(migrated.features.toSorted()).toEqual(
        ACTIVE_USER_FEATURES.toSorted(),
      );
    });

    test("Com a conta já migrada, não muda mais nada", async () => {
      const legacy = await createUserWith(ACTIVE_USER_FEATURES, null);

      await runMigration();
      const migrated = await user.findOneById(legacy.id);
      await runMigration();

      expect(await user.findOneById(legacy.id)).toEqual(migrated);
    });

    test.each([
      ["que já tem perfil", ACTIVE_USER_FEATURES, ADMIN_ROLE_ID],
      ["que aguarda ativação", ["read:activation_token"], null],
      ["que perdeu o acesso ao site", ["read:character"], null],
    ])("Com conta %s, não altera", async (_, features, roleId) => {
      const before = await createUserWith(features, roleId);

      await runMigration();

      expect(await user.findOneById(before.id)).toEqual(before);
    });
  });
});
