import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import LoadMeter from "@/features/character-sheet/components/LoadMeter";

const render = (carried: number, capacity: number, overloaded = false) =>
  renderToStaticMarkup(
    createElement(LoadMeter, { carried, capacity, overloaded }),
  );

describe("features/character-sheet/components/LoadMeter/index.tsx", () => {
  describe("LoadMeter", () => {
    test("Muda de cor a partir de 80% e quando passa do limite", () => {
      expect(render(7.5, 10)).not.toMatch(/bg-warning|bg-destructive/);

      expect(render(8, 10)).toContain("bg-warning");
      expect(render(10, 10)).not.toContain("bg-destructive");

      const over = render(12, 10, true);
      expect(over).toContain("bg-destructive");
      expect(over).not.toContain("bg-warning");
      expect(over).toContain("12/10 espaços — sobrecarregado");
    });

    test("Aceita quem não consegue carregar nada", () => {
      expect(render(0, 0)).toContain('aria-valuenow="100"');
    });
  });
});
