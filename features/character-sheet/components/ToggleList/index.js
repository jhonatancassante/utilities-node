"use client";

import { Fragment, useState } from "react";

import CheckboxField from "@/components/CheckboxField";
import useSourceFilter from "@/features/character-sheet/hooks/use-source-filter.js";
import { filterBySource } from "@/features/character-sheet/lib/rules/data/sources.js";
import SourceBadge from "@/features/character-sheet/components/SourceBadge";
import SkillInfoButton from "@/features/character-sheet/components/SkillInfoButton";
import PowerInfoModal from "@/features/character-sheet/components/PowerInfoModal";
import SkillUsesModal from "@/features/character-sheet/components/SkillUsesModal";

import styles from "./index.module.css";

function ToggleList({
  options,
  selected,
  onToggle,
  name,
  disabledIds = [],
  maxSelection = Infinity,
  skillInfo = false,
  powerInfo = false,
  craft,
}) {
  const [infoSkillId, setInfoSkillId] = useState(null);
  const { enabledSources } = useSourceFilter();
  // Respeita o filtro de livros (o que já foi escolhido nunca some).
  const visibleOptions = filterBySource(options, enabledSources, selected);
  const selectedCounts = selected.reduce((counts, id) => {
    counts.set(id, (counts.get(id) || 0) + 1);
    return counts;
  }, new Map());

  return (
    <div className={styles.optionGrid}>
      {visibleOptions.map((option) => {
        const selectedCount = selectedCounts.get(option.id) || 0;
        const isSelected = selectedCount > 0;
        const unavailable = disabledIds.includes(option.id) && !isSelected;
        const limitReached = selected.length >= maxSelection;
        const hasMissingRequirements =
          (option.missingRequirements || []).length > 0;
        const blocked = Boolean(option.disabledReason);
        const cannotAdd =
          blocked ||
          option.disabled ||
          unavailable ||
          hasMissingRequirements ||
          limitReached;
        const disabled =
          (blocked && !isSelected) ||
          (option.disabled && !isSelected) ||
          unavailable ||
          (!isSelected && (limitReached || hasMissingRequirements));

        if (option.repeatable) {
          return (
            <div
              className={
                styles.repeatableOption +
                (isSelected ? " " + styles.switchSelected : "") +
                (disabled ? " " + styles.disabled : "")
              }
              key={option.id}
            >
              <span className={styles.optionDetails}>
                <span>{option.name}</span>
                {hasMissingRequirements && (
                  <small className={styles.missingRequirements}>
                    Pré-requisitos: {option.missingRequirements.join(", ")}.
                  </small>
                )}
              </span>
              <div className={styles.repeatableControls}>
                <button
                  type="button"
                  className={styles.repeatableButton}
                  disabled={!isSelected}
                  onClick={() => onToggle(option.id, "remove")}
                  aria-label={"Remover uma escolha de " + option.name}
                >
                  −
                </button>
                <strong aria-live="polite">{selectedCount}</strong>
                <button
                  type="button"
                  className={styles.repeatableButton}
                  disabled={cannotAdd}
                  onClick={() => onToggle(option.id, "add")}
                  aria-label={"Adicionar uma escolha de " + option.name}
                >
                  +
                </button>
              </div>
            </div>
          );
        }

        if (craft && option.id === "craft") {
          const fieldFor = (checked, onChange, key, blocked = false) => (
            <div className={styles.withInfo} key={key}>
              <CheckboxField
                checked={checked}
                disabled={!checked && (blocked || limitReached || unavailable)}
                onChange={onChange}
                aria-label={option.name}
              >
                {option.name}
              </CheckboxField>
              {skillInfo && (
                <SkillInfoButton
                  label={option.name}
                  onClick={() => setInfoSkillId(option.id)}
                />
              )}
            </div>
          );
          const allChosen = Array.from(
            { length: selectedCount },
            (_, index) => craft.values[index],
          ).every(Boolean);

          return (
            <Fragment key={option.id}>
              {Array.from({ length: selectedCount }, (_, index) => (
                <div className={styles.craftEntry} key={index}>
                  {fieldFor(true, () => craft.onRemove(index), index)}
                  {craft.renderPicker(index)}
                </div>
              ))}
              {(selectedCount === 0 || (craft.multiple && allChosen)) &&
                fieldFor(false, craft.onAdd, "add", limitReached)}
            </Fragment>
          );
        }

        const field = (
          <CheckboxField
            key={option.id}
            checked={isSelected}
            disabled={disabled}
            onChange={() => onToggle(option.id)}
            aria-label={option.name}
          >
            {option.name}
            {powerInfo && <SourceBadge source={option.source} />}
            {blocked && <small> — {option.disabledReason}</small>}
          </CheckboxField>
        );

        if (!skillInfo && !powerInfo) {
          return field;
        }

        return (
          <div className={styles.withInfo} key={option.id}>
            {field}
            <SkillInfoButton
              label={option.name}
              verb={powerInfo ? "Ver descrição de" : "Ver usos de"}
              onClick={() => setInfoSkillId(option.id)}
            />
          </div>
        );
      })}
      {visibleOptions.length === 0 && (
        <p className={styles.muted}>Não há opções disponíveis.</p>
      )}
      <span className={styles.srOnly}>{name}</span>
      {infoSkillId && powerInfo && (
        <PowerInfoModal
          powerId={infoSkillId}
          description={
            options.find((option) => option.id === infoSkillId)?.description
          }
          onClose={() => setInfoSkillId(null)}
        />
      )}
      {infoSkillId && !powerInfo && (
        <SkillUsesModal
          skillId={infoSkillId}
          onClose={() => setInfoSkillId(null)}
        />
      )}
    </div>
  );
}

export default ToggleList;
