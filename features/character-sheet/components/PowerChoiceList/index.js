import { useEffect, useMemo, useRef, useState } from "react";

import FieldError from "@/components/FieldError";
import SourceBadge from "@/features/character-sheet/components/SourceBadge";
import useSourceFilter from "@/features/character-sheet/hooks/use-source-filter.js";
import { chooseOnEnter } from "@/features/character-sheet/lib/option-search.js";
import { filterBySource } from "@/features/character-sheet/lib/rules/data/sources.js";

import styles from "./index.module.css";

const SEARCH_THRESHOLD = 6;

// Ignora acentos e maiúsculas para a busca por nome.
export function normalizeSearch(text) {
  return String(text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function filterOptions(options, query) {
  const normalized = normalizeSearch(query);

  if (!normalized) {
    return options;
  }

  return options.filter((option) =>
    normalizeSearch(option.name).includes(normalized),
  );
}

function PowerChoiceList({
  label,
  compact = false,
  name,
  options: allOptions,
  selected,
  onChange,
  disabled = false,
  emptyLabel = "Não escolher",
  allowEmpty = true,
  readOnly = false,
  error = "",
  errorId,
  allowCustom = false,
  searchPlaceholder = "Buscar...",
}) {
  const { enabledSources } = useSourceFilter();
  // Livros desligados saem da lista, mas a opção já escolhida permanece.
  const options = useMemo(
    () => filterBySource(allOptions, enabledSources, [selected]),
    [allOptions, enabledSources, selected],
  );
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const searchable = allowCustom || options.length >= SEARCH_THRESHOLD;
  const visibleOptions = searchable ? filterOptions(options, query) : options;
  const selectedOption =
    options.find((option) => option.id === selected) ||
    (allowCustom && selected ? { id: selected, name: selected } : undefined);
  const customName = query.trim().slice(0, 60);
  const canCreate =
    allowCustom &&
    customName &&
    !options.some(
      (option) => normalizeSearch(option.name) === normalizeSearch(customName),
    );

  // Fecha a lista e devolve o foco ao botão, para o foco não se perder
  // quando as opções saem da tela.
  function close() {
    setOpen(false);
    setQuery("");
    triggerRef.current?.focus();
  }

  // Enter na busca cria o valor digitado (quando a lista aceita valores
  // próprios) ou escolhe a primeira opção; sem texto, só fecha.
  function handleSearchKeyDown(event) {
    if (event.key !== "Enter") {
      return;
    }

    event.preventDefault();
    const chosen = chooseOnEnter(visibleOptions, {
      customName,
      canCreate,
      isSameName: (optionName) =>
        normalizeSearch(optionName) === normalizeSearch(customName),
      selected,
      disabled,
    });

    if (chosen) {
      onChange(chosen);
    }

    if (chosen || !customName) {
      close();
    }
  }

  // Setas percorrem as opções (o campo de busca vem primeiro, se houver).
  function handleMenuKeyDown(event) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
      return;
    }

    const items = [
      ...event.currentTarget.querySelectorAll("input, button:not([disabled])"),
    ];
    const index = items.indexOf(document.activeElement);
    const next = event.key === "ArrowDown" ? index + 1 : index - 1;

    event.preventDefault();
    items[(next + items.length) % items.length]?.focus();
  }

  // Ao abrir, rola a tela o mínimo necessário para a lista aparecer por
  // inteiro, em vez de ficar escondida abaixo da dobra.
  useEffect(() => {
    if (!open) {
      return;
    }

    const reduceMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    menuRef.current?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [open]);

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    function handlePointerDown(event) {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
        setQuery("");
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const dropdown = (
    <div className={styles.powerChoiceDropdown} ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className={styles.powerChoiceTrigger}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={name}
        disabled={readOnly || (disabled && !selected)}
        onClick={() => (open ? close() : setOpen(true))}
      >
        <span>
          {selectedOption?.name || emptyLabel}
          {selectedOption && <SourceBadge source={selectedOption.source} />}
        </span>
        <span aria-hidden="true">{open ? "▴" : "▾"}</span>
      </button>
      {open && (
        <div
          ref={menuRef}
          className={styles.powerChoiceMenu}
          role="listbox"
          aria-label={name}
          onKeyDown={handleMenuKeyDown}
        >
          {searchable && (
            <input
              type="search"
              className={styles.powerChoiceSearch}
              placeholder={searchPlaceholder}
              aria-label={`Buscar em ${name}`}
              value={query}
              autoFocus
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={handleSearchKeyDown}
            />
          )}
          {allowEmpty && (
            <button
              type="button"
              className={styles.powerChoiceOption}
              role="option"
              aria-selected={!selected}
              onClick={() => {
                onChange("");
                close();
              }}
            >
              {emptyLabel}
            </button>
          )}
          {visibleOptions.map((option) => {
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
                  close();
                }}
              >
                <span className={styles.optionDetails}>
                  <span>
                    {option.name}
                    <SourceBadge source={option.source} />
                  </span>
                  {option.description && (
                    <small className={styles.optionDescription}>
                      {option.description}
                    </small>
                  )}
                  {option.unavailableReason && (
                    <small className={styles.missingRequirements}>
                      {option.unavailableReason}
                    </small>
                  )}
                  {missing.length > 0 && (
                    <small className={styles.missingRequirements}>
                      Pré-requisitos: {missing.join(", ")}.
                    </small>
                  )}
                </span>
              </button>
            );
          })}
          {canCreate && (
            <button
              type="button"
              className={styles.powerChoiceOption}
              role="option"
              aria-selected="false"
              onClick={() => {
                onChange(customName);
                close();
              }}
            >
              Criar “{customName}”
            </button>
          )}
          {searchable && !canCreate && visibleOptions.length === 0 && (
            <p className={styles.noResults}>Nenhum resultado.</p>
          )}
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
