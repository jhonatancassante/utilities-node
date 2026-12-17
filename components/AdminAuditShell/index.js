// components/AdminAuditShell/index.js
// Estrutura comum das páginas de auditoria do administrador: cabeçalho da
// página, cartão largo, botão de voltar e título com ícone e descrição.
import AdminBackButton from "@/components/AdminBackButton";
import AppHead from "@/components/AppHead";
import Layout from "@/components/Layout";
import shared from "@/styles/shared.module.css";
import styles from "./index.module.css";

function AdminAuditShell({
  title,
  description,
  icon,
  heading,
  intro,
  children,
}) {
  return (
    <>
      <AppHead title={title} description={description} />
      <Layout>
        <main
          id="conteudo"
          tabIndex={-1}
          className={`${shared.container} ${shared.containerUltraWide}`}
        >
          <section
            className={`${shared.card} ${shared.cardUltraWide} ${styles.card}`}
          >
            <AdminBackButton
              href="/admin/audit"
              label="Voltar para auditoria"
            />

            <header className={styles.header}>
              <div className={shared.icon} aria-hidden="true">
                <i className={`fas ${icon}`}></i>
              </div>
              <span className={shared.badge}>AUDITORIA</span>
              <h1>{heading}</h1>
              <p>{intro}</p>
            </header>

            {children}
          </section>
        </main>
      </Layout>
    </>
  );
}

export default AdminAuditShell;
