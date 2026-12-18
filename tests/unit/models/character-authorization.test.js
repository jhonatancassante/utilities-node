import { ACTIVE_USER_FEATURES } from "@/models/activation.js";
import authorization from "@/models/authorization.js";

describe("models/authorization.js", () => {
  describe(".can()", () => {
    const own = { user_id: "user-1" };
    const another = { user_id: "user-2" };

    test.each(["read:character", "update:character", "delete:character"])(
      "%s vale só para o personagem do próprio usuário",
      (feature) => {
        const user = { id: "user-1", features: [feature] };

        expect(authorization.can(user, feature, own)).toBe(true);
        expect(authorization.can(user, feature, another)).toBe(false);
      },
    );

    test("sem a feature, nem o próprio personagem é permitido", () => {
      const user = { id: "user-1", features: ["read:session"] };

      expect(authorization.can(user, "read:character", own)).toBe(false);
      expect(authorization.can(user, "read:character")).toBe(false);
    });

    test("sem recurso, vale apenas a feature (checagem de rota)", () => {
      const user = { id: "user-1", features: ["create:character"] };

      expect(authorization.can(user, "create:character")).toBe(true);
    });

    test("usuário sem id nunca é dono de um personagem", () => {
      const user = { features: ["read:character"] };

      expect(
        authorization.can(user, "read:character", { user_id: undefined }),
      ).toBe(false);
    });

    test("filterOutput da lista não inclui o JSON da ficha", () => {
      const user = { id: "user-1", features: ["read:character"] };
      const [item] = authorization.filterOutput(user, "read:character", [
        {
          id: "c1",
          user_id: "user-1",
          name: "Ana",
          schema_version: 1,
          summary: { level: 2 },
          created_at: "a",
          updated_at: "b",
          deleted_at: "x",
        },
      ]);

      expect(item).toEqual({
        id: "c1",
        name: "Ana",
        schema_version: 1,
        summary: { level: 2 },
        created_at: "a",
        updated_at: "b",
      });
    });
  });

  describe("ACTIVE_USER_FEATURES", () => {
    test("incluem as de Pokémon TCG Pocket e as de personagens", () => {
      expect(ACTIVE_USER_FEATURES).toEqual(
        expect.arrayContaining([
          "create:session",
          "read:session",
          "update:user",
          "read:pocket_collection",
          "update:pocket_collection",
          "create:character",
          "read:character",
          "update:character",
          "delete:character",
        ]),
      );
      expect(new Set(ACTIVE_USER_FEATURES).size).toBe(
        ACTIVE_USER_FEATURES.length,
      );
    });
  });
});
