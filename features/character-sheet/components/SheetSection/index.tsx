import type { ComponentProps, ReactNode } from "react";

import FieldError from "@/components/FieldError";

import styles from "./index.module.css";

// Primitivos visuais das seções numeradas da ficha. Ficam juntos porque o CSS
// de uma peça depende da outra (o texto de apoio dentro de uma subseção, por
// exemplo, tem margem própria).

// Bloco de campos com erro: o leitor de tela anuncia o motivo ao entrar nele.
export const getErrorProps = (
  label: string | undefined,
  error: string | undefined,
  errorId: string | undefined,
) =>
  error
    ? { role: "group", "aria-label": label, "aria-describedby": errorId }
    : {};

type SheetSectionProps = {
  step?: string;
  title: string;
  description: ReactNode;
  error?: string;
  errorId?: string;
  children: ReactNode;
};

// Seção numerada ("01 Identidade") com título, descrição e conteúdo. O `error`
// aparece no fim, para o que não pertence a um campo só.
function SheetSection({
  step,
  title,
  description,
  error,
  errorId,
  children,
}: SheetSectionProps) {
  return (
    <section
      className={styles.section}
      {...getErrorProps(title, error, errorId)}
    >
      <div className={styles.sectionTitle}>
        {step && <span className={styles.step}>{step}</span>}
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </div>
      {children}
      <FieldError id={errorId}>{error}</FieldError>
    </section>
  );
}

type SheetSubSectionProps = {
  as?: "div" | "section";
  label?: string;
  error?: string;
  errorId?: string;
  children: ReactNode;
};

// Bloco separado por uma linha dentro de uma seção. O título (h3) vai como
// filho, junto com o texto de apoio e os campos. Com `error`, passe também o
// `label`, que dá nome ao bloco no leitor de tela.
export function SheetSubSection({
  as: Tag = "div",
  label,
  error,
  errorId,
  children,
}: SheetSubSectionProps) {
  return (
    <Tag
      className={styles.subsection}
      {...getErrorProps(label, error, errorId)}
    >
      {children}
      <FieldError id={errorId}>{error}</FieldError>
    </Tag>
  );
}

// Texto de apoio em tom secundário.
// Com `spaced`, ganha folga acima (para vir depois de botões, por exemplo).
export function SheetHelper({
  as: Tag = "p",
  spaced = false,
  children,
}: {
  as?: "p" | "div" | "span";
  spaced?: boolean;
  children: ReactNode;
}) {
  return (
    <Tag
      className={spaced ? `${styles.helper} ${styles.spaced}` : styles.helper}
    >
      {children}
    </Tag>
  );
}

// Grade de dois campos por linha (uma coluna no celular).
export function SheetFieldGrid({ children, ...props }: ComponentProps<"div">) {
  return (
    <div className={styles.fieldGrid} {...props}>
      {children}
    </div>
  );
}

export default SheetSection;
