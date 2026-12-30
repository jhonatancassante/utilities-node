import { adminSections } from "@/configs/admin.ts";
import { entertainmentApps } from "@/configs/entertainment.ts";
import { tools } from "@/configs/tools.ts";

const ROUTE_LABELS: Readonly<Record<string, string>> = Object.freeze({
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
  "/signup": "Criar conta",
  "/official-gazette/edition-0012026": "Diário Oficial nº 001/2026",
  "/entertainment": "Entretenimento",
  "/login": "Entrar",
  "/login/recover": "Recuperar senha",
  "/profile": "Meu perfil",
  "/tools": "Ferramentas",
  "/tools/certificates/new": "Nova certidão",
});

// Rotas com o identificador do registro ou o token no fim do endereço.
const DYNAMIC_LABELS: Readonly<Record<string, string>> = Object.freeze({
  "/admin/assessed-values": "Dados dos valores venais",
  "/admin/positions": "Dados do cargo",
  "/admin/real-estate-properties": "Dados do imóvel",
  "/signup/activate": "Ativar conta",
  "/login/recover": "Redefinir senha",
  "/profile/confirm-email": "Confirmar e-mail",
  "/tools/certificates": "Dados da certidão",
});

// Só agrupam outros endereços: um link para eles daria em "não encontrada".
const GROUPS_WITHOUT_PAGE = [
  "/signup/activate",
  "/official-gazette",
  "/profile/confirm-email",
];

// Itens da navegação estrutural, da página inicial até `asPath`.
export function buildBreadcrumb(asPath: string) {
  const segments = asPath
    .replace(/[?#].*/, "")
    .split("/")
    .filter(Boolean);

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
