import { ESSENTIAL_FEATURES } from "@/configs/features.ts";
import database from "@/infra/database.ts";
import { ServiceError } from "@/infra/errors.ts";
import activation from "@/models/activation.ts";
import user from "@/models/user.ts";
import orchestrator from "@/tests/orchestrator.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

async function findTokenById(id: string) {
  const results = await database.query({
    text: `
      SELECT
        *
      FROM
        user_activation_tokens
      WHERE
        id = $1
    ;`,
    values: [id],
  });
  return results.rows[0];
}

describe("models/activation.ts", () => {
  describe(".create()", () => {
    test("O link vale por 15 minutos", async () => {
      const account = await orchestrator.createUser();
      const before = Date.now();

      const { expires_at } = await activation.create(account.id);

      const lifetime = expires_at.getTime() - before;
      expect(lifetime / 60_000).toBeCloseTo(15, 0);
    });
  });

  describe(".activate()", () => {
    test("Com falha ao ativar o usuário, o token continua sem uso", async () => {
      const createdUser = await orchestrator.createUser();
      const token = await activation.create(createdUser.id);

      // Falha real do banco no segundo passo (ativar o usuário): uma constraint
      // temporária recusa a feature `update:user`.
      await database.query(`
      ALTER TABLE users
        ADD CONSTRAINT tmp_recusa_usuario_ativo
        CHECK (NOT ('update:user' = ANY(features))) NOT VALID;
    `);

      let error;
      try {
        error = await activation.activate(token.id).catch((e) => e);
      } finally {
        await database.query(
          "ALTER TABLE users DROP CONSTRAINT tmp_recusa_usuario_ativo;",
        );
      }

      expect(error).toBeInstanceOf(ServiceError);
      expect(error.cause.code).toBe("23514");

      expect((await findTokenById(token.id))!.used_at).toBeNull();
      expect((await user.findOneById(createdUser.id)).features).toEqual([
        "read:activation_token",
      ]);
    });

    test("As features avulsas dadas antes da ativação continuam", async () => {
      const createdUser = await orchestrator.createUser();
      await orchestrator.addFeaturesToUser(createdUser, [
        "create:markdown_conversion",
        "read:session",
      ]);
      const token = await activation.create(createdUser.id);

      await activation.activate(token.id);

      const activatedUser = await user.findOneById(createdUser.id);
      expect(activatedUser.standalone_features).toEqual([
        ...ESSENTIAL_FEATURES,
        "create:markdown_conversion",
      ]);
    });

    test("Com usuário já ativo, o token continua sem uso", async () => {
      const createdUser = await orchestrator.createUser();
      await orchestrator.activateUser(createdUser);
      const token = await activation.create(createdUser.id);

      await expect(activation.activate(token.id)).rejects.toThrow(
        "Você não pode mais utilizar tokens de ativação.",
      );

      expect((await findTokenById(token.id))!.used_at).toBeNull();
    });
  });

  describe(".removeExpiredSignups()", () => {
    test("Com um cadastro que ficou sem link, só depois do prazo", async () => {
      const unfinished = await orchestrator.createUser();

      // Acabou de ser criado: o link pode estar a caminho.
      await expect(
        activation.removeExpiredSignups(unfinished),
      ).resolves.toEqual([]);

      await database.query({
        text: `
          UPDATE
            users
          SET
            created_at = NOW() - interval '16 minutes'
          WHERE
            id = $1
        ;`,
        values: [unfinished.id],
      });

      await expect(
        activation.removeExpiredSignups(unfinished),
      ).resolves.toEqual([
        { id: unfinished.id, profile_photo_public_id: null },
      ]);
    });
  });
});
