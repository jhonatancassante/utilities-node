// lib/client/usage-panel.js
// Transforma o resumo da API em dados prontos para o painel, escondendo tudo
// que ainda não tem números reais.
import { getEntertainmentAppBySlug } from "@/configs/entertainment.js";
import { getToolBySlug } from "@/configs/tools.js";

const MONTH_LABELS = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
];

// Ferramenta ou aplicação correspondente a um item de uso (ou undefined).
export function resolveUsageItem({ kind, slug }) {
  return kind === "tool"
    ? getToolBySlug(slug)
    : getEntertainmentAppBySlug(slug);
}

// Ex.: "2026-11-29" vira "29/11/2026" (sem conversão de fuso).
export function formatDay(day) {
  const [year, month, date] = day.split("-");
  return `${date}/${month}/${year}`;
}

function formatNumber(value) {
  return value.toLocaleString("pt-BR");
}

export function formatMonthLabel(month) {
  return MONTH_LABELS[Number(month.slice(5, 7)) - 1] ?? month;
}

// Ex.: "2026-11" vira "nov/26" (mostra o ano para diferenciar meses repetidos).
export function formatMonthYearLabel(month) {
  return `${formatMonthLabel(month)}/${month.slice(2, 4)}`;
}

// Converte uma série mensal da API em colunas do gráfico; o último mês (o
// atual) fica em destaque.
export function toMonthlyBars(byMonth) {
  return byMonth.map((item, index, list) => ({
    key: item.month,
    label: formatMonthYearLabel(item.month),
    value: item.total,
    highlight: index === list.length - 1,
  }));
}

export function getUsageViewModel(summary, resolveItem) {
  const certificates = summary.certificates.by_month.some(
    (item) => item.total > 0,
  )
    ? summary.certificates.by_month.map((item, index, list) => ({
        key: item.month,
        label: formatMonthLabel(item.month),
        value: item.total,
        highlight: index === list.length - 1,
      }))
    : null;

  const topItems = summary.top_usage.items
    .map((usageItem) => {
      const item = resolveItem(usageItem);
      return item
        ? {
            key: `${usageItem.kind}:${usageItem.slug}`,
            label: item.title,
            icon: item.icon,
            value: usageItem.total,
          }
        : null;
    })
    .filter(Boolean);

  const stats = [
    summary.certificates.current_month > 0 && {
      key: "certificates",
      icon: "fa-file-alt",
      value: formatNumber(summary.certificates.current_month),
      label: "Certidões emitidas neste mês",
    },
    summary.users_total > 0 && {
      key: "users",
      icon: "fa-users",
      value: formatNumber(summary.users_total),
      label:
        summary.users_total === 1
          ? "Usuário cadastrado"
          : "Usuários cadastrados",
    },
    summary.characters_total > 0 && {
      key: "characters",
      icon: "fa-user-shield",
      value: formatNumber(summary.characters_total),
      label:
        summary.characters_total === 1
          ? "Ficha de personagem criada"
          : "Fichas de personagem criadas",
    },
    summary.pocket_cards_total > 0 && {
      key: "pocket",
      icon: "fa-layer-group",
      value: formatNumber(summary.pocket_cards_total),
      label: "Cartas do Pokémon TCG Pocket marcadas",
    },
  ].filter(Boolean);

  return {
    stats,
    certificates,
    topUsage: topItems.length ? topItems : null,
    hasAnything: Boolean(stats.length || certificates || topItems.length),
  };
}
