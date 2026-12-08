import styles from "./index.module.css";

// Primitivos visuais das seções numeradas da ficha. Ficam juntos porque o CSS
// de uma peça depende da outra (o texto de apoio dentro de uma subseção, por
// exemplo, tem margem própria).

// Seção numerada ("01 Identidade") com título, descrição e conteúdo.
function SheetSection({ step, title, description, children }) {
  return (
    <section className={styles.section}>
      <div className={styles.sectionTitle}>
        {step && <span className={styles.step}>{step}</span>}
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

// Bloco separado por uma linha dentro de uma seção. O título (h3) vai como
// filho, junto com o texto de apoio e os campos.
export function SheetSubSection({ as: Tag = "div", children }) {
  return <Tag className={styles.subsection}>{children}</Tag>;
}

// Texto de apoio em tom secundário.
// Com `spaced`, ganha folga acima (para vir depois de botões, por exemplo).
export function SheetHelper({ as: Tag = "p", spaced = false, children }) {
  return (
    <Tag
      className={spaced ? `${styles.helper} ${styles.spaced}` : styles.helper}
    >
      {children}
    </Tag>
  );
}

// Grade de dois campos por linha (uma coluna no celular).
export function SheetFieldGrid({ children, ...props }) {
  return (
    <div className={styles.fieldGrid} {...props}>
      {children}
    </div>
  );
}

export default SheetSection;
