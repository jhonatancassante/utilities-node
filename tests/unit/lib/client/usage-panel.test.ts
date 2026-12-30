import { Layers, QrCode, UserRound, Users } from "lucide-react";

import {
  formatDay,
  formatMonthYearLabel,
  formatMonthLabel,
  resolveUsageItem,
  getUsageViewModel,
  toMonthlyBars,
} from "@/lib/client/usage-panel.ts";
import type { UsageOverview } from "@/lib/client/api.ts";

const resolveItem = ({ slug }: { slug: string }) =>
  slug === "qr-code"
    ? { title: "Gerador de QR Code", icon: QrCode }
    : undefined;

function createSummary(overrides: Partial<UsageOverview> = {}) {
  return {
    certificates: {
      current_month: 0,
      by_month: [
        { month: "2026-10", total: 0 },
        { month: "2026-11", total: 0 },
      ],
    },
    top_usage: { period_days: 30, items: [] },
    users_total: 0,
    pocket_cards_total: 0,
    characters_total: 0,
    ...overrides,
  } as UsageOverview;
}

describe("lib/client/usage-panel.ts", () => {
  describe(".formatMonthLabel()", () => {
    test("Converte o mês no formato AAAA-MM para a abreviação em português", () => {
      expect(formatMonthLabel("2026-01")).toBe("jan");
      expect(formatMonthLabel("2026-12")).toBe("dez");
    });
  });

  describe(".formatMonthYearLabel()", () => {
    test("Mostra mês abreviado e ano com dois dígitos", () => {
      expect(formatMonthYearLabel("2026-11")).toBe("nov/26");
      expect(formatMonthYearLabel("2027-01")).toBe("jan/27");
    });
  });

  describe(".toMonthlyBars()", () => {
    test("Converte a série mensal em colunas e destaca o último mês", () => {
      expect(
        toMonthlyBars([
          { month: "2026-10", total: 4 },
          { month: "2026-11", total: 0 },
        ]),
      ).toEqual([
        { key: "2026-10", label: "out/26", value: 4, highlight: false },
        { key: "2026-11", label: "nov/26", value: 0, highlight: true },
      ]);
    });
  });

  describe(".formatDay()", () => {
    test("Converte AAAA-MM-DD para DD/MM/AAAA sem mudar de dia", () => {
      expect(formatDay("2026-11-01")).toBe("01/11/2026");
    });
  });

  describe(".resolveUsageItem()", () => {
    test("Encontra ferramentas e aplicações pelo tipo e código", () => {
      expect(resolveUsageItem({ kind: "tool", slug: "qr-code" })!.slug).toBe(
        "qr-code",
      );
      expect(
        resolveUsageItem({ kind: "entertainment", slug: "pokemon-pocket" })!
          .slug,
      ).toBe("pokemon-pocket");
      expect(
        resolveUsageItem({ kind: "entertainment", slug: "qr-code" }),
      ).toBeUndefined();
    });

    test("Devolve undefined para itens que não existem", () => {
      expect(
        resolveUsageItem({ kind: "tool", slug: "removida" }),
      ).toBeUndefined();
    });
  });

  describe(".getUsageViewModel()", () => {
    test("Sem nenhum dado real, não exibe nada", () => {
      expect(getUsageViewModel(createSummary(), resolveItem)).toEqual({
        stats: [],
        certificates: null,
        topUsage: null,
        hasAnything: false,
      });
    });

    test("Mostra apenas os cartões que têm números", () => {
      const view = getUsageViewModel(
        createSummary({ users_total: 1, pocket_cards_total: 1200 }),
        resolveItem,
      );

      expect(view.stats).toEqual([
        {
          key: "users",
          icon: Users,
          value: "1",
          label: "Usuário cadastrado",
        },
        {
          key: "pocket",
          icon: Layers,
          value: "1.200",
          label: "Cartas do Pokémon TCG Pocket marcadas",
        },
      ]);
      expect(view.hasAnything).toBe(true);
    });

    test("Mostra o total de fichas criadas, no singular e no plural", () => {
      const single = getUsageViewModel(
        createSummary({ characters_total: 1 }),
        resolveItem,
      );
      const several = getUsageViewModel(
        createSummary({ characters_total: 1500 }),
        resolveItem,
      );

      expect(single.stats).toEqual([
        {
          key: "characters",
          icon: UserRound,
          value: "1",
          label: "Ficha de personagem criada",
        },
      ]);
      expect(several.stats[0]).toMatchObject({
        value: "1.500",
        label: "Fichas de personagem criadas",
      });
    });

    test("Monta as colunas de certidões e destaca o mês atual", () => {
      const view = getUsageViewModel(
        createSummary({
          certificates: {
            current_month: 3,
            by_month: [
              { month: "2026-10", total: 5 },
              { month: "2026-11", total: 3 },
            ],
          },
        }),
        resolveItem,
      );

      expect(view.certificates).toEqual([
        { key: "2026-10", label: "out", value: 5, highlight: false },
        { key: "2026-11", label: "nov", value: 3, highlight: true },
      ]);
      expect(view.stats[0]).toMatchObject({ key: "certificates", value: "3" });
    });

    test("Ignora itens de uso que não existem mais no registro", () => {
      const view = getUsageViewModel(
        createSummary({
          top_usage: {
            period_days: 30,
            items: [
              { kind: "tool", slug: "qr-code", total: 10 },
              { kind: "tool", slug: "removida", total: 99 },
            ],
          },
        }),
        resolveItem,
      );

      expect(view.topUsage).toEqual([
        {
          key: "tool:qr-code",
          label: "Gerador de QR Code",
          icon: QrCode,
          value: 10,
        },
      ]);
    });
  });
});
