import loginCode from "@/models/login-code.ts";
import orchestrator from "@/tests/orchestrator.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("models/login-code.ts", () => {
  describe(".send()", () => {
    test("Com muitos códigos pedidos para a mesma conta", async () => {
      const createdUser = await orchestrator.createUser();

      for (let request = 1; request <= 10; request++) {
        await loginCode.send(createdUser);
      }

      await expect(loginCode.send(createdUser)).rejects.toMatchObject({
        name: "QuotaExceededError",
        statusCode: 429,
      });
    });
  });
});
