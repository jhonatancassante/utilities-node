import database from "@/infra/database.ts";
import position from "@/models/position.ts";
import user from "@/models/user.ts";
import orchestrator from "@/tests/orchestrator.ts";

const DUPLICATED_ERROR = {
  name: "ValidationError",
  message: "Já existe um cargo cadastrado com este nome.",
  action: "Escolha outro nome para o cargo.",
};

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("models/position.ts", () => {
  describe(".create()", () => {
    test("Com o mesmo nome ao mesmo tempo, cadastra um só", async () => {
      const results = await Promise.allSettled(
        ["Contador", "contador", "CONTADOR"].map((name) =>
          position.create({ name }),
        ),
      );

      expect(findErrors(results)).toEqual([DUPLICATED_ERROR, DUPLICATED_ERROR]);
    });
  });

  describe(".update()", () => {
    test("O novo nome chega a quem tem o cargo, e só a eles", async () => {
      const engineer = await position.create({ name: "Engenheiro" });
      await position.create({ name: "Arquiteto" });
      const holder = await createUserWithPosition("Engenheiro");
      const other = await createUserWithPosition("Arquiteto");

      await position.update(engineer.id, { name: "Engenheiro Civil" });

      expect((await user.findOneById(holder.id)).position).toBe(
        "Engenheiro Civil",
      );
      expect((await user.findOneById(other.id)).position).toBe("Arquiteto");
    });

    test("Com dois cargos recebendo o mesmo nome ao mesmo tempo, altera um só", async () => {
      const first = await position.create({ name: "Fiscal" });
      const second = await position.create({ name: "Auditor" });

      const results = await Promise.allSettled([
        position.update(first.id, { name: "Analista" }),
        position.update(second.id, { name: "analista" }),
      ]);

      expect(findErrors(results)).toEqual([DUPLICATED_ERROR]);
    });
  });
});

async function createUserWithPosition(name: string) {
  const createdUser = await orchestrator.createUser();
  await database.query({
    text: `
      UPDATE
        users
      SET
        position = $2
      WHERE
        id = $1
    ;`,
    values: [createdUser.id, name],
  });
  return createdUser;
}

function findErrors(results: PromiseSettledResult<unknown>[]) {
  return results
    .filter((result) => result.status === "rejected")
    .map(({ reason: { name, message, action } }) => ({
      name,
      message,
      action,
    }));
}
