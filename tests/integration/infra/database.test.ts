import database, { type DatabaseClient } from "@/infra/database.ts";
import { NotFoundError, ServiceError } from "@/infra/errors.ts";
import orchestrator from "@/tests/orchestrator.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

async function insertUser(client: DatabaseClient, email: string) {
  return await client.query({
    text: `
      INSERT INTO
        users (username, name, position, email, password)
      VALUES
        ($1, $1, 'Não informado', $2, 'x')
      RETURNING
        id
    ;`,
    values: [email.split("@")[0], email],
  });
}

async function countUsersByEmail(email: string) {
  const results = await database.query({
    text: `
      SELECT
        id
      FROM
        users
      WHERE
        email = $1
    ;`,
    values: [email],
  });
  return results.rowCount;
}

describe("infra/database.ts", () => {
  describe(".transaction()", () => {
    test("Sem erro no callback, confirma (COMMIT)", async () => {
      const result = await database.transaction(async (client) => {
        await insertUser(client, "commit@example.com");
        return "ok";
      });

      expect(result).toBe("ok");
      expect(await countUsersByEmail("commit@example.com")).toBe(1);
    });

    test("Com erro da aplicação no callback, desfaz (ROLLBACK) e repassa o erro", async () => {
      const error = await database
        .transaction(async (client) => {
          await insertUser(client, "rollback@example.com");
          throw new NotFoundError({ message: "falha de negócio" });
        })
        .catch((e) => e);

      expect(error).toBeInstanceOf(NotFoundError);
      expect(error.message).toBe("falha de negócio");
      expect(await countUsersByEmail("rollback@example.com")).toBe(0);
    });

    test("Com falha do banco no callback, desfaz tudo e lança ServiceError", async () => {
      const error = await database
        .transaction(async (client) => {
          await insertUser(client, "falha.banco@example.com");
          await client.query(`
            SELECT
              *
            FROM
              tabela_que_nao_existe
          ;`);
        })
        .catch((e) => e);

      expect(error).toBeInstanceOf(ServiceError);
      expect(error.cause.code).toBe("42P01");
      expect(await countUsersByEmail("falha.banco@example.com")).toBe(0);
    });
  });
});
