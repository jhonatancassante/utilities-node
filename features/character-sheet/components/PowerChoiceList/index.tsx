"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";

import FieldError from "@/components/FieldError";
import ChoiceGuideModal from "@/features/character-sheet/components/ChoiceGuideModal";
import SkillInfoButton from "@/features/character-sheet/components/SkillInfoButton";
import SourceBadge from "@/features/character-sheet/components/SourceBadge";
import useSourceFilter from "@/features/character-sheet/hooks/use-source-filter.ts";
import type { ChoiceGuide } from "@/features/character-sheet/lib/choice-guide.ts";
import { chooseOnEnter } from "@/features/character-sheet/lib/option-search.ts";
import { filterBySource } from "@/features/character-sheet/lib/rules/data/sources.ts";

import styles from "./index.module.css";

const SEARCH_THRESHOLD = 6;

export type PowerListOption = {
  id: string;
  name: string;
  source?: string;
  description?: string;
  guide?: ChoiceGuide;
  disabled?: boolean;
  missingRequirements?: string[];
  unavailableReason?: string | null;
};

type PowerChoiceListProps = {
  // Sem `label`, mostra só a lista, sem a moldura do campo.
  label?: ReactNode;
  compact?: boolean;
  name: string;
  options: readonly PowerListOption[];
  selected?: string;
  onChange: (id: string) => void;
  disabled?: boolean;
  emptyLabel?: string;
  allowEmpty?: boolean;
  readOnly?: boolean;
  error?: string;
  errorId?: string;
  allowCustom?: boolean;
  searchPlaceholder?: string;
};

// Ignora acentos e maiúsculas para a busca por nome.
export function normalizeSearch(text?: string | null) {
  return String(text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function filterOptions<Option extends { name: string }>(
  options: readonly Option[],
  query: string,
): readonly Option[] {
  const normalized = normalizeSearch(query);

  if (!normalized) {
    return options;
  }

  return options.filter((option) =>
    normalizeSearch(option.name).includes(normalized),
  );
}

// Opções com `guide` (ver `lib/choice-guide.ts`) mostram um resumo na lista e um
// "?" que abre o guia completo, para comparar antes de escolher.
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
}: PowerChoiceListProps) {
  const { enabledSources } = useSourceFilter();
  // Livros desligados saem da lista, mas a opção já escolhida permanece.
  const options = useMemo(
    () => filterBySource(allOptions, enabledSources, [selected as string]),
    [allOptions, enabledSources, selected],
  );
  const triggerId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [guideOption, setGuideOption] = useState<PowerListOption | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchable = allowCustom || options.length >= SEARCH_THRESHOLD;
  const visibleOptions = searchable ? filterOptions(options, query) : options;
  // O "?" não pode ficar dentro de um listbox (ARIA): com guia, a lista vira um
  // grupo de botões.
  const hasGuide = options.some((option) => option.guide);
  const optionState = (isSelected: boolean) =>
    hasGuide
      ? { "aria-pressed": isSelected }
      : { role: "option", "aria-selected": isSelected };
  const selectedOption: PowerListOption | undefined =
    options.find((option) => option.id === selected) ||
    (allowCustom && selected ? { id: selected, name: selected } : undefined);
  const customName = query.trim().slice(0, 60);
  const canCreate =
    allowCustom &&
    customName &&
    !options.some(
      (option) => normalizeSearch(option.name) === normalizeSearch(customName),
    );

  function isBlocked(option: PowerListOption) {
    return (
      selected !== option.id &&
      (disabled ||
        option.disabled ||
        (option.missingRequirements || []).length > 0)
    );
  }

  // Fecha a lista e devolve o foco ao botão, para o foco não se perder
  // quando as opções saem da tela.
  function close() {
    setOpen(false);
    setQuery("");
    triggerRef.current?.focus();
  }

  // Enter na busca cria o valor digitado (quando a lista aceita valores
  // próprios) ou escolhe a primeira opção; sem texto, só fecha.
  function handleSearchKeyDown(event: ReactKeyboardEvent) {
    if (event.key !== "Enter") {
      return;
    }

    event.preventDefault();
    const chosen = chooseOnEnter(visibleOptions, {
      customName,
      // Vazio quando não há texto: vale como falso.
      canCreate: canCreate as boolean,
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
  function handleMenuKeyDown(event: ReactKeyboardEvent) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
      return;
    }

    const items = [
      ...event.currentTarget.querySelectorAll<HTMLElement>(
        `input, .${styles.powerChoiceOption}:not([disabled])`,
      ),
    ];
    // O foco está dentro da lista: quem trata a tecla é ela.
    const active = document.activeElement as HTMLElement;
    // No "?", a seta parte da opção ao lado dele.
    const index = items.indexOf(
      items.includes(active)
        ? active
        : (active.previousElementSibling as HTMLElement),
    );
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

  // Com o guia aberto por cima, o clique e o Escape são dele, não da lista.
  useEffect(() => {
    if (!open || guideOption) {
      return undefined;
    }

    function handlePointerDown(event: MouseEvent) {
      // O fundo do guia, clicado para fechá-lo, já saiu da tela: não conta como
      // clique fora da lista.
      if (
        (event.target as Node).isConnected &&
        rootRef.current &&
        !rootRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
        setQuery("");
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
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
  }, [open, guideOption]);

  const dropdown = (
    <div className={styles.powerChoiceDropdown} ref={rootRef}>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        className={styles.powerChoiceTrigger}
        aria-haspopup={hasGuide ? undefined : "listbox"}
        aria-expanded={open}
        aria-describedby={error ? errorId : undefined}
        aria-label={name}
        aria-labelledby={`${triggerId} ${triggerId}-value`}
        disabled={readOnly || (disabled && !selected)}
        onClick={() => (open ? close() : setOpen(true))}
      >
        <span id={`${triggerId}-value`}>
          {selectedOption?.name || emptyLabel}
          {selectedOption && <SourceBadge source={selectedOption.source} />}
        </span>
        <span aria-hidden="true">{open ? "▴" : "▾"}</span>
      </button>
      {open && (
        <div
          ref={menuRef}
          className={styles.powerChoiceMenu}
          role={hasGuide ? "group" : "listbox"}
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
              {...optionState(!selected)}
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
            const description = option.description || option.guide?.description;

            return (
              <div className={styles.optionRow} key={option.id}>
                <button
                  type="button"
                  className={styles.powerChoiceOption}
                  {...optionState(selected === option.id)}
                  disabled={isBlocked(option)}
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
                    {option.guide?.summary && (
                      <small className={styles.optionSummary}>
                        {option.guide.summary}
                      </small>
                    )}
                    {description && (
                      <small className={styles.optionDescription}>
                        {description}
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
                {option.guide && (
                  <SkillInfoButton
                    inline
                    label={option.name}
                    verb="Ver detalhes de"
                    onClick={() => setGuideOption(option)}
                  />
                )}
              </div>
            );
          })}
          {canCreate && (
            <button
              type="button"
              className={styles.powerChoiceOption}
              {...optionState(false)}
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
      {guideOption && (
        <ChoiceGuideModal
          // Só opções com guia têm o botão que as põe aqui.
          option={guideOption as PowerListOption & { guide: ChoiceGuide }}
          onClose={() => setGuideOption(null)}
          onChoose={
            guideOption.id === selected || readOnly || isBlocked(guideOption)
              ? undefined
              : () => {
                  onChange(guideOption.id);
                  setGuideOption(null);
                  close();
                }
          }
        />
      )}
    </div>
  );

  const selectedGuide = selectedOption?.guide && (
    <p className={styles.selectedGuide}>
      {selectedOption.guide.description}{" "}
      <button type="button" onClick={() => setGuideOption(selectedOption)}>
        Ver detalhes de {selectedOption.name}
      </button>
    </p>
  );

  const errorMessage = error ? (
    <FieldError id={errorId}>{error}</FieldError>
  ) : null;

  if (!label) {
    return (
      <>
        {dropdown}
        {selectedGuide}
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
      {selectedGuide}
      {errorMessage}
    </div>
  );
}

export default PowerChoiceList;
