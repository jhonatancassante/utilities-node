// lib/client/breadcrumb.js
import { adminSections } from "@/configs/admin.js";
import { entertainmentApps } from "@/configs/entertainment.js";
import { tools } from "@/configs/tools.js";

const ROUTE_LABELS = Object.freeze({
  ...Object.fromEntries(
    [...adminSections, ...tools, ...entertainmentApps].map((item) => [
      item.href,
      item.title,
    ]),
  ),
  "/admin": "Administração",
  "/admin/assessed-values/new": "Novo valor venal",
  "/admin/audit/banned": "Contas banidas",
  "/admin/audit/migrations": "Migrations executadas",
  "/admin/positions/new": "Novo cargo",
  "/admin/real-estate-properties/import-review": "Revisar englobamento",
  "/admin/real-estate-properties/new": "Novo imóvel",
  "/cadastro": "Criar conta",
  "/diario-oficial/edicao-0012026": "Diário Oficial nº 001/2026",
  "/entertainment": "Entretenimento",
  "/login": "Entrar",
  "/login/recover": "Recuperar senha",
  "/perfil": "Meu perfil",
  "/tools": "Ferramentas",
  "/tools/certificates/new": "Nova certidão",
});

// Rotas com o identificador do registro ou o token no fim do endereço.
const DYNAMIC_LABELS = Object.freeze({
  "/admin/assessed-values": "Dados dos valores venais",
  "/admin/positions": "Dados do cargo",
  "/admin/real-estate-properties": "Dados do imóvel",
  "/cadastro/ativar": "Ativar conta",
  "/login/recover": "Redefinir senha",
  "/perfil/confirmar-email": "Confirmar e-mail",
  "/tools/certificates": "Dados da certidão",
});

// Só agrupam outros endereços: um link para eles daria em "não encontrada".
const GROUPS_WITHOUT_PAGE = [
  "/cadastro/ativar",
  "/diario-oficial",
  "/perfil/confirmar-email",
];

// Itens da navegação estrutural, da página inicial até `asPath`.
export function buildBreadcrumb(asPath) {
  const segments = asPath.split(/[?#]/)[0].split("/").filter(Boolean);

  if (segments.length === 0) {
    return [];
  }

  const hrefs = segments
    .map((_, index) => `/${segments.slice(0, index + 1).join("/")}`)
    .filter((href) => !GROUPS_WITHOUT_PAGE.includes(href));

  return [
    { href: "/", label: "Início" },
    ...hrefs.map((href) => ({
      href,
      label:
        ROUTE_LABELS[href] ??
        DYNAMIC_LABELS[href.slice(0, href.lastIndexOf("/"))] ??
        href.slice(href.lastIndexOf("/") + 1),
    })),
  ];
}
