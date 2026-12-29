import styles from "./index.module.css";

type HelpIconButtonProps = {
  expanded: boolean;
  controls: string;
  subject: string;
  onClick: () => void;
};

// Botão "?" (ícone) que mostra ou oculta um texto explicativo.
function HelpIconButton({
  expanded,
  controls,
  subject,
  onClick,
}: HelpIconButtonProps) {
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
