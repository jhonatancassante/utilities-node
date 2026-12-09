import styles from "./index.module.css";

// Botão "?" que abre a consulta de usos de uma perícia. Fica dentro do campo,
// alinhado à direita, e nunca alterna a opção em que está.
function SkillInfoButton({ label, onClick, inline = false }) {
  return (
    <button
      type="button"
      className={inline ? styles.inline : styles.floating}
      onClick={onClick}
      aria-label={`Ver usos de ${label}`}
      title={`Ver usos de ${label}`}
    >
      ?
    </button>
  );
}

export default SkillInfoButton;
