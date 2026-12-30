"use client";

import { useState } from "react";
import { useFormState } from "react-hook-form";
import useSWR from "swr";
import { Ban, Crown, Lock } from "lucide-react";

import Hint from "@/components/Hint";
import SearchField from "@/components/SearchField";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Empty, EmptyDescription } from "@/components/ui/empty";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import requestAPI, { type FeatureItem } from "@/lib/client/api.ts";
import { showError } from "@/lib/client/feedback.ts";
import { normalizeSearchText } from "@/lib/shared/search-text.ts";
import type { UserRole } from "@/models/user.ts";

type FeaturesPickerProps = {
  selected: string[];
  onChange: (names: string[]) => void;
  description: string;
  role?: UserRole | null;
  canGrant: (name: string) => boolean;
  isEditingSelf?: boolean;
};

// Lista pesquisável das permissões, recolhida por grupo, com as de `selected` marcadas.
// As de `role` (o perfil de acesso do usuário editado) aparecem marcadas e travadas, com a origem.
// `canGrant` diz quais quem edita pode marcar; as outras ficam travadas.
function FeaturesPicker({
  selected,
  onChange,
  description,
  role = null,
  canGrant,
  isEditingSelf = false,
}: FeaturesPickerProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [privilegedOnly, setPrivilegedOnly] = useState(false);
  const [openGroups, setOpenGroups] = useState<string[]>([]);

  const {
    data: features = [],
    error,
    isLoading,
  } = useSWR(
    "/api/v1/admin/features",
    (path: string) => requestAPI<FeatureItem[]>(path),
    {
      revalidateOnFocus: false,
      shouldRetryOnError: false,
      onError: showError,
    },
  );

  const term = normalizeSearchText(searchTerm).trim();
  const isFiltering = Boolean(term) || privilegedOnly;
  const groups = [...new Set(features.map((feature) => feature.group_name))]
    .sort((a, b) => a.localeCompare(b, "pt-BR"))
    .map((name) => {
      const all = features.filter((feature) => feature.group_name === name);
      return {
        name,
        total: all.length,
        selectedCount: all.filter(isSelected).length,
        visible: all.filter(
          (feature) =>
            (!privilegedOnly || feature.is_privileged) &&
            normalizeSearchText(
              `${feature.name} ${feature.label} ${feature.description}`,
            ).includes(term),
        ),
      };
    })
    .filter((group) => group.visible.length > 0);

  // As ocultas que o usuário já tem não aparecem na lista.
  const standaloneCount = features.filter(({ name }) =>
    selected.includes(name),
  ).length;

  function isFromRole({ name }: FeatureItem) {
    return Boolean(role?.features.includes(name));
  }

  function isSelected(feature: FeatureItem) {
    return selected.includes(feature.name) || isFromRole(feature);
  }

  function toggle(name: string, checked: boolean) {
    onChange(
      checked ? [...selected, name] : selected.filter((item) => item !== name),
    );
  }

  return (
    <FieldSet className="gap-4">
      <div>
        <FieldLegend
          variant="label"
          className="mb-1 flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-1"
        >
          Permissões e features
          <Badge variant="secondary">
            {role
              ? `${standaloneCount} avulsa(s) e ${role.features.length} do perfil de acesso`
              : `${standaloneCount} selecionada(s)`}
          </Badge>
        </FieldLegend>
        <FieldDescription>{description}</FieldDescription>
      </div>

      <SearchField
        label="Pesquisar features"
        placeholder="Nome ou descrição da feature"
        value={searchTerm}
        onChange={setSearchTerm}
      />
      <Field orientation="horizontal">
        <Switch
          id="privileged-only"
          checked={privilegedOnly}
          onCheckedChange={setPrivilegedOnly}
        />
        <FieldLabel htmlFor="privileged-only">Só as privilegiadas</FieldLabel>
      </Field>

      {isLoading && (
        <div role="status" className="grid gap-2">
          <span className="sr-only">Carregando permissões disponíveis...</span>
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
        </div>
      )}

      {!isLoading && groups.length === 0 && (
        <Empty className="border" role="status">
          <EmptyDescription>
            {error && features.length === 0
              ? "Não foi possível carregar as features."
              : "Nenhuma feature corresponde à pesquisa ou aos filtros."}
          </EmptyDescription>
        </Empty>
      )}

      {/* Durante a pesquisa, os grupos com resultado ficam abertos. */}
      <Accordion
        multiple
        className="rounded-md border px-4"
        hidden={groups.length === 0}
        value={isFiltering ? groups.map(({ name }) => name) : openGroups}
        onValueChange={(names) => !isFiltering && setOpenGroups(names)}
      >
        {groups.map(({ name, total, selectedCount, visible }) => (
          <AccordionItem key={name} value={name}>
            <AccordionTrigger>
              <span className="flex-1">{name}</span>
              <span className="mr-2 text-xs font-normal text-muted-foreground">
                {selectedCount} de {total}
              </span>
            </AccordionTrigger>
            <AccordionContent className="grid gap-2">
              {visible.map((feature) => (
                <FeatureCard
                  key={feature.name}
                  feature={feature}
                  isSelected={isSelected(feature)}
                  onToggle={(checked) => toggle(feature.name, checked)}
                  isFixed={
                    isEditingSelf &&
                    !feature.is_self_removable &&
                    selected.includes(feature.name)
                  }
                  lockReason={
                    isFromRole(feature)
                      ? `Dada pelo perfil de acesso ${role?.name}${selected.includes(feature.name) ? " e também avulsa" : ""}`
                      : !isSelected(feature) && !canGrant(feature.name)
                        ? "Você não tem esta feature e não pode dá-la"
                        : undefined
                  }
                />
              ))}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </FieldSet>
  );
}

function FeatureCard({
  feature,
  isSelected,
  isFixed,
  lockReason,
  onToggle,
}: {
  feature: FeatureItem;
  isSelected: boolean;
  isFixed: boolean;
  lockReason?: string;
  onToggle: (checked: boolean) => void;
}) {
  const { isSubmitting } = useFormState();
  const id = `feature-${feature.name}`;
  const isLocked = isFixed || Boolean(lockReason);

  return (
    <FieldLabel htmlFor={id}>
      <Field orientation="horizontal" data-disabled={isLocked}>
        <FieldContent>
          <FieldTitle>
            {feature.label}
            {feature.is_privileged && (
              <FeatureBadge
                label="Permissão privilegiada"
                variant="warning"
                icon={Crown}
              />
            )}
            {!feature.is_self_removable && (
              <FeatureBadge
                label="Não pode ser removida pelo próprio usuário"
                variant="destructive"
                icon={Ban}
              />
            )}
          </FieldTitle>
          <FieldDescription className="text-xs">
            {feature.description}
          </FieldDescription>
          <code className="text-xs wrap-anywhere text-primary">
            {feature.name}
          </code>
          {lockReason && (
            <span className="flex items-center gap-1.5 text-xs font-medium wrap-anywhere text-muted-foreground">
              <Lock className="size-3 shrink-0" />
              {lockReason}
            </span>
          )}
        </FieldContent>
        <Switch
          id={id}
          checked={isSelected}
          onCheckedChange={onToggle}
          disabled={isLocked}
          readOnly={isSubmitting}
        />
      </Field>
    </FieldLabel>
  );
}

function FeatureBadge({
  label,
  variant,
  icon: Icon,
}: {
  label: string;
  variant: "warning" | "destructive";
  icon: typeof Crown;
}) {
  return (
    <Hint label={label}>
      <Badge variant={variant} className="px-1" role="img" aria-label={label}>
        <Icon />
      </Badge>
    </Hint>
  );
}

export default FeaturesPicker;
