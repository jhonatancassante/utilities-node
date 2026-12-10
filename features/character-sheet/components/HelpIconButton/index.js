import styles from "./index.module.css";

// Botão "?" (ícone) que mostra ou oculta um texto explicativo.
function HelpIconButton({ expanded, controls, subject, onClick }) {
  return (
    <button
      type="button"
      className={styles.button}
      aria-expanded={expanded}
      aria-controls={controls}
      aria-label={`${expanded ? "Ocultar" : "Mostrar"} explicação sobre ${subject}`}
      title="Como funciona?"
      onClick={onClick}
    >
      <i className="fas fa-question-circle" aria-hidden="true"></i>
    </button>
  );
}

export default HelpIconButton;
