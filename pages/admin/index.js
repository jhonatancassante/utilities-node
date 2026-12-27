import Link from "next/link";

import AccessFallback from "@/components/AccessFallback";
import AppHead from "@/components/AppHead";
import Layout from "@/components/Layout";
import useAccessGate from "@/hooks/use-access-gate.js";
import {
  getAvailableAdminSections,
  hasAdminAccess,
} from "@/models/authorization.js";
import shared from "@/styles/shared.module.css";
import styles from "./index.module.css";

function AdminPage() {
  const access = useAccessGate({
    checks: [{ allowed: hasAdminAccess, redirectTo: "/perfil" }],
  });

  if (access.state !== "allowed") {
    return <AccessFallback title="Administração" access={access} />;
  }

  const sections = getAvailableAdminSections(access.user);

  return (
    <>
      <AppHead
        title="Administração"
        description="Gerencie os recursos administrativos do Utilities."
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
            <div className={shared.icon} aria-hidden="true">
              <i className="fas fa-shield-alt"></i>
            </div>
            <span className={shared.badge}>ÁREA RESTRITA</span>
            <h1>Administração</h1>
            <p className={styles.description}>
              Selecione uma área para administrar os recursos disponíveis de
              acordo com suas permissões.
            </p>

            <div className={styles.sections}>
              {sections.map((section) => (
                <Link
                  key={section.id}
                  href={section.href}
                  className={styles.section}
                >
                  <span className={styles.sectionIcon} aria-hidden="true">
                    <i className={`fas ${section.icon}`}></i>
                  </span>
                  <span className={styles.sectionContent}>
                    <strong>{section.title}</strong>
                    <small>{section.description}</small>
                  </span>
                  <i className="fas fa-chevron-right" aria-hidden="true"></i>
                </Link>
              ))}
            </div>
          </section>
        </main>
      </Layout>
    </>
  );
}

export default AdminPage;
