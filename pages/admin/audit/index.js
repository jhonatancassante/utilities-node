import Link from "next/link";

import AccessFallback from "@/components/AccessFallback";
import AdminBackButton from "@/components/AdminBackButton";
import AppHead from "@/components/AppHead";
import Layout from "@/components/Layout";
import useAccessGate, { adminSectionCheck } from "@/hooks/use-access-gate.js";
import shared from "@/styles/shared.module.css";
import styles from "./index.module.css";

export default function AdminAuditPage() {
  const access = useAccessGate({ checks: [adminSectionCheck("audit")] });

  if (access.state !== "allowed") {
    return <AccessFallback title="Auditoria" access={access} />;
  }

  return (
    <>
      <AppHead
        title="Auditoria"
        description="Consulte os registros de auditoria do sistema."
      />
      <Layout>
        <main
          id="conteudo"
          tabIndex={-1}
          className={`${shared.container} ${shared.containerUltraWide}`}
        >
          <section
            className={`${shared.card} ${shared.cardUltraWide} ${styles.card}`}
          >
            <AdminBackButton />

            <header className={styles.header}>
              <div className={shared.icon} aria-hidden="true">
                <i className="fas fa-clipboard-list"></i>
              </div>
              <span className={shared.badge}>ADMINISTRAÇÃO</span>
              <h1>Auditoria</h1>
              <p>Selecione o tipo de auditoria que deseja consultar.</p>
            </header>

            <nav className={styles.menu} aria-label="Tipos de auditoria">
              <Link href="/admin/audit/banned" className={styles.menuItem}>
                <span className={styles.menuIcon} aria-hidden="true">
                  <i className="fas fa-user-slash"></i>
                </span>
                <span>
                  <strong>Contas banidas</strong>
                  <small>
                    Consulte os registros de banimento e desbanimento de
                    usuários.
                  </small>
                </span>
                <i className="fas fa-chevron-right" aria-hidden="true"></i>
              </Link>
              <Link href="/admin/audit/migrations" className={styles.menuItem}>
                <span className={styles.menuIcon} aria-hidden="true">
                  <i className="fas fa-database"></i>
                </span>
                <span>
                  <strong>Migrations executadas</strong>
                  <small>
                    Consulte o histórico de alterações aplicadas ao banco de
                    dados.
                  </small>
                </span>
                <i className="fas fa-chevron-right" aria-hidden="true"></i>
              </Link>
            </nav>
          </section>
        </main>
      </Layout>
    </>
  );
}
