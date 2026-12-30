import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import ToggleList from "@/features/character-sheet/components/ToggleList";

const LIMIT_NOTICE = "Você já fez todas as escolhas";

function render(props: Partial<ComponentProps<typeof ToggleList>>) {
  return renderToStaticMarkup(
    createElement(ToggleList, {
      name: "Poderes",
      options: [{ id: "dodge", name: "Esquiva", repeatable: true }],
      selected: [],
      onToggle: () => {},
      ...props,
    }),
  );
}

const readTag = (html: string, text: string) =>
  html.match(new RegExp(`<[^<]*${text}`))?.[0];

describe("features/character-sheet/components/ToggleList/index.tsx", () => {
  describe("ToggleList", () => {
    test("Com o lugar do aviso de limite reservado antes de ele aparecer", () => {
      const before = render({ maxSelection: 1 });
      const after = render({ maxSelection: 1, selected: ["dodge"] });

      expect(readTag(before, LIMIT_NOTICE)).toContain("invisible");
      expect(readTag(after, LIMIT_NOTICE)).toBeDefined();
      expect(readTag(after, LIMIT_NOTICE)).not.toContain("invisible");
      expect(render({})).not.toContain(LIMIT_NOTICE);
    });

    test("Com os botões de quantidade no limite, sem tirar o foco deles", () => {
      const html = render({ maxSelection: 0 });

      expect(html.match(/aria-disabled="true"/g)).toHaveLength(2);
      expect(html).not.toContain(' disabled=""');
    });
  });
});
