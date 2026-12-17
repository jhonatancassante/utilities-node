import Link from "next/link";

import AppHead from "@/components/AppHead";
import Layout from "@/components/Layout";
import { getVisibleEntertainmentApps } from "@/configs/entertainment.js";
import useUser from "@/hooks/use-user.js";
import styles from "./index.module.css";

function EntertainmentPage() {
  const { user } = useUser();
  const entertainmentApps = getVisibleEntertainmentApps(user);
  return (
    <>
      <AppHead
        title="Entretenimento"
        description="Jogos, experiências e ferramentas para criar, explorar e se divertir."
      />

      <Layout>
        <main id="conteudo" tabIndex={-1} className={styles.main}>
          <section className={styles.intro}>
            <h1>Entretenimento</h1>
            <p>
              Nem toda ferramenta precisa resolver um problema do trabalho.
              Algumas existem para despertar ideias, contar histórias e
              simplesmente tornar o dia mais divertido.
            </p>
          </section>

          <section className={styles.section} aria-labelledby="apps-title">
            <div className={styles.sectionHeading}>
              <div>
                <span className={styles.sectionEyebrow}>Experiências</span>
                <h2 id="apps-title">Escolha sua próxima aventura</h2>
              </div>
              <span className={styles.count}>
                {entertainmentApps.length}{" "}
                {entertainmentApps.length === 1 ? "aplicação" : "aplicações"}
              </span>
            </div>

            <ul className={styles.grid}>
              {entertainmentApps.map((app) => (
                <li key={app.slug}>
                  <Link href={app.href} className={styles.card}>
                    <span className={styles.icon} aria-hidden="true">
                      <i className={`fas ${app.icon}`}></i>
                    </span>
                    <h2>{app.title}</h2>
                    <p>{app.description}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </main>
      </Layout>
    </>
  );
}

export default EntertainmentPage;
