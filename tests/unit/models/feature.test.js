import { jest } from "@jest/globals";

import database from "@/infra/database.js";
import { ValidationError } from "@/infra/errors.js";
import feature from "@/models/feature.js";

function mockVisible(...names) {
  jest
    .spyOn(database, "query")
    .mockResolvedValue({ rows: names.map((name) => ({ name })) });
}

afterEach(() => {
  jest.restoreAllMocks();
});

describe("models/feature.js", () => {
  describe(".resolveSelection()", () => {
    test("Retira as repetidas e mantém as ocultas que já estavam na conta", async () => {
      mockVisible("read:usage", "read:audit");

      await expect(
        feature.resolveSelection(
          ["read:usage", "read:usage"],
          ["read:audit", "read:activation_token"],
        ),
      ).resolves.toEqual(["read:usage", "read:activation_token"]);
    });

    test("Com uma oculta ou inexistente que não estava na conta", async () => {
      mockVisible("read:usage");

      await expect(
        feature.resolveSelection(["read:usage", "create:user"]),
      ).rejects.toThrow(ValidationError);
    });
  });
});
