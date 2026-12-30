import styles from "./index.module.css";

type CollapsibleListProps = {
  groups: {
    id: string;
    label: string;
    entries: readonly {
      id: string;
      name: string;
      badge?: string;
      details?: string[];
      description?: string;
    }[];
  }[];
  empty: string;
};

// Lista agrupada em que cada item abre e fecha (<details>) para mostrar a
// descrição e as demais informações. Usada nas abas da ficha final.
function CollapsibleList({ groups, empty }: CollapsibleListProps) {
  const visibleGroups = groups.filter((group) => group.entries.length > 0);

  if (visibleGroups.length === 0) {
    return <p className={styles.empty}>{empty}</p>;
  }

  return (
    <div className={styles.groups}>
      {visibleGroups.map((group) => (
        <section className={styles.group} key={group.id}>
          <h4>
            {group.label} <span>({group.entries.length})</span>
          </h4>
          <ul className={styles.list}>
            {group.entries.map((entry) => (
              <li key={entry.id}>
                <details className={styles.item}>
                  <summary>
                    <span className={styles.name}>{entry.name}</span>
                    {entry.badge && (
                      <span className={styles.badge}>{entry.badge}</span>
                    )}
                  </summary>
                  <div className={styles.content}>
                    {(entry.details || []).length > 0 && (
                      <p className={styles.details}>
                        {entry.details!.join(" · ")}
                      </p>
                    )}
                    {entry.description ? (
                      <p>{entry.description}</p>
                    ) : (
                      (entry.details || []).length === 0 && (
                        <p className={styles.muted}>
                          Sem descrição cadastrada.
                        </p>
                      )
                    )}
                  </div>
                </details>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export default CollapsibleList;
