// Fontes empacotadas com o site (sem CDN externa): nenhum pedido ao
// Google Fonts, e o texto aparece sem esperar terceiros.
import "@fontsource/space-grotesk/latin-500.css";
import "@fontsource/space-grotesk/latin-600.css";
import "@fontsource/space-grotesk/latin-700.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/jetbrains-mono/latin-500.css";
import "@/styles/globals.css";
import Notifications from "@/components/Notifications";
import { TooltipProvider } from "@/components/ui/tooltip";
import site from "@/configs/site.ts";

export const metadata = {
  title: { template: `${site.name} | %s`, default: site.name },
  description: site.description,
  icons: {
    icon: { url: "/favicon.png", type: "image/png" },
    apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
  },
};

export const viewport = { themeColor: "#16305a" };

/*
 * Aplica o tema salvo (ou o do sistema, na primeira visita) antes da primeira
 * pintura, evitando o "flash" de tema claro quando o usuário prefere o escuro.
 * A mesma chave ("theme") é usada pelo componente ThemeToggle.
 */
const themeInitScript = `
(function () {
  try {
    var theme = localStorage.getItem("theme");
    if (theme !== "light" && theme !== "dark") {
      // Sem escolha salva: segue o tema do sistema operacional.
      theme = window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
    }
    document.documentElement.setAttribute("data-theme", theme);
  } catch (e) {
    document.documentElement.setAttribute("data-theme", "light");
  }
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // O script do tema muda o <html> antes do React: a diferença é esperada.
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {/* Toda tela pergunta quem entrou: o pedido sai antes do JavaScript. */}
        <link
          rel="preload"
          href="/api/v1/user"
          as="fetch"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <TooltipProvider>{children}</TooltipProvider>
        <Notifications />
      </body>
    </html>
  );
}
