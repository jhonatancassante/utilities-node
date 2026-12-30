import type { CharacterCreation } from "@/features/character-sheet/hooks/use-character-draft.ts";
import {
  ATTRIBUTE_IDS,
  ATTRIBUTE_LABELS,
} from "@/features/character-sheet/lib/rules/constants.ts";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.ts";

import styles from "./index.module.css";

function CharacterSummary({ character }: { character: CharacterCreation }) {
  const { draft, view, selectedRace, selectedDeity } = character;
  const {
    raceFeatureNames,
    summaryAttributes,
    summaryHitPoints,
    summaryMana,
    summaryDefense,
    summaryEquipmentLoad,
    summaryLevel,
    summaryClassLabel,
    summarySkillRows,
    summaryClassFeatureNames,
    summaryPowerNames,
  } = view;

  return (
    <aside className={styles.sidebar}>
      <div className={styles.summary}>
        <span className={styles.summaryEyebrow}>Resumo da ficha</span>
        <h2>{draft.name.trim() || "Personagem sem nome"}</h2>
        <p>
          {selectedRace?.name || "Raça"} · {summaryClassLabel}
        </p>
        <div className={styles.statGrid}>
          <div>
            <span>Pontos de vida</span>
            <strong>{summaryHitPoints ?? "—"}</strong>
          </div>
          <div>
            <span>Pontos de mana</span>
            <strong>{summaryMana ?? "—"}</strong>
          </div>
          <div>
            <span>Defesa</span>
            <strong>{summaryDefense ?? "—"}</strong>
          </div>
          <div>
            <span>Carga</span>
            <strong>
              {summaryEquipmentLoad
                ? `${summaryEquipmentLoad.carriedSpaces}/${summaryEquipmentLoad.carryingCapacity}`
                : "—"}
            </strong>
          </div>
          <div>
            <span>Nível</span>
            <strong>{summaryLevel}</strong>
          </div>
        </div>
        <div className={styles.summaryDivider} />
        <h3>Atributos finais</h3>
        <ul className={styles.summaryAttributes}>
          {ATTRIBUTE_IDS.map((attribute) => (
            <li key={attribute}>
              <span>{ATTRIBUTE_LABELS[attribute]}</span>
              <strong>
                {summaryAttributes && summaryAttributes?.[attribute]
                  ? (summaryAttributes[attribute] > 0 ? "+" : "") +
                    summaryAttributes[attribute]
                  : "—"}
              </strong>
            </li>
          ))}
        </ul>
        <div className={styles.summaryDivider} />
        <h3>Perícias</h3>
        <ul className={styles.summarySkillList}>
          {summarySkillRows.map((skill) => (
            <li key={skill.id}>
              <span className={styles.summarySkillName}>
                <input
                  type="checkbox"
                  checked={skill.trained}
                  disabled
                  readOnly
                  aria-label={
                    skill.trained
                      ? skill.name + " treinada"
                      : skill.name + " não treinada"
                  }
                />
                <span>
                  {skill.name}
                  {skill.trainedOnly && (
                    <span title="Exige treinamento"> ⭐</span>
                  )}
                  {skills[skill.id]?.armorPenalty && (
                    <span title="Sofre penalidade de armadura"> 🛡️</span>
                  )}
                </span>
              </span>
              <strong>
                {skill.score === null || skill.score === undefined
                  ? "—"
                  : (skill.score > 0 ? "+" : "") + skill.score}
              </strong>
            </li>
          ))}
        </ul>
        <p className={styles.skillLegend}>
          ⭐ Exige treinamento · 🛡️ Sofre penalidade de armadura
        </p>
        <div className={styles.summaryDivider} />
        <h3>Habilidades raciais</h3>
        <ul className={styles.summaryPowerList}>
          {raceFeatureNames.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
        <div className={styles.summaryDivider} />
        <h3>Habilidades de classe</h3>
        <ul className={styles.summaryPowerList}>
          {summaryClassFeatureNames.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
        <div className={styles.summaryDivider} />
        <h3>Benefícios e poderes escolhidos</h3>
        {summaryPowerNames.length ? (
          <ul className={styles.summaryPowerList}>
            {summaryPowerNames.map((name, index) => (
              <li key={`${name}-${index}`}>{name}</li>
            ))}
          </ul>
        ) : (
          <p className={styles.summarySkills}>
            Os benefícios escolhidos aparecerão aqui.
          </p>
        )}
        {draft.deityId && (
          <>
            <div className={styles.summaryDivider} />
            <h3>Devoção</h3>
            <p>{selectedDeity?.name}</p>
          </>
        )}
      </div>
      <div className={styles.rulesNote}>
        <strong>Regras aplicadas</strong>
        <p>
          Cálculos e requisitos são consultados no motor de regras da edição
          Jogo do Ano v1.3. A ficha inicial pode ser evoluída na seção de
          progressão logo abaixo.
        </p>
      </div>
    </aside>
  );
}

export default CharacterSummary;
