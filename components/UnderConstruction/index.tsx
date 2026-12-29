"use client";

// Tela "Em construção" que já foi a home. Fica guardada aqui para uso futuro:
// para exibi-la de novo, basta fazer `export { default } from
// "@/components/UnderConstruction";` em app/page.tsx.
import type { CSSProperties } from "react";

import Layout from "@/components/Layout";
import site from "@/configs/site.ts";
import shared from "@/styles/shared.module.css";
import styles from "./index.module.css";

const PROGRESS = 26.5 + 65.5;

function UnderConstruction() {
  const progressLabel = `${PROGRESS.toLocaleString("pt-BR")}%`;

  return (
    <Layout>
      <main id="content" tabIndex={-1} className={shared.container}>
        <section className={`${shared.card} ${styles.card}`}>
          <div className={shared.icon} aria-hidden="true">
            🛠️
          </div>

          <span className={shared.badge}>EM CONSTRUÇÃO</span>

          <h1>
            Estamos preparando
            <br />
            algo novo.
          </h1>

          <p>
            O <strong>{site.name}</strong> está sendo construído do zero, com
            tecnologias modernas e muito código.
          </p>

          <p className={styles.secondaryText}>
            Por enquanto, a obra está em andamento. Volte em breve! 🚧
          </p>

          <div
            className={styles.progressWrapper}
            style={{ "--progress-width": `${PROGRESS}%` } as CSSProperties}
          >
            <div
              className={styles.progress}
              role="progressbar"
              aria-label="Progresso do desenvolvimento"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={PROGRESS}
            >
              <div className={styles.progressBar}></div>
            </div>

            <span className={styles.progressTooltip} aria-hidden="true">
              {progressLabel}
            </span>
          </div>

          <small>{site.name} · Em desenvolvimento</small>
        </section>
      </main>
    </Layout>
  );
}

export default UnderConstruction;
