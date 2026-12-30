import { jest } from "@jest/globals";

import type { CurrentUser } from "@/lib/client/api.ts";
import {
  parseRememberedUser,
  rememberUser,
  REMEMBERED_USER_KEY,
} from "@/lib/client/remembered-user.ts";
import session from "@/lib/client/session.ts";

const REMEMBERED = {
  id: "user-id",
  username: "ana",
  features: ["read:session"],
  role: null,
  privileged_features: [],
};
const USER: CurrentUser = {
  ...REMEMBERED,
  name: "Ana Souza",
  email: "ana@example.com",
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-01-01T00:00:00.000Z",
};

describe("lib/client/remembered-user.ts", () => {
  let stored: Map<string, string>;

  beforeEach(() => {
    stored = new Map();
    Object.assign(globalThis, {
      window: {
        localStorage: {
          setItem: (key: string, value: string) => stored.set(key, value),
          removeItem: (key: string) => stored.delete(key),
        },
      },
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
    Reflect.deleteProperty(globalThis, "window");
  });

  function readStored() {
    return parseRememberedUser(stored.get(REMEMBERED_USER_KEY) ?? null);
  }

  test("Guarda só o que as telas precisam para abrir, sem dados pessoais", () => {
    rememberUser(USER);

    expect(readStored()).toEqual(REMEMBERED);
    expect(stored.get(REMEMBERED_USER_KEY)).not.toContain(USER.email);
    expect(stored.get(REMEMBERED_USER_KEY)).not.toContain(USER.name);
  });

  test.each([401, 403])(
    "Esquece quando o servidor responde %i",
    async (status) => {
      rememberUser(USER);
      jest
        .spyOn(globalThis, "fetch")
        .mockResolvedValue(Response.json({ message: "Não." }, { status }));

      await session.getCurrentUser();

      expect(stored.size).toBe(0);
    },
  );

  test("Continua lembrando quando o servidor está fora do ar", async () => {
    rememberUser(USER);
    jest
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(Response.json({ message: "Não." }, { status: 503 }));

    await expect(session.getCurrentUser()).rejects.toThrow();

    expect(readStored()).toEqual(REMEMBERED);
  });

  test("Esquece ao sair", async () => {
    rememberUser(USER);
    jest.spyOn(globalThis, "fetch").mockResolvedValue(Response.json({}));

    await session.logout();

    expect(stored.size).toBe(0);
  });

  test("Troca de conta: vale a última que o servidor confirmou", async () => {
    rememberUser(USER);
    jest
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(
        Response.json({ ...USER, id: "outro-id", username: "bia" }),
      );

    await session.getCurrentUser();

    expect(readStored()).toEqual({
      ...REMEMBERED,
      id: "outro-id",
      username: "bia",
    });
  });

  test.each([
    null,
    "",
    "texto solto",
    "[]",
    "{}",
    '{"id":"a","username":"b"}',
    '{"id":"a","username":"b","features":"todas","privileged_features":[],"role":null}',
  ])("Ignora o que está fora do formato: %s", (text) => {
    expect(parseRememberedUser(text)).toBeNull();
  });
});
