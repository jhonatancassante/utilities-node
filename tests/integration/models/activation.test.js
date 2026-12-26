import database from "@/infra/database.js";
import { ServiceError } from "@/infra/errors.js";
import activation from "@/models/activation.js";
import user from "@/models/user.js";
import orchestrator from "@/tests/orchestrator";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

async function findTokenById(id) {
  const results = await database.query({
    text: "SELECT * FROM user_activation_tokens WHERE id = $1;",
    values: [id],
  });
  return results.rows[0];
}

describe("models/activation.js", () => {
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

      expect((await findTokenById(token.id)).used_at).toBeNull();
      expect((await user.findOneById(createdUser.id)).features).toEqual([
        "read:activation_token",
      ]);
    });

    test("Com usuário já ativo, o token continua sem uso", async () => {
      const createdUser = await orchestrator.createUser();
      await orchestrator.activateUser(createdUser);
      const token = await activation.create(createdUser.id);

      await expect(activation.activate(token.id)).rejects.toThrow(
        "Você não pode mais utilizar tokens de ativação.",
      );

      expect((await findTokenById(token.id)).used_at).toBeNull();
    });
  });
});
