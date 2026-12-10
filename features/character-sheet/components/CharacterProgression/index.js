import { useState } from "react";

import Button from "@/components/Button";
import WarningList from "@/components/WarningList";
import {
  ATTRIBUTE_IDS,
  ATTRIBUTE_LABELS,
  MAX_CHARACTER_LEVEL,
} from "@/features/character-sheet/lib/rules/constants.js";
import PartnerPicker from "@/features/character-sheet/components/PartnerPicker";
import DistinctionPicker from "@/features/character-sheet/components/DistinctionPicker";
import DevotionNotices from "@/features/character-sheet/components/DevotionNotices";
import LevelCard from "@/features/character-sheet/components/LevelCard";
import LevelUpWizard from "@/features/character-sheet/components/LevelUpWizard";
import ProgressionOverview from "@/features/character-sheet/components/ProgressionOverview";
import SpellPicker from "@/features/character-sheet/components/SpellPicker";
import useCharacterProgression from "@/features/character-sheet/hooks/use-character-progression.js";

import styles from "./index.module.css";

function CharacterProgression({ levelUpRequest, ...props }) {
  const progress = useCharacterProgression(props);
  const [levelUp, setLevelUp] = useState(null);
  const [handledRequestId, setHandledRequestId] = useState(null);
  const {
    draft,
    progression,
    onDevotionRestrictionChange,
    currentAttributes,
    levels,
    setLevels,
    showProgression,
    setShowProgression,
  } = progress;

  // Um pedido de subir de nível (botão da ficha ou nível inicial maior que 1)
  // abre o modal acrescentando o primeiro nível novo. O pedido é tratado uma
  // única vez, ajustando o estado durante a renderização.
  if (levelUpRequest && handledRequestId !== levelUpRequest.id) {
    setHandledRequestId(levelUpRequest.id);

    if (levels.length < MAX_CHARACTER_LEVEL) {
      setLevels((current) => [
        ...current,
        { classId: current[current.length - 1]?.classId || draft.classId },
      ]);
      setLevelUp({
        startLength: levels.length,
        total: Math.min(
          levelUpRequest.count,
          MAX_CHARACTER_LEVEL - levels.length,
        ),
      });
    }
  }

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
          {showProgression ? "Ocultar níveis" : "Ver e editar todos os níveis"}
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
          <DistinctionPicker progress={progress} />
          <div className={styles.partners}>
            <h3>Parceiros e montaria</h3>
            <PartnerPicker
              draft={draft}
              level={progression.characterLevel || 1}
              kind="partner"
              classLevels={progression.classLevels || {}}
              onChange={(next) =>
                onDevotionRestrictionChange?.("partners", next)
              }
              onOriginChange={(next) =>
                onDevotionRestrictionChange?.("originPartners", next)
              }
              grantedEntries={(progression.partnerEntries || []).filter(
                (entry) => entry.fromGrant,
              )}
              grantedPartners={draft.grantedPartners || {}}
              onGrantedChange={(next) =>
                onDevotionRestrictionChange?.("grantedPartners", next)
              }
            />
            <PartnerPicker
              draft={draft}
              level={progression.characterLevel || 1}
              kind="mount"
              classLevels={progression.classLevels || {}}
              onChange={(next) =>
                onDevotionRestrictionChange?.("partners", next)
              }
              onOriginChange={(next) =>
                onDevotionRestrictionChange?.("originPartners", next)
              }
              grantedEntries={(progression.partnerEntries || []).filter(
                (entry) => entry.fromGrant,
              )}
              grantedPartners={draft.grantedPartners || {}}
              onGrantedChange={(next) =>
                onDevotionRestrictionChange?.("grantedPartners", next)
              }
            />
          </div>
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
      {levelUp && (
        <LevelUpWizard
          progress={progress}
          total={levelUp.total}
          startLength={levelUp.startLength}
          onClose={() => setLevelUp(null)}
        />
      )}
    </section>
  );
}

export default CharacterProgression;
