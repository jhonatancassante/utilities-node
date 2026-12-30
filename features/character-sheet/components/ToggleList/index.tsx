"use client";

import { Fragment, useId, useState, type ReactNode } from "react";

import CheckboxField from "@/components/CheckboxField";
import FieldError from "@/components/FieldError";
import useSourceFilter from "@/features/character-sheet/hooks/use-source-filter.ts";
import { filterBySource } from "@/features/character-sheet/lib/rules/data/sources.ts";
import SourceBadge from "@/features/character-sheet/components/SourceBadge";
import SkillInfoButton from "@/features/character-sheet/components/SkillInfoButton";
import PowerInfoModal from "@/features/character-sheet/components/PowerInfoModal";
import SkillUsesModal from "@/features/character-sheet/components/SkillUsesModal";

import styles from "./index.module.css";

type ToggleOption = {
  id: string;
  name: string;
  source?: string;
  description?: string;
  repeatable?: boolean;
  disabled?: boolean;
  disabledReason?: string;
  missingRequirements?: string[];
};

type ToggleListProps = {
  options: readonly ToggleOption[];
  selected: string[];
  // `mode` só vem das opções repetíveis; sem ele, alterna a opção.
  onToggle: (id: string, mode?: "add" | "remove") => void;
  name: string;
  disabledIds?: readonly string[];
  maxSelection?: number;
  skillInfo?: boolean;
  powerInfo?: boolean;
  // Ofício em múltiplas escolhas (ver `SkillToggleList`).
  craft?: {
    values: string[];
    multiple: boolean;
    onAdd: () => void;
    onRemove: (index: number) => void;
    renderPicker: (index: number) => ReactNode;
  };
  error?: string;
  errorId?: string;
};

// Por que a opção não pode ser escolhida. O limite de escolhas fica de fora:
// vale para a lista toda e aparece uma vez só, acima dela.
function getUnavailableReason(option: ToggleOption, alreadyOwned?: boolean) {
  const missing = option.missingRequirements || [];

  if (missing.length > 0) {
    return `Pré-requisitos: ${missing.join(", ")}.`;
  }

  return (
    option.disabledReason || (alreadyOwned ? "Você já tem esta opção." : "")
  );
}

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
  error,
  errorId,
}: ToggleListProps) {
  const [infoSkillId, setInfoSkillId] = useState<string | null>(null);
  const { enabledSources } = useSourceFilter();
  const listId = useId();
  const limitId = `${listId}-limit`;
  // Respeita o filtro de livros (o que já foi escolhido nunca some).
  const visibleOptions = filterBySource(options, enabledSources, selected);
  const selectedCounts = selected.reduce((counts, id) => {
    counts.set(id, (counts.get(id) || 0) + 1);
    return counts;
  }, new Map<string, number>());
  const limitReached = selected.length >= maxSelection;

  // O motivo fica fora da opção apagada, para manter o contraste do texto.
  const withReason = (
    option: ToggleOption,
    reason: string,
    content: ReactNode,
  ) => (
    <div className={styles.option} key={option.id}>
      {content}
      {reason && (
        <small
          className={
            styles.reason +
            (option.missingRequirements?.length
              ? " " + styles.missingRequirements
              : "")
          }
          id={`${listId}-${option.id}`}
        >
          {reason}
        </small>
      )}
    </div>
  );

  return (
    <>
      <div
        className={styles.optionGrid}
        role="group"
        aria-label={name}
        aria-describedby={error ? errorId : undefined}
      >
        {limitReached && (
          <p className={styles.limit} id={limitId}>
            Você já fez todas as escolhas. Desmarque uma para trocar.
          </p>
        )}
        {visibleOptions.map((option) => {
          const selectedCount = selectedCounts.get(option.id) || 0;
          const isSelected = selectedCount > 0;
          const unavailable = disabledIds.includes(option.id) && !isSelected;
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
          const reason = getUnavailableReason(
            option,
            unavailable || (option.disabled && !isSelected),
          );
          const describedBy = reason
            ? `${listId}-${option.id}`
            : limitReached
              ? limitId
              : undefined;

          if (option.repeatable) {
            return withReason(
              option,
              reason,
              <div
                className={
                  styles.repeatableOption +
                  (isSelected ? " " + styles.switchSelected : "") +
                  (disabled ? " " + styles.disabled : "")
                }
              >
                <span>{option.name}</span>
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
                    aria-describedby={describedBy}
                  >
                    +
                  </button>
                </div>
              </div>,
            );
          }

          if (craft && option.id === "craft") {
            const fieldFor = (
              checked: boolean,
              onChange: () => void,
              key: string | number,
              blocked = false,
            ) => (
              <div className={styles.withInfo} key={key}>
                <CheckboxField
                  checked={checked}
                  disabled={
                    !checked && (blocked || limitReached || unavailable)
                  }
                  onChange={onChange}
                  aria-label={option.name}
                  aria-describedby={describedBy}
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
                  withReason(
                    option,
                    reason,
                    fieldFor(false, craft.onAdd, "add", limitReached),
                  )}
              </Fragment>
            );
          }

          const field = (
            <CheckboxField
              checked={isSelected}
              disabled={disabled}
              onChange={() => onToggle(option.id)}
              aria-label={option.name}
              aria-describedby={describedBy}
            >
              {option.name}
              {powerInfo && <SourceBadge source={option.source} />}
            </CheckboxField>
          );

          if (!skillInfo && !powerInfo) {
            return withReason(option, reason, field);
          }

          return withReason(
            option,
            reason,
            <div className={styles.withInfo}>
              {field}
              <SkillInfoButton
                label={option.name}
                verb={powerInfo ? "Ver descrição de" : "Ver usos de"}
                onClick={() => setInfoSkillId(option.id)}
              />
            </div>,
          );
        })}
        {visibleOptions.length === 0 && (
          <p className={styles.muted}>Não há opções disponíveis.</p>
        )}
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
      <FieldError id={errorId}>{error}</FieldError>
    </>
  );
}

export default ToggleList;
