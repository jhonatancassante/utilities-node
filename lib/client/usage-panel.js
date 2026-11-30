// lib/client/usage-panel.js
// Transforma o resumo da API em dados prontos para o painel, escondendo tudo
// que ainda não tem números reais.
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

function formatNumber(value) {
  return value.toLocaleString("pt-BR");
}

export function formatMonthLabel(month) {
  return MONTH_LABELS[Number(month.slice(5, 7)) - 1] ?? month;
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
