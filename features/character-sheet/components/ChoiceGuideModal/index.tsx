import { Button } from "@/components/ui/button";
import Modal from "@/components/Modal";
import type { ChoiceGuide } from "@/features/character-sheet/lib/choice-guide.ts";

import styles from "./index.module.css";

function EntryList({
  entries,
}: Pick<ChoiceGuide["groups"][number], "entries">) {
  return (
    <ul className={styles.entries}>
      {entries.map(({ name, badge, description }, index) => (
        <li key={index}>
          {name && (
            <strong>
              {name}
              {badge && <span className={styles.badge}>{badge}</span>}
            </strong>
          )}
          {description && <p>{description}</p>}
        </li>
      ))}
    </ul>
  );
}

type ChoiceGuideModalProps = {
  option: {
    name: string;
    guide: ChoiceGuide;
    unavailableReason?: string | null;
  };
  onClose: () => void;
  onChoose?: () => void;
};

// Guia completo de uma raça, classe, origem ou divindade (`option.guide`, de
// `lib/choice-guide.ts`). Sem `onChoose`, serve só para consulta.
function ChoiceGuideModal({
  option,
  onClose,
  onChoose,
}: ChoiceGuideModalProps) {
  const { description, facts, groups } = option.guide;

  return (
    <Modal title={option.name} onClose={onClose} wide>
      <p className={styles.description}>{description}</p>
      {option.unavailableReason && (
        <p className={styles.unavailable}>{option.unavailableReason}</p>
      )}
      <dl className={styles.facts}>
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {groups
        .filter(({ entries, empty }) => entries.length > 0 || empty)
        .map(({ label, entries, empty, collapsed }) =>
          collapsed ? (
            <details className={styles.group} key={label}>
              <summary>{label}</summary>
              <EntryList entries={entries} />
            </details>
          ) : (
            <section className={styles.group} key={label}>
              <h3>{label}</h3>
              {entries.length > 0 ? (
                <EntryList entries={entries} />
              ) : (
                <p className={styles.empty}>{empty}</p>
              )}
            </section>
          ),
        )}
      {onChoose && (
        <div className={styles.actions}>
          <Button onClick={onChoose}>Escolher {option.name}</Button>
        </div>
      )}
    </Modal>
  );
}

export default ChoiceGuideModal;
