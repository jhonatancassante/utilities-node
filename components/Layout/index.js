// components/Layout/index.js
import Breadcrumb from "@/components/Breadcrumb";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import styles from "./index.module.css";

function Layout({ children, showBreadcrumb = true }) {
  return (
    <div className={styles.page}>
      <a href="#conteudo" className={styles.skipLink}>
        Pular para o conteúdo
      </a>
      <Header />
      {showBreadcrumb && <Breadcrumb />}
      {children}
      <Footer />
    </div>
  );
}

export default Layout;
