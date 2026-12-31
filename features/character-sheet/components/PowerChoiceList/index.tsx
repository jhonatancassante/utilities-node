"use client";

import {
  memo,
  useCallback,
  useDeferredValue,
  useId,
  useMemo,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import {
  CheckIcon,
  ChevronDownIcon,
  LockIcon,
  PlusIcon,
  SearchIcon,
  XIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription } from "@/components/ui/empty";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@/components/ui/item";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import ChoiceGuideModal from "@/features/character-sheet/components/ChoiceGuideModal";
import SkillInfoButton from "@/features/character-sheet/components/SkillInfoButton";
import SourceBadge from "@/features/character-sheet/components/SourceBadge";
import useSourceFilter from "@/features/character-sheet/hooks/use-source-filter.ts";
import type { ChoiceGuide } from "@/features/character-sheet/lib/choice-guide.ts";
import { chooseOnEnter } from "@/features/character-sheet/lib/option-search.ts";
import { filterBySource } from "@/features/character-sheet/lib/rules/data/sources.ts";

const SEARCH_THRESHOLD = 6;

export type PowerListOption = {
  id: string;
  name: string;
  source?: string;
  description?: string;
  // Título sob o qual a opção aparece na lista (círculo da magia, tipo do poder).
  group?: string;
  guide?: ChoiceGuide;
  disabled?: boolean;
  missingRequirements?: string[];
  unavailableReason?: string | null;
};

type PowerChoiceListProps = {
  // Sem `label`, mostra só a lista, sem a moldura do campo.
  label?: ReactNode;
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
  // Repete embaixo do campo a descrição da opção escolhida.
  showDescription?: boolean;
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

// Um cartão da lista. É o que as setas do teclado percorrem.
function OptionButton({
  marked,
  disabled = false,
  onClick,
  state,
  children,
}: {
  marked: boolean;
  disabled?: boolean;
  onClick: () => void;
  state: Record<string, string | boolean>;
  children: ReactNode;
}) {
  return (
    <Item
      size="sm"
      variant="outline"
      className="min-w-0 flex-1 flex-nowrap text-left hover:bg-muted disabled:cursor-not-allowed disabled:bg-muted/50 disabled:text-muted-foreground aria-pressed:border-primary aria-pressed:bg-primary/5 aria-selected:border-primary aria-selected:bg-primary/5"
      render={
        <button
          type="button"
          data-option=""
          disabled={disabled}
          onClick={onClick}
          {...state}
        />
      }
    >
      {children}
      {marked && <CheckIcon className="size-4 shrink-0 text-primary" />}
    </Item>
  );
}

const optionState = (
  hasGuide: boolean,
  isSelected: boolean,
): Record<string, string | boolean> =>
  hasGuide
    ? { "aria-pressed": isSelected }
    : { role: "option", "aria-selected": isSelected };

// `memo`: abrir, fechar e digitar não redesenham as centenas de opções do catálogo.
const OptionRow = memo(function OptionRow({
  option,
  isSelected,
  blocked,
  hasGuide,
  onChoose,
  onOpenGuide,
}: {
  option: PowerListOption;
  isSelected: boolean;
  blocked: boolean;
  hasGuide: boolean;
  onChoose: (id: string) => void;
  onOpenGuide: (option: PowerListOption) => void;
}) {
  const missing = option.missingRequirements || [];
  const description = option.description || option.guide?.description;
  const reasons = [
    option.unavailableReason,
    missing.length > 0 && `Pré-requisitos: ${missing.join(", ")}.`,
  ].filter(Boolean);

  return (
    <div className="flex items-center gap-1">
      <OptionButton
        marked={isSelected}
        state={optionState(hasGuide, isSelected)}
        disabled={blocked}
        onClick={() => onChoose(option.id)}
      >
        <ItemContent>
          <ItemTitle className="line-clamp-none">
            <span>
              {option.name}
              <SourceBadge source={option.source} />
            </span>
          </ItemTitle>
          {option.guide?.summary && (
            <span className="text-xs">{option.guide.summary}</span>
          )}
          {description && (
            <ItemDescription className="text-xs">{description}</ItemDescription>
          )}
          {reasons.map((reason) => (
            <span
              className="flex items-start gap-1.5 text-xs font-medium text-foreground"
              key={reason as string}
            >
              <LockIcon className="mt-0.5 size-3 shrink-0" />
              {reason}
            </span>
          ))}
        </ItemContent>
      </OptionButton>
      {option.guide && (
        <SkillInfoButton
          label={option.name}
          verb="Ver detalhes de"
          onClick={() => onOpenGuide(option)}
        />
      )}
    </div>
  );
});

const FIRST_ROWS = 30;

// As linhas da lista, com o título de cada grupo. Abre com as que cabem na tela e põe as
// outras logo depois: montar as centenas do catálogo de uma vez atrasava a abertura.
function OptionRows({
  options,
  hasGroups,
  renderRow,
}: {
  options: readonly PowerListOption[];
  hasGroups: boolean;
  renderRow: (option: PowerListOption) => ReactNode;
}) {
  const showAll = useDeferredValue(true, false);
  const shown = showAll ? options : options.slice(0, FIRST_ROWS);
  const groups = [...new Set(shown.map(({ group }) => group))];

  return groups.map((group) => {
    const items = shown.filter((option) => option.group === group);

    return group && hasGroups ? (
      <div
        className="flex flex-col gap-2"
        key={group}
        role="group"
        aria-label={group}
      >
        <p className="px-1 pt-2 text-xs font-medium text-muted-foreground">
          {group} ({options.filter((option) => option.group === group).length})
        </p>
        {items.map(renderRow)}
      </div>
    ) : (
      items.map(renderRow)
    );
  });
}

// Escolha de uma opção numa lista com pesquisa. As que têm `guide` (ver
// `lib/choice-guide.ts`) mostram um resumo e um "?" que abre o guia completo, para
// comparar antes de escolher.
function PowerChoiceList({
  label,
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
  showDescription = false,
}: PowerChoiceListProps) {
  const { enabledSources } = useSourceFilter();
  // Livros desligados saem da lista, mas a opção já escolhida permanece. Os grupos
  // vêm em ordem, para o Enter da busca escolher a primeira que aparece.
  const options = useMemo(
    () =>
      [
        ...filterBySource(allOptions, enabledSources, [selected as string]),
      ].sort((a, b) => (a.group ?? "").localeCompare(b.group ?? "", "pt-BR")),
    [allOptions, enabledSources, selected],
  );
  const triggerId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  // A altura da lista antes da busca: sem ela, a lista encolheria e mudaria de lugar.
  const [searchHeight, setSearchHeight] = useState<number | null>(null);
  const [guideOption, setGuideOption] = useState<PowerListOption | null>(null);
  // Um grupo só não precisa de título.
  const hasGroups = new Set(options.map(({ group }) => group)).size > 1;
  const searchable = allowCustom || options.length >= SEARCH_THRESHOLD;
  const visibleOptions = searchable ? filterOptions(options, query) : options;
  // O "?" não pode ficar dentro de um listbox (ARIA): com guia, a lista vira um
  // grupo de botões.
  const hasGuide = options.some((option) => option.guide);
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

  const choose = useCallback(
    (id: string) => {
      onChange(id);
      setOpen(false);
    },
    [onChange],
  );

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
      choose(chosen);
    } else if (!customName) {
      setOpen(false);
    }
  }

  // Setas percorrem as opções (o campo de busca vem primeiro, se houver).
  function handleMenuKeyDown(event: ReactKeyboardEvent) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
      return;
    }

    const items = [
      ...event.currentTarget.querySelectorAll<HTMLElement>(
        "input, [data-option]:not(:disabled)",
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

  const guide = guideOption && (
    <ChoiceGuideModal
      // Só opções com guia têm o botão que as põe aqui.
      option={guideOption as PowerListOption & { guide: ChoiceGuide }}
      onClose={() => setGuideOption(null)}
      onChoose={
        guideOption.id === selected || readOnly || isBlocked(guideOption)
          ? undefined
          : () => {
              setGuideOption(null);
              choose(guideOption.id);
            }
      }
    />
  );

  const renderRow = (option: PowerListOption) => (
    <OptionRow
      key={option.id}
      option={option}
      isSelected={selected === option.id}
      blocked={isBlocked(option)}
      hasGuide={hasGuide}
      onChoose={choose}
      onOpenGuide={setGuideOption}
    />
  );

  return (
    <Field className="gap-2" data-invalid={Boolean(error)}>
      {label && <FieldLabel htmlFor={triggerId}>{label}</FieldLabel>}
      <Popover
        open={open}
        onOpenChange={(next) => {
          setOpen(next);

          if (next) {
            setQuery("");
            setSearchHeight(null);
          }
        }}
      >
        <PopoverTrigger
          id={triggerId}
          disabled={readOnly || (disabled && !selected)}
          render={
            <Button
              variant="outline"
              className="h-auto min-h-9 justify-between gap-2 bg-transparent py-1.5 text-left font-normal whitespace-normal"
              aria-haspopup={hasGuide ? "dialog" : "listbox"}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
              aria-label={name}
              aria-labelledby={`${triggerId} ${triggerId}-value`}
            />
          }
        >
          <span
            id={`${triggerId}-value`}
            className={selectedOption ? "" : "text-muted-foreground"}
          >
            {selectedOption?.name || emptyLabel}
            {selectedOption && <SourceBadge source={selectedOption.source} />}
          </span>
          <ChevronDownIcon className="text-muted-foreground" />
        </PopoverTrigger>
        <PopoverContent
          align="start"
          aria-label={name}
          className="max-h-[min(--spacing(112),var(--available-height))] w-(--anchor-width) max-w-(--available-width) min-w-72 gap-0 p-0"
          style={{
            minHeight:
              searchHeight === null
                ? undefined
                : `min(${searchHeight}px, var(--available-height))`,
          }}
          onKeyDown={handleMenuKeyDown}
        >
          {searchable && (
            <div className="border-b p-2">
              <InputGroup>
                <InputGroupAddon>
                  <SearchIcon />
                </InputGroupAddon>
                <InputGroupInput
                  type="search"
                  className="[&::-webkit-search-cancel-button]:hidden"
                  placeholder={searchPlaceholder}
                  aria-label={`Buscar em ${name}`}
                  autoComplete="off"
                  value={query}
                  onChange={(event) => {
                    const popup = event.target.closest<HTMLElement>(
                      "[data-slot=popover-content]",
                    );
                    setSearchHeight(
                      (current) => current ?? popup?.offsetHeight ?? null,
                    );
                    setQuery(event.target.value);
                  }}
                  onKeyDown={handleSearchKeyDown}
                />
                {query && (
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      size="icon-xs"
                      aria-label="Limpar pesquisa"
                      onClick={(event) => {
                        setQuery("");
                        event.currentTarget
                          .closest("[data-slot=input-group]")
                          ?.querySelector("input")
                          ?.focus();
                      }}
                    >
                      <XIcon />
                    </InputGroupButton>
                  </InputGroupAddon>
                )}
              </InputGroup>
            </div>
          )}
          <div
            className="flex min-h-0 flex-col gap-2 overflow-y-auto p-2"
            role={hasGuide ? "group" : "listbox"}
            aria-label={name}
            // Um segundo clique, com a lista já se fechando, trocaria a escolha.
            onClickCapture={(event) => !open && event.stopPropagation()}
          >
            {allowEmpty && (
              <OptionButton
                marked={!selected}
                state={optionState(hasGuide, !selected)}
                onClick={() => choose("")}
              >
                <span className="flex-1">{emptyLabel}</span>
              </OptionButton>
            )}
            <OptionRows
              options={visibleOptions}
              hasGroups={hasGroups}
              renderRow={renderRow}
            />
            {canCreate && (
              <OptionButton
                marked={false}
                state={optionState(hasGuide, false)}
                onClick={() => choose(customName)}
              >
                <PlusIcon className="size-4 shrink-0" />
                <span className="flex-1">Criar “{customName}”</span>
              </OptionButton>
            )}
            {!canCreate && visibleOptions.length === 0 && (
              <Empty className="p-6">
                <EmptyDescription>
                  {query ? "Nenhum resultado." : "Não há opções disponíveis."}
                </EmptyDescription>
              </Empty>
            )}
          </div>
          {/* Dentro da lista, para fechar o guia não fechar a lista junto. */}
          {open && guide}
        </PopoverContent>
      </Popover>
      {!open && guide}
      {showDescription && selectedOption?.description && (
        <p className="text-sm text-muted-foreground">
          {selectedOption.description}
        </p>
      )}
      {selectedOption?.guide && (
        <p className="text-sm text-muted-foreground">
          {selectedOption.guide.description}{" "}
          <Button
            variant="link"
            className="inline h-auto min-h-0 p-0 text-left whitespace-normal underline"
            onClick={() => setGuideOption(selectedOption)}
          >
            Ver detalhes de {selectedOption.name}
          </Button>
        </p>
      )}
      <FieldError id={errorId}>{error}</FieldError>
    </Field>
  );
}

export default PowerChoiceList;
