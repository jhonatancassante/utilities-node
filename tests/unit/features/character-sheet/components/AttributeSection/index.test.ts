import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import AttributeSection from "@/features/character-sheet/components/AttributeSection";
import useCharacterDraft from "@/features/character-sheet/hooks/use-character-draft.ts";
import {
  FREE_ATTRIBUTE_MAX,
  FREE_ATTRIBUTE_MIN,
} from "@/features/character-sheet/lib/rules/constants.ts";

describe("features/character-sheet/components/AttributeSection/index.tsx", () => {
  describe("AttributeSection", () => {
    test("Com o valor no limite, bloqueia o botão sem tirar o foco dele", () => {
      function Page() {
        const character = useCharacterDraft();

        return createElement(AttributeSection, {
          character: {
            ...character,
            draft: {
              ...character.draft,
              attributeMethod: "free",
              baseAttributes: {
                ...character.draft.baseAttributes,
                strength: FREE_ATTRIBUTE_MAX,
                dexterity: FREE_ATTRIBUTE_MIN,
              },
            },
          },
        });
      }

      const html = renderToStaticMarkup(createElement(Page));

      expect(html.match(/aria-disabled="true"/g)).toHaveLength(2);
      expect(html).not.toContain(' disabled=""');
    });
  });
});
