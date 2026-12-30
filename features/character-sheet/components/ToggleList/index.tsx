"use client";

import { Fragment, useId, useState, type ReactNode } from "react";
import { LockIcon, MinusIcon, PlusIcon } from "lucide-react";
import { cn } from "cn";

import CheckboxField from "@/features/character-sheet/components/CheckboxField";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription } from "@/components/ui/empty";
import { FieldError } from "@/components/ui/field";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemTitle,
} from "@/components/ui/item";
import useSourceFilter from "@/features/character-sheet/hooks/use-source-filter.ts";
import { filterBySource } from "@/features/character-sheet/lib/rules/data/sources.ts";
import SourceBadge from "@/features/character-sheet/components/SourceBadge";
import SkillInfoButton from "@/features/character-sheet/components/SkillInfoButton";
import PowerInfoModal from "@/features/character-sheet/components/PowerInfoModal";
import SkillUsesModal from "@/features/character-sheet/components/SkillUsesModal";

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

  const renderReason = (option: ToggleOption, reason: string) =>
    reason && (
      <span
        className="flex items-start gap-1.5 font-medium text-foreground"
        id={`${listId}-${option.id}`}
      >
        <LockIcon className="mt-0.5 size-3 shrink-0" />
        {reason}
      </span>
    );
  // O "?" fica fora do cartão: dentro dele, o clique mudaria a opção.
  const withInfo = (option: ToggleOption, field: ReactNode, key?: number) =>
    skillInfo || powerInfo ? (
      <div
        className="flex min-w-0 gap-1 *:last:self-center"
        key={key ?? option.id}
      >
        {field}
        <SkillInfoButton
          label={option.name}
          verb={powerInfo ? "Ver descrição de" : "Ver usos de"}
          onClick={() => setInfoSkillId(option.id)}
        />
      </div>
    ) : (
      <Fragment key={key ?? option.id}>{field}</Fragment>
    );

  return (
    <>
      <div
        className="grid gap-2 sm:grid-cols-2"
        role="group"
        aria-label={name}
        aria-describedby={error ? errorId : undefined}
      >
        {/* O lugar fica reservado: ao aparecer, o aviso não empurra as opções. */}
        {maxSelection < Infinity && (
          <p
            className={cn(
              "text-sm text-muted-foreground sm:col-span-full",
              !limitReached && "invisible",
            )}
            id={limitId}
          >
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
            return (
              <Item
                key={option.id}
                size="xs"
                variant="outline"
                className={isSelected ? "border-primary/30 bg-primary/5" : ""}
              >
                <ItemContent>
                  <ItemTitle className="line-clamp-none">
                    {option.name}
                  </ItemTitle>
                  <span className="text-xs">
                    {renderReason(option, reason)}
                  </span>
                </ItemContent>
                <ItemActions>
                  <Button
                    variant="outline"
                    size="icon-sm"
                    focusableWhenDisabled
                    disabled={!isSelected}
                    onClick={() => onToggle(option.id, "remove")}
                    aria-label={"Remover uma escolha de " + option.name}
                  >
                    <MinusIcon />
                  </Button>
                  <strong
                    className="min-w-4 text-center tabular-nums"
                    aria-live="polite"
                  >
                    {selectedCount}
                  </strong>
                  <Button
                    variant="outline"
                    size="icon-sm"
                    focusableWhenDisabled
                    disabled={cannotAdd}
                    onClick={() => onToggle(option.id, "add")}
                    aria-label={"Adicionar uma escolha de " + option.name}
                    aria-describedby={describedBy}
                  >
                    <PlusIcon />
                  </Button>
                </ItemActions>
              </Item>
            );
          }

          if (craft && option.id === "craft") {
            const fieldFor = (
              checked: boolean,
              onChange: () => void,
              key?: number,
              description?: ReactNode,
            ) =>
              withInfo(
                option,
                <CheckboxField
                  checked={checked}
                  disabled={
                    !checked && (blocked || limitReached || unavailable)
                  }
                  onChange={onChange}
                  description={description}
                  aria-label={option.name}
                  aria-describedby={checked ? undefined : describedBy}
                >
                  {option.name}
                </CheckboxField>,
                key,
              );
            const allChosen = Array.from(
              { length: selectedCount },
              (_, index) => craft.values[index],
            ).every(Boolean);

            return (
              <Fragment key={option.id}>
                {Array.from({ length: selectedCount }, (_, index) => (
                  <div className="flex flex-col gap-2" key={index}>
                    {fieldFor(true, () => craft.onRemove(index), index)}
                    {craft.renderPicker(index)}
                  </div>
                ))}
                {(selectedCount === 0 || (craft.multiple && allChosen)) &&
                  fieldFor(
                    false,
                    craft.onAdd,
                    undefined,
                    renderReason(option, reason),
                  )}
              </Fragment>
            );
          }

          return withInfo(
            option,
            <CheckboxField
              checked={isSelected}
              disabled={disabled}
              onChange={() => onToggle(option.id)}
              description={renderReason(option, reason)}
              aria-label={option.name}
              aria-describedby={describedBy}
            >
              {option.name}
              {powerInfo && <SourceBadge source={option.source} />}
            </CheckboxField>,
          );
        })}
        {visibleOptions.length === 0 && (
          <Empty className="p-6 sm:col-span-full">
            <EmptyDescription>Não há opções disponíveis.</EmptyDescription>
          </Empty>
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
