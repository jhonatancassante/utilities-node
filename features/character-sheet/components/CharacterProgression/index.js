import Button from "@/components/Button";
import WarningList from "@/components/WarningList";
import {
  ATTRIBUTE_IDS,
  ATTRIBUTE_LABELS,
} from "@/features/character-sheet/lib/rules/constants.js";
import DevotionNotices from "@/features/character-sheet/components/DevotionNotices";
import LevelCard from "@/features/character-sheet/components/LevelCard";
import ProgressionOverview from "@/features/character-sheet/components/ProgressionOverview";
import SpellPicker from "@/features/character-sheet/components/SpellPicker";
import useCharacterProgression from "@/features/character-sheet/hooks/use-character-progression.js";

import styles from "./CharacterProgression.module.css";

function CharacterProgression(props) {
  const progress = useCharacterProgression(props);
  const {
    draft,
    progression,
    currentAttributes,
    levels,
    setLevels,
    showProgression,
    setShowProgression,
  } = progress;

  return (
    <section className={styles.section}>
      <div className={styles.heading}>
        <div>
          <span className={styles.eyebrow}>Etapa seguinte</span>
          <h2>Evolução do personagem</h2>
          <p>
            Registre cada nível na ordem em que foi adquirido. A classe inicial
            vem da ficha criada acima; níveis posteriores podem avançar a classe
            atual ou iniciar uma nova classe.
          </p>
        </div>
        <Button onClick={() => setShowProgression((current) => !current)}>
          {showProgression ? "Ocultar evolução" : "Começar evolução"}
        </Button>
      </div>

      {showProgression && (
        <>
          <div className={styles.summary}>
            <div>
              <span>Nível total</span>
              <strong>{progression.characterLevel}/20</strong>
            </div>
            <div>
              <span>PV máximos</span>
              <strong>{progression.stats?.maximumHitPoints ?? "—"}</strong>
            </div>
            <div>
              <span>PM máximos</span>
              <strong>{progression.stats?.maximumMana ?? "—"}</strong>
            </div>
            <div>
              <span>Defesa</span>
              <strong>{progression.stats?.defense ?? "—"}</strong>
            </div>
          </div>

          <div className={styles.levelList}>
            {levels.slice(1).map((entry, visibleIndex) => (
              <LevelCard
                key={visibleIndex + 1}
                progress={progress}
                entry={entry}
                index={visibleIndex + 1}
              />
            ))}
          </div>
          <Button
            className={styles.alignStart}
            disabled={levels.length >= 20}
            onClick={() =>
              setLevels((current) => [
                ...current,
                {
                  classId:
                    current[current.length - 1]?.classId || draft.classId,
                },
              ])
            }
          >
            + Adicionar próximo nível
          </Button>

          <DevotionNotices progress={progress} />
          <SpellPicker progress={progress} />
          <ProgressionOverview progress={progress} />

          {progression.valid ? (
            <div className={styles.valid}>
              <strong>Progressão válida</strong>
              <p>
                Atributos atualizados:{" "}
                {ATTRIBUTE_IDS.map(
                  (id) =>
                    `${ATTRIBUTE_LABELS[id]} ${currentAttributes[id] ?? 0}`,
                ).join(" · ")}
              </p>
            </div>
          ) : (
            <WarningList
              title="A progressão precisa de ajustes"
              items={progression.errors}
            />
          )}
        </>
      )}
    </section>
  );
}

export default CharacterProgression;
