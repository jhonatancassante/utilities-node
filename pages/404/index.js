// pages/404/index.js
import Link from "next/link";

import AppHead from "@/components/AppHead";
import Layout from "@/components/Layout";
import shared from "@/styles/shared.module.css";
import styles from "@/styles/auth.module.css";

function NotFoundPage() {
  return (
    <>
      <AppHead
        title="Página não encontrada"
        description="O endereço aberto não existe."
      />

      {/* O endereço aberto não é uma página: não há caminho para mostrar. */}
      <Layout showBreadcrumb={false}>
        <main id="conteudo" tabIndex={-1} className={shared.container}>
          <section className={`${shared.card} ${styles.card}`}>
            <div className={shared.icon} aria-hidden="true">
              <i className="fas fa-exclamation-circle"></i>
            </div>
            <h1>Página não encontrada</h1>
            <div className={styles.message}>
              <p>O endereço que você abriu não existe ou mudou de lugar.</p>
              <p className={styles.hint}>
                Confira se o link está completo ou volte para o início.
              </p>
            </div>
            <Link href="/" className={styles.backLink}>
              <i className="fas fa-home" aria-hidden="true"></i>
              Voltar para o início
            </Link>
          </section>
        </main>
      </Layout>
    </>
  );
}

export default NotFoundPage;
