import { jest } from "@jest/globals";

import { trackCharacterCreated, trackUsage } from "@/lib/client/usage.js";

function createWindow({ doNotTrack = null, storage } = {}) {
  const store = new Map();
  return {
    navigator: { doNotTrack },
    sessionStorage: storage ?? {
      getItem: (key) => store.get(key) ?? null,
      setItem: (key, value) => store.set(key, value),
    },
  };
}

describe("lib/client/usage.js", () => {
  beforeEach(() => {
    jest.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue({}),
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
    delete globalThis.window;
  });

  describe(".trackUsage()", () => {
    test("Envia o tipo e o código da ferramenta", () => {
      globalThis.window = createWindow();

      trackUsage("tool", "qr-code");

      expect(fetch).toHaveBeenCalledWith(
        "/api/v1/usage/events",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ kind: "tool", slug: "qr-code" }),
          keepalive: true,
        }),
      );
    });

    test("Registra só uma vez por sessão para a mesma ferramenta", () => {
      globalThis.window = createWindow();

      trackUsage("tool", "qr-code");
      trackUsage("tool", "qr-code");
      trackUsage("tool", "pdf-merger");

      expect(fetch).toHaveBeenCalledTimes(2);
    });

    test("Respeita o Do Not Track", () => {
      globalThis.window = createWindow({ doNotTrack: "1" });

      trackUsage("tool", "qr-code");

      expect(fetch).not.toHaveBeenCalled();
    });

    test("Registra mesmo quando o sessionStorage não está disponível", () => {
      globalThis.window = createWindow({
        storage: {
          getItem: () => {
            throw new Error("bloqueado");
          },
          setItem: () => {
            throw new Error("bloqueado");
          },
        },
      });

      trackUsage("tool", "qr-code");

      expect(fetch).toHaveBeenCalledTimes(1);
    });

    test("Não faz nada fora do navegador", () => {
      trackUsage("tool", "qr-code");

      expect(fetch).not.toHaveBeenCalled();
    });

    test("Ignora falhas de rede", async () => {
      globalThis.window = createWindow();
      fetch.mockRejectedValue(new Error("offline"));
      const onUnhandled = jest.fn();
      process.once("unhandledRejection", onUnhandled);

      trackUsage("tool", "qr-code");
      await new Promise((resolve) => setTimeout(resolve, 0));

      process.off("unhandledRejection", onUnhandled);
      expect(fetch).toHaveBeenCalledTimes(1);
      expect(onUnhandled).not.toHaveBeenCalled();
    });
  });

  describe(".trackCharacterCreated()", () => {
    test("Avisa que uma ficha foi criada, sem enviar dados", () => {
      globalThis.window = createWindow();

      trackCharacterCreated();

      expect(fetch).toHaveBeenCalledWith(
        "/api/v1/usage/characters",
        expect.objectContaining({ method: "POST", keepalive: true }),
      );
      expect(fetch.mock.calls[0][1].body).toBeUndefined();
    });

    test("Conta cada ficha, mesmo na mesma sessão", () => {
      globalThis.window = createWindow();

      trackCharacterCreated();
      trackCharacterCreated();

      expect(fetch).toHaveBeenCalledTimes(2);
    });

    test("Respeita o Do Not Track", () => {
      globalThis.window = createWindow({ doNotTrack: "1" });

      trackCharacterCreated();

      expect(fetch).not.toHaveBeenCalled();
    });

    test("Não faz nada fora do navegador", () => {
      trackCharacterCreated();

      expect(fetch).not.toHaveBeenCalled();
    });

    test("Ignora falhas de rede", async () => {
      globalThis.window = createWindow();
      fetch.mockRejectedValue(new Error("offline"));
      const onUnhandled = jest.fn();
      process.once("unhandledRejection", onUnhandled);

      trackCharacterCreated();
      await new Promise((resolve) => setTimeout(resolve, 0));

      process.off("unhandledRejection", onUnhandled);
      expect(fetch).toHaveBeenCalledTimes(1);
      expect(onUnhandled).not.toHaveBeenCalled();
    });
  });
});
