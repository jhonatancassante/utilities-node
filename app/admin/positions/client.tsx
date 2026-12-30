"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { IdCardLanyard, Plus } from "lucide-react";
import useSWR from "swr";

import AccessFallback from "@/components/AccessFallback";
import AdminShell from "@/components/AdminShell";
import DeleteSelected from "@/components/DeleteSelected";
import FilterSelect from "@/components/FilterSelect";
import RowLink from "@/components/RowLink";
import SearchField from "@/components/SearchField";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Empty, EmptyDescription } from "@/components/ui/empty";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Skeleton } from "@/components/ui/skeleton";
import useAccessGate, { adminSectionCheck } from "@/hooks/use-access-gate.ts";
import requestAPI, { type PositionItem } from "@/lib/client/api.ts";
import { showError } from "@/lib/client/feedback.ts";
import { formatDateTime } from "@/lib/client/format.ts";
import { normalizeSearchText } from "@/lib/shared/search-text.ts";

const ORDERS = [
  { value: "name", label: "Nome" },
  { value: "updated_at", label: "Última atualização" },
];

function PositionsPage() {
  const router = useRouter();
  const access = useAccessGate({ checks: [adminSectionCheck("positions")] });
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [search, setSearch] = useState("");
  const [order, setOrder] = useState("name");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const { data, error, isLoading, mutate } = useSWR(
    access.state === "allowed" ? "/api/v1/admin/positions" : null,
    (path: string) => requestAPI<PositionItem[]>(path),
    {
      revalidateOnFocus: false,
      shouldRetryOnError: false,
      onError: showError,
    },
  );

  if (access.state !== "allowed") {
    return <AccessFallback access={access} />;
  }

  const { features } = access.user;
  const canDelete = features.includes("delete:position");

  // Depois de um erro, os cargos que ficaram são da consulta anterior.
  const positions = error ? [] : (data ?? []);
  const term = normalizeSearchText(search).trim();
  const visible = positions.filter(({ name }) =>
    normalizeSearchText(name).includes(term),
  );
  // Por nome é a ordem da API.
  if (order === "updated_at") {
    visible.sort((first, second) =>
      second.updated_at.localeCompare(first.updated_at),
    );
  }
  // Só os que aparecem: a exclusão não leva um cargo que a pesquisa escondeu.
  const visibleSelectedIds = visible
    .map(({ id }) => id)
    .filter((id) => selectedIds.includes(id));
  const selectedCount = visibleSelectedIds.length;

  function toggle(ids: string[], checked: boolean) {
    setSelectedIds((current) => [
      ...current.filter((id) => !ids.includes(id)),
      ...(checked ? ids : []),
    ]);
  }

  function handleDeleted() {
    setSelectedIds([]);
    // O botão some com a seleção: sem isto, o foco voltaria ao começo da página.
    headingRef.current?.focus({ preventScroll: true });
    mutate();
  }

  return (
    <AdminShell
      icon={IdCardLanyard}
      title="Cargos"
      intro="Consulte, cadastre, altere e exclua os cargos disponíveis para identificação funcional dos usuários."
    >
      <div className="mb-7 flex items-end gap-4 max-md:flex-col max-md:items-stretch">
        <SearchField
          label="Pesquisar cargo"
          placeholder="Digite o nome do cargo"
          value={search}
          onChange={setSearch}
        />
        <div className="md:w-52">
          <FilterSelect
            label="Ordenar por"
            options={ORDERS}
            value={order}
            onChange={setOrder}
          />
        </div>
        {features.includes("create:position") && (
          <Button onClick={() => router.push("/admin/positions/new")}>
            <Plus />
            Novo cargo
          </Button>
        )}
      </div>

      <section aria-labelledby="positions-heading">
        <div className="mb-3 flex min-h-8 flex-wrap items-center gap-x-4 gap-y-2">
          {canDelete && visible.length > 0 && (
            <Checkbox
              className="ml-4"
              aria-label="Selecionar todos os cargos da lista"
              checked={selectedCount === visible.length}
              indeterminate={
                selectedCount > 0 && selectedCount < visible.length
              }
              onCheckedChange={(checked) =>
                toggle(
                  visible.map(({ id }) => id),
                  checked,
                )
              }
            />
          )}
          <h2
            ref={headingRef}
            id="positions-heading"
            tabIndex={-1}
            className="text-lg"
          >
            Cargos cadastrados
          </h2>
          {/* No celular, uma linha só para isto: o botão aparece sem empurrar a lista. */}
          <div className="flex grow items-center justify-between gap-4 max-md:min-h-11 max-md:basis-full">
            <span className="text-sm text-muted-foreground" role="status">
              {isLoading
                ? "Carregando..."
                : !error &&
                  (selectedCount > 0
                    ? `${selectedCount} selecionado(s), `
                    : "") + `${visible.length} registro(s)`}
            </span>
            {selectedCount > 0 && (
              <DeleteSelected
                ids={visibleSelectedIds}
                endpoint="/api/v1/admin/positions/bulk"
                title="Excluir cargos?"
                selection="os cargos selecionados"
                result="cargo(s) excluído(s)"
                onDeleted={handleDeleted}
              />
            )}
          </div>
        </div>

        {isLoading && (
          <div className="grid gap-3">
            <Skeleton className="h-19 max-xs:h-24.5" />
            <Skeleton className="h-19 max-xs:h-24.5" />
            <Skeleton className="h-19 max-xs:h-24.5" />
          </div>
        )}

        {!isLoading && visible.length === 0 && (
          <Empty className="border" role="status">
            <EmptyDescription>
              {error
                ? "Não foi possível carregar os cargos."
                : positions.length === 0
                  ? "Nenhum cargo cadastrado."
                  : "Nenhum cargo corresponde à pesquisa."}
            </EmptyDescription>
          </Empty>
        )}

        <ItemGroup className="gap-3" hidden={visible.length === 0}>
          {visible.map(({ id, name, updated_at }) => (
            <Item
              key={id}
              variant="outline"
              role="listitem"
              className="flex-nowrap"
            >
              {canDelete && (
                <ItemMedia>
                  <Checkbox
                    aria-label={`Selecionar o cargo ${name}`}
                    checked={selectedIds.includes(id)}
                    onCheckedChange={(checked) => toggle([id], checked)}
                  />
                </ItemMedia>
              )}
              <ItemContent className="min-w-0 wrap-anywhere">
                <ItemTitle className="line-clamp-none">
                  <h3 className="text-base">{name}</h3>
                </ItemTitle>
                <ItemDescription>
                  Atualizado em {formatDateTime(updated_at)}
                </ItemDescription>
              </ItemContent>
              <ItemActions>
                <RowLink
                  href={`/admin/positions/${id}`}
                  name={`o cargo ${name}`}
                  editable={features.includes("update:position")}
                />
              </ItemActions>
            </Item>
          ))}
        </ItemGroup>
      </section>
    </AdminShell>
  );
}

export default PositionsPage;
