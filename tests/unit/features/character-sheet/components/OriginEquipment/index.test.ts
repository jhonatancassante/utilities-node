import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import OriginEquipment from "@/features/character-sheet/components/OriginEquipment";
import { weapons } from "@/features/character-sheet/lib/rules/data/weapons.ts";

describe("features/character-sheet/components/OriginEquipment/index.tsx", () => {
  describe("OriginEquipment", () => {
    test("Com a arma mágica que a ficha salva já tem, mostra a arma no campo", () => {
      const { id } = weapons.find(({ name }) => name === "Espada Baronial")!;

      expect(
        renderToStaticMarkup(
          createElement(OriginEquipment, {
            originId: "soldier",
            originEntries: [{ item: "Uma arma marcial" }],
            originChoices: { 0: { weaponId: id } },
            updateOriginChoice: () => {},
            originMoneyBonus: 0,
          }),
        ),
      ).toContain("Espada Baronial");
    });
  });
});
