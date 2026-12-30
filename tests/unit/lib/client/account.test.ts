import { getAccountChanges, getAccountStatus } from "@/lib/client/account.ts";
import type { ManagedUser } from "@/lib/client/api.ts";

const user = { name: "Ana", username: "ana", email: "ana@example.com" };

describe("lib/client/account.ts", () => {
  describe(".getAccountChanges()", () => {
    test("Com o que mudou, sem os espaços das pontas", () => {
      expect(
        getAccountChanges(
          { ...user, name: " Ana Maria ", email: "ana@example.com " },
          user,
        ),
      ).toEqual({ name: "Ana Maria" });
    });

    test("Vazio quando nada mudou", () => {
      expect(getAccountChanges(user, user)).toEqual({});
    });
  });

  describe(".getAccountStatus()", () => {
    test.each([
      ["Ativo", null, null],
      ["Ativo", null, "2020-01-01T00:00:00.000Z"],
      ["Suspenso", null, "2999-01-01T00:00:00.000Z"],
      ["Banido", "2020-01-01T00:00:00.000Z", "2999-01-01T00:00:00.000Z"],
    ])(
      "%s com banned_at %s e timeout_until %s",
      (label, banned_at, timeout_until) => {
        expect(
          getAccountStatus({
            banned_at,
            timeout_until,
          } as unknown as ManagedUser).label,
        ).toBe(label);
      },
    );
  });
});
