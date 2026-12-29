// `requiredFeatures`: basta ter uma delas para a seção aparecer.
const adminSectionsList = [
  {
    id: "users",
    title: "Gerenciar usuários",
    description:
      "Consulte contas e gerencie dados, status e permissões conforme suas autorizações.",
    href: "/admin/users",
    icon: "fa-users-cog",
    requiredFeatures: ["read:user:others"],
  },
  {
    id: "roles",
    title: "Gerenciar perfis de acesso",
    description:
      "Monte conjuntos de features para dar de uma vez a cada usuário.",
    href: "/admin/roles",
    icon: "fa-user-tag",
    requiredFeatures: ["create:role", "update:role", "delete:role"],
  },
  {
    id: "migrations",
    title: "Gerenciar migrations",
    description:
      "Consulte e aplique as alterações pendentes do banco de dados.",
    href: "/admin/migrations",
    icon: "fa-database",
    requiredFeatures: ["read:migration"],
  },
  {
    id: "audit",
    title: "Auditoria",
    description: "Consulte ações administrativas e de segurança do sistema.",
    href: "/admin/audit",
    icon: "fa-clipboard-list",
    requiredFeatures: ["read:audit"],
  },
  {
    id: "assessed-values",
    title: "Valores venais",
    description:
      "Consulte, cadastre, atualize e importe os valores venais anuais.",
    href: "/admin/assessed-values",
    icon: "fa-calculator",
    requiredFeatures: ["read:assessed_value"],
  },
  {
    id: "real-estate-properties",
    title: "Imóveis",
    description: "Consulte e gerencie os dados cadastrais dos imóveis.",
    href: "/admin/real-estate-properties",
    icon: "fa-home",
    requiredFeatures: ["read:real_estate_property"],
  },
  {
    id: "positions",
    title: "Gerenciar cargos",
    description: "Consulte e mantenha os cargos disponíveis no sistema.",
    href: "/admin/positions",
    icon: "fa-id-badge",
    requiredFeatures: ["read:position"],
  },
  {
    id: "usage",
    title: "Uso do site",
    description:
      "Acompanhe o uso das ferramentas e aplicações por período e por dia.",
    href: "/admin/usage",
    icon: "fa-chart-bar",
    requiredFeatures: ["read:usage"],
  },
  {
    id: "status",
    title: "Status do sistema",
    description: "Acesse as métricas do sistema e a versão do banco de dados.",
    href: "/status",
    icon: "fa-chart-line",
    requiredFeatures: ["read:status:all"],
  },
];

// Ordem alfabética pelo título (pt-BR), independente da ordem de declaração.
export const adminSections = Object.freeze(
  [...adminSectionsList].sort((a, b) =>
    a.title.localeCompare(b.title, "pt-BR"),
  ),
);
