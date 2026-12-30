import styles from "./index.module.css";

type SkillInfoButtonProps = {
  label: string;
  onClick: React.MouseEventHandler<HTMLButtonElement>;
  inline?: boolean;
  verb?: string;
};

// Botão "?" que abre a consulta de usos de uma perícia. Fica dentro do campo,
// alinhado à direita, e nunca alterna a opção em que está.
function SkillInfoButton({
  label,
  onClick,
  inline = false,
  verb = "Ver usos de",
}: SkillInfoButtonProps) {
  return (
    <button
      type="button"
      className={inline ? styles.inline : styles.floating}
      onClick={onClick}
      aria-label={`${verb} ${label}`}
      title={`${verb} ${label}`}
    >
      ?
    </button>
  );
}

export default SkillInfoButton;
