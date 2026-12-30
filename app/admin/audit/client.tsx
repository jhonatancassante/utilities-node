"use client";

import Link from "next/link";
import { ChevronRight, ClipboardList, Database, UserX } from "lucide-react";

import AccessFallback from "@/components/AccessFallback";
import AdminBackButton from "@/components/AdminBackButton";
import Layout from "@/components/Layout";
import useAccessGate, { adminSectionCheck } from "@/hooks/use-access-gate.ts";
import shared from "@/styles/shared.module.css";
import styles from "./page.module.css";

export default function AdminAuditPage() {
  const access = useAccessGate({ checks: [adminSectionCheck("audit")] });

  if (access.state !== "allowed") {
    return <AccessFallback access={access} />;
  }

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
          <AdminBackButton />

          <header className={styles.header}>
            <div className={shared.icon} aria-hidden="true">
              <ClipboardList />
            </div>
            <span className={shared.badge}>ADMINISTRAÇÃO</span>
            <h1>Auditoria</h1>
            <p>Selecione o tipo de auditoria que deseja consultar.</p>
          </header>

          <nav className={styles.menu} aria-label="Tipos de auditoria">
            <Link href="/admin/audit/banned" className={styles.menuItem}>
              <span className={styles.menuIcon} aria-hidden="true">
                <UserX />
              </span>
              <span>
                <strong>Contas banidas</strong>
                <small>
                  Consulte os registros de banimento e desbanimento de usuários.
                </small>
              </span>
              <ChevronRight />
            </Link>
            <Link href="/admin/audit/migrations" className={styles.menuItem}>
              <span className={styles.menuIcon} aria-hidden="true">
                <Database />
              </span>
              <span>
                <strong>Migrations executadas</strong>
                <small>
                  Consulte o histórico de alterações aplicadas ao banco de
                  dados.
                </small>
              </span>
              <ChevronRight />
            </Link>
          </nav>
        </section>
      </main>
    </Layout>
  );
}
