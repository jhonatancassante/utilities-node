// pages/index.js
import Link from "next/link";

import AppHead from "@/components/AppHead";
import Layout from "@/components/Layout";
import ShortcutCard from "@/components/ShortcutCard";
import UsagePanel from "@/components/UsagePanel";
import { getVisibleEntertainmentApps } from "@/configs/entertainment.js";
import { tools } from "@/configs/tools.js";
import useUser from "@/hooks/use-user.js";
import styles from "./index.module.css";

// eslint-disable-next-line no-unused-vars
function Home() {
  const { user } = useUser();
  const visibleTools = tools.filter(
    (tool) =>
      tool.isAvailable &&
      (!tool.requiredFeature || user?.features?.includes(tool.requiredFeature)),
  );
  const visibleApps = getVisibleEntertainmentApps(user);

  return (
    <>
      <AppHead description="Utilitários de apoio ao trabalho (QR Code, PDF, conversores de arquivos e mais) e aplicações para se divertir." />

      <Layout>
        <main id="conteudo" tabIndex={-1} className={styles.main}>
          <section className={styles.intro}>
            <span className={styles.eyebrow}>Utilities</span>
            <h1>Ferramentas simples para o dia a dia</h1>
            <p>
              Utilitários de apoio ao trabalho e aplicações para se divertir,
              todos em um só lugar e direto no navegador.
            </p>
            <div className={styles.actions}>
              <Link href="/tools" className={styles.primaryLink}>
                Ver utilitários
              </Link>
              <Link href="/entertainment" className={styles.secondaryLink}>
                Ver entretenimento
              </Link>
            </div>
          </section>

          <UsagePanel />

          <section className={styles.section} aria-labelledby="tools-title">
            <div className={styles.sectionHeading}>
              <h2 id="tools-title">Utilitários</h2>
              <Link href="/tools" className={styles.sectionLink}>
                Ver todos
              </Link>
            </div>
            <ul className={styles.grid}>
              {visibleTools.map((tool) => (
                <li key={tool.slug}>
                  <ShortcutCard
                    href={tool.href}
                    icon={tool.icon}
                    title={tool.title}
                  />
                </li>
              ))}
            </ul>
          </section>

          <section className={styles.section} aria-labelledby="apps-title">
            <div className={styles.sectionHeading}>
              <h2 id="apps-title">Entretenimento</h2>
              <Link href="/entertainment" className={styles.sectionLink}>
                Ver todos
              </Link>
            </div>
            <ul className={styles.grid}>
              {visibleApps.map((app) => (
                <li key={app.slug}>
                  <ShortcutCard
                    href={app.href}
                    icon={app.icon}
                    title={app.title}
                  />
                </li>
              ))}
            </ul>
          </section>
        </main>
      </Layout>
    </>
  );
}

// export default Home;
export { default } from "@/components/UnderConstruction";
