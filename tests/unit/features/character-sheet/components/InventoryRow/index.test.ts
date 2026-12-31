import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import InventoryRow from "@/features/character-sheet/components/InventoryRow";

const noop = () => {};

const render = (props: Partial<ComponentProps<typeof InventoryRow>>) =>
  renderToStaticMarkup(
    createElement(InventoryRow, {
      item: { type: "weapon", id: "longsword", quantity: 1 },
      equipped: false,
      name: "Espada longa",
      materialOptions: [],
      materialEffectText: "",
      onQuantityChange: noop,
      onMaterialChange: noop,
      onEnchantmentsChange: noop,
      onInUseChange: noop,
      onRemove: noop,
      ...props,
    } as ComponentProps<typeof InventoryRow>),
  );

describe("features/character-sheet/components/InventoryRow/index.tsx", () => {
  describe("InventoryRow", () => {
    test("Mostra em selos o dano e os espaços da arma", () => {
      const row = render({});

      expect(row).toContain("Dano 1d8");
      expect(row).toContain("1 espaço");
      expect(row).not.toContain("Em uso");
    });

    test("Marca a armadura em uso", () => {
      expect(
        render({
          item: { type: "armor", id: "leather-armor", quantity: 1 },
          name: "Armadura de couro",
          equipped: true,
        }),
      ).toContain("Em uso");
    });

    test("Só trava a quantidade do item inicial durante a criação", () => {
      const item = {
        type: "weapon",
        id: "longsword",
        quantity: 1,
        source: "starting-equipment",
      } as const;

      expect(render({ item, quantityLocked: true })).toContain('disabled=""');
      expect(render({ item })).not.toContain('disabled=""');
    });

    test("Mostra o valor do item personalizado uma vez só", () => {
      const row = render({
        item: {
          type: "custom",
          id: "custom",
          name: "Joia",
          quantity: 1,
          value: 300,
          spaces: 0.5,
        },
        name: "Joia",
      });

      expect(row.match(/T\$ 300/g)).toHaveLength(1);
      expect(row).toContain("0,5 espaços");
    });
  });
});
