import type { ReactNode } from "react";

import Breadcrumb from "@/components/Breadcrumb";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

function Layout({
  children,
  showBreadcrumb = true,
}: {
  children: ReactNode;
  showBreadcrumb?: boolean;
}) {
  // `isolate`: as janelas e os avisos ficam fora daqui e aparecem por cima de tudo
  // o que a página tem, seja qual for o z-index.
  return (
    <div className="isolate flex min-h-screen flex-col items-center">
      {/* Fica fora da tela até receber o foco do teclado. */}
      <a
        href="#content"
        className="absolute top-2 left-2 z-50 translate-y-[-200%] rounded-md bg-card px-4 py-2.5 font-semibold text-primary shadow-md focus-visible:translate-y-0"
      >
        Pular para o conteúdo
      </a>
      <Header />
      {showBreadcrumb && <Breadcrumb />}
      {children}
      <Footer />
    </div>
  );
}

export default Layout;
