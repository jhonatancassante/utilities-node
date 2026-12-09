import { useState } from "react";

import FieldError from "@/components/FieldError";
import SourceBadge from "@/features/character-sheet/components/SourceBadge";

import styles from "./index.module.css";

function PowerChoiceList({
  label,
  compact = false,
  name,
  options,
  selected,
  onChange,
  disabled = false,
  emptyLabel = "Não escolher",
  allowEmpty = true,
  readOnly = false,
  error = "",
  errorId,
}) {
  const [open, setOpen] = useState(false);
  const selectedOption = options.find((option) => option.id === selected);

  const dropdown = (
    <div className={styles.powerChoiceDropdown}>
      <button
        type="button"
        className={styles.powerChoiceTrigger}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={name}
        disabled={readOnly || (disabled && !selected)}
        onClick={() => setOpen((current) => !current)}
      >
        <span>
          {selectedOption?.name || emptyLabel}
          {selectedOption && <SourceBadge source={selectedOption.source} />}
        </span>
        <span aria-hidden="true">{open ? "▴" : "▾"}</span>
      </button>
      {open && (
        <div
          className={styles.powerChoiceMenu}
          role="listbox"
          aria-label={name}
        >
          {allowEmpty && (
            <button
              type="button"
              className={styles.powerChoiceOption}
              onClick={() => {
                onChange("");
                setOpen(false);
              }}
            >
              {emptyLabel}
            </button>
          )}
          {options.map((option) => {
            const missing = option.missingRequirements || [];
            const optionDisabled =
              (disabled && selected !== option.id) ||
              (option.disabled && selected !== option.id) ||
              (missing.length > 0 && selected !== option.id);

            return (
              <button
                type="button"
                className={styles.powerChoiceOption}
                key={option.id}
                role="option"
                aria-selected={selected === option.id}
                disabled={optionDisabled}
                onClick={() => {
                  onChange(option.id);
                  setOpen(false);
                }}
              >
                <span className={styles.optionDetails}>
                  <span>
                    {option.name}
                    <SourceBadge source={option.source} />
                  </span>
                  {missing.length > 0 && (
                    <small className={styles.missingRequirements}>
                      Pré-requisitos: {missing.join(", ")}.
                    </small>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  const errorMessage = error ? (
    <FieldError id={errorId}>{error}</FieldError>
  ) : null;

  if (!label) {
    return (
      <>
        {dropdown}
        {errorMessage}
      </>
    );
  }

  return (
    <div
      className={compact ? `${styles.field} ${styles.compact}` : styles.field}
    >
      <span>{label}</span>
      {dropdown}
      {errorMessage}
    </div>
  );
}

export default PowerChoiceList;
