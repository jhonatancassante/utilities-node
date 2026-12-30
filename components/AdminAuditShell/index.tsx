// Estrutura comum das páginas de auditoria do administrador: cabeçalho da
// página, cartão largo, botão de voltar e título com ícone e descrição.
import { type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import AdminBackButton from "@/components/AdminBackButton";
import Layout from "@/components/Layout";
import shared from "@/styles/shared.module.css";
import styles from "./index.module.css";

function AdminAuditShell({
  icon: Icon,
  heading,
  intro,
  children,
}: {
  icon: LucideIcon;
  heading: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <Layout>
      <main
        id="content"
        tabIndex={-1}
        className={`${shared.container} ${shared.containerUltraWide}`}
      >
        <section
          className={`${shared.card} ${shared.cardUltraWide} ${styles.card}`}
        >
          <AdminBackButton href="/admin/audit" label="Voltar para auditoria" />

          <header className={styles.header}>
            <div className={shared.icon} aria-hidden="true">
              <Icon />
            </div>
            <span className={shared.badge}>AUDITORIA</span>
            <h1>{heading}</h1>
            <p>{intro}</p>
          </header>

          {children}
        </section>
      </main>
    </Layout>
  );
}

export default AdminAuditShell;
