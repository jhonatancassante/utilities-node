import type { NextConfig } from "next";

/**
 * De onde as páginas podem carregar cada coisa. Hoje só avisa no console do
 * navegador, sem bloquear; ver "Política de conteúdo" em docs/architecture.md.
 */
function buildContentSecurityPolicy() {
  const markitdownUrl = process.env.NEXT_PUBLIC_MARKITDOWN_API_URL ?? "";
  const markitdownOrigin = URL.canParse(markitdownUrl)
    ? new URL(markitdownUrl).origin
    : "";

  return [
    "default-src 'self'",
    // O Next embute em cada página um script que muda a cada build.
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    // `https:` porque a foto do personagem pode vir de qualquer site.
    "img-src 'self' data: blob: https:",
    `connect-src 'self' data: blob: https://viacep.com.br https://servicodados.ibge.gov.br ${markitdownOrigin}`.trim(),
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
  ].join("; ");
}

// Endereços de quando as rotas eram em português: continuam em links de e-mails
// já enviados e nos favoritos de quem usa o site.
const RENAMED_PATHS = {
  "/cadastro": "/signup",
  "/cadastro/ativar/:token_id": "/signup/activate/:token_id",
  "/perfil": "/profile",
  "/perfil/confirmar-email/:token_id": "/profile/confirm-email/:token_id",
  "/diario-oficial/edicao-0012026": "/official-gazette/edition-0012026",
  "/diario-oficial/edicao-0012026/:file":
    "/official-gazette/edition-0012026/:file",
};

const nextConfig = {
  poweredByHeader: false,
  async redirects() {
    return Object.entries(RENAMED_PATHS).map(([source, destination]) => ({
      source,
      destination,
      permanent: true,
    }));
  },
  async headers() {
    return [
      {
        // Fora de /_next/static: o `next dev` serve ali um manifesto .js como
        // JSON, que o `nosniff` bloquearia.
        source: "/((?!_next/static).*)",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      // Fora do `next dev`, que usa `eval` e encheria o console de avisos.
      ...(process.env.NODE_ENV === "production"
        ? [
            {
              source: "/((?!_next/static|api/).*)",
              headers: [
                {
                  key: "Content-Security-Policy-Report-Only",
                  value: buildContentSecurityPolicy(),
                },
              ],
            },
          ]
        : []),
    ];
  },
  outputFileTracingIncludes: {
    "/api/v1/migrations": ["./infra/migrations/**/*", "./package.json"],
  },
} satisfies NextConfig;

export default nextConfig;
