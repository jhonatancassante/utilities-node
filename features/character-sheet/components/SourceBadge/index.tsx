import { getSourceName } from "@/features/character-sheet/lib/rules/data/sources.ts";

import styles from "./index.module.css";

// Selo discreto que indica de qual livro vem uma raça, classe, poder ou magia.
// Não renderiza nada quando a origem é desconhecida.
function SourceBadge({ source }: { source?: string }) {
  const name = getSourceName(source!);

  if (!name) {
    return null;
  }

  return (
    <span className={styles.badge} title={`Fonte: ${name}`}>
      {name}
    </span>
  );
}

export default SourceBadge;
