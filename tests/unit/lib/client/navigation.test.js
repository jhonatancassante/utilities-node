import { jest } from "@jest/globals";

import { FALLBACK_PATH, goBack } from "@/lib/client/navigation.js";

function createRouter() {
  return { back: jest.fn(), push: jest.fn() };
}

describe("lib/client/navigation.js", () => {
  describe(".goBack()", () => {
    test("Com histórico de navegação", () => {
      const router = createRouter();

      expect(goBack(router, 3)).toBe("back");
      expect(router.back).toHaveBeenCalledTimes(1);
      expect(router.push).not.toHaveBeenCalled();
    });

    test("Com apenas a página atual no histórico", () => {
      const router = createRouter();

      expect(goBack(router, 1)).toBe("fallback");
      expect(router.push).toHaveBeenCalledWith(FALLBACK_PATH);
      expect(router.back).not.toHaveBeenCalled();
    });

    test("Com a página inicial como destino de segurança", () => {
      expect(FALLBACK_PATH).toBe("/");
    });
  });
});
