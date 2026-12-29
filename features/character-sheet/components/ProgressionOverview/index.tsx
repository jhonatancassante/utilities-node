"use client";

import { useId, useState } from "react";

import HelpIconButton from "@/features/character-sheet/components/HelpIconButton";
import type { CharacterProgressionState } from "@/features/character-sheet/hooks/use-character-progression.ts";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.ts";

import { hunterTerrainOptions } from "@/features/character-sheet/lib/progression-options.ts";
import ProgressionNote from "@/features/character-sheet/components/ProgressionNote";
import styles from "./index.module.css";

function ProgressionOverview({
  progress,
}: {
  progress: Pick<CharacterProgressionState, "progression">;
}) {
  const { progression } = progress;
  const skillsId = useId();
  const helpId = useId();
  const [showSkills, setShowSkills] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  return (
    <>
      {Object.keys(progression.explorerTerrainBonuses || {}).length > 0 && (
        <div className={styles.terrainBonuses}>
          <h3>Bônus de Explorador por terreno</h3>
          {Object.entries(progression.explorerTerrainBonuses!).map(
            ([terrain, bonus]) => (
              <span key={terrain}>
                {hunterTerrainOptions.find(([id]) => id === terrain)?.[1] ||
                  terrain}
                : +{bonus}
              </span>
            ),
          )}
          <ProgressionNote>
            Aplicáveis à Defesa e a Acrobacia, Atletismo, Furtividade, Percepção
            e Sobrevivência quando estiver no terreno escolhido.
          </ProgressionNote>
        </div>
      )}

      <div className={styles.skillProgression}>
        <div className={styles.skillHeading}>
          <h3>
            <button
              type="button"
              className={styles.skillToggle}
              aria-expanded={showSkills}
              aria-controls={skillsId}
              onClick={() => setShowSkills((current) => !current)}
            >
              <span>Perícias na progressão</span>
              <i
                className={`fas ${showSkills ? "fa-chevron-up" : "fa-chevron-down"}`}
                aria-hidden="true"
              ></i>
            </button>
          </h3>
          {showSkills && (
            <HelpIconButton
              expanded={showHelp}
              controls={helpId}
              subject="as perícias na progressão"
              onClick={() => setShowHelp((current) => !current)}
            />
          )}
        </div>
        {showSkills && showHelp && (
          <div id={helpId}>
            <ProgressionNote>
              O bônus acompanha o nível total do personagem; treinamentos
              adquiridos por poderes também são considerados.
            </ProgressionNote>
          </div>
        )}
        {showSkills && (
          <div id={skillsId} className={styles.skillGrid}>
            {Object.values(skills).map((skill) => {
              const score = progression.skillScores?.[skill.id];
              const trained = progression.trainedSkills?.includes(skill.id);
              if (score === null || score === undefined) {
                return null;
              }
              return (
                <div key={skill.id}>
                  <span>{skill.name}</span>
                  <strong>
                    {score > 0 ? "+" : ""}
                    {score}
                  </strong>
                  <small>{trained ? "Treinada" : "Não treinada"}</small>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}

export default ProgressionOverview;
