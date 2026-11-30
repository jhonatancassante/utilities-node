import { jest } from "@jest/globals";

import { createTtlCache } from "@/lib/server/ttl-cache.js";

describe("lib/server/ttl-cache.js", () => {
  describe(".createTtlCache()", () => {
    test("Reutiliza o valor enquanto não expira", async () => {
      let currentTime = 1000;
      const cache = createTtlCache({
        ttlInMilliseconds: 500,
        now: () => currentTime,
      });
      const loader = jest.fn().mockResolvedValue("valor");

      expect(await cache.get(loader)).toBe("valor");
      currentTime += 499;
      expect(await cache.get(loader)).toBe("valor");

      expect(loader).toHaveBeenCalledTimes(1);
    });

    test("Recalcula o valor depois de expirar", async () => {
      let currentTime = 1000;
      const cache = createTtlCache({
        ttlInMilliseconds: 500,
        now: () => currentTime,
      });
      const loader = jest
        .fn()
        .mockResolvedValueOnce("primeiro")
        .mockResolvedValueOnce("segundo");

      expect(await cache.get(loader)).toBe("primeiro");
      currentTime += 500;
      expect(await cache.get(loader)).toBe("segundo");

      expect(loader).toHaveBeenCalledTimes(2);
    });

    test("Com tempo de vida zero, nunca reutiliza o valor", async () => {
      const cache = createTtlCache({ ttlInMilliseconds: 0 });
      const loader = jest.fn().mockResolvedValue("valor");

      await cache.get(loader);
      await cache.get(loader);

      expect(loader).toHaveBeenCalledTimes(2);
    });

    test("Chamadas simultâneas dividem o mesmo cálculo", async () => {
      const cache = createTtlCache({ ttlInMilliseconds: 0 });
      const loader = jest.fn().mockResolvedValue("valor");

      const results = await Promise.all([
        cache.get(loader),
        cache.get(loader),
        cache.get(loader),
      ]);

      expect(results).toEqual(["valor", "valor", "valor"]);
      expect(loader).toHaveBeenCalledTimes(1);
    });

    test("Não guarda falhas e permite tentar de novo", async () => {
      const cache = createTtlCache({ ttlInMilliseconds: 1000 });
      const loader = jest
        .fn()
        .mockRejectedValueOnce(new Error("falhou"))
        .mockResolvedValueOnce("valor");

      await expect(cache.get(loader)).rejects.toThrow("falhou");
      expect(await cache.get(loader)).toBe("valor");
    });

    test("clear() descarta o valor guardado", async () => {
      const cache = createTtlCache({ ttlInMilliseconds: 1000 });
      const loader = jest.fn().mockResolvedValue("valor");

      await cache.get(loader);
      cache.clear();
      await cache.get(loader);

      expect(loader).toHaveBeenCalledTimes(2);
    });
  });
});
