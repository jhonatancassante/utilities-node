"use client";

import Link from "next/link";
import { ChevronRight, Shield } from "lucide-react";

import AccessFallback from "@/components/AccessFallback";
import Layout from "@/components/Layout";
import useAccessGate from "@/hooks/use-access-gate.ts";
import {
  getAvailableAdminSections,
  hasAdminAccess,
} from "@/models/authorization.ts";
import shared from "@/styles/shared.module.css";
import styles from "./page.module.css";

function AdminPage() {
  const access = useAccessGate({
    checks: [{ allowed: hasAdminAccess, redirectTo: "/profile" }],
  });

  if (access.state !== "allowed") {
    return <AccessFallback access={access} />;
  }

  const sections = getAvailableAdminSections(access.user);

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
          <div className={shared.icon} aria-hidden="true">
            <Shield />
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
                  <section.icon />
                </span>
                <span className={styles.sectionContent}>
                  <strong>{section.title}</strong>
                  <small>{section.description}</small>
                </span>
                <ChevronRight />
              </Link>
            ))}
          </div>
        </section>
      </main>
    </Layout>
  );
}

export default AdminPage;
