// pages/_document.js
import { Html, Head, Main, NextScript } from "next/document";

/*
 * Aplica o tema salvo (ou o do sistema, na primeira visita) antes da primeira
 * pintura, evitando o "flash" de tema claro quando o usuário prefere o escuro. A mesma chave ("theme") é usada
 * pelo componente ThemeToggle.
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

export default function Document() {
  return (
    <Html lang="pt-BR" data-scroll-behavior="smooth">
      <Head>
        <meta name="theme-color" content="#16305a" />
        <link rel="icon" type="image/png" href="/favicon.png" />
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/apple-touch-icon.png"
        />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
