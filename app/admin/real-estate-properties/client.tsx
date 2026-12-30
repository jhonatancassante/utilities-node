"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { House, Plus } from "lucide-react";

import AccessFallback from "@/components/AccessFallback";
import AdminShell from "@/components/AdminShell";
import DataTable from "@/components/DataTable";
import DeleteSelected from "@/components/DeleteSelected";
import FilterSelect from "@/components/FilterSelect";
import RealEstatePropertyImport from "@/components/RealEstatePropertyImport";
import RowLink from "@/components/RowLink";
import SearchField from "@/components/SearchField";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import useAccessGate, { adminSectionCheck } from "@/hooks/use-access-gate.ts";
import usePagedRecords from "@/hooks/use-paged-records.ts";
import type { RealEstatePropertyItem, RecordsPage } from "@/lib/client/api.ts";
import { createColumns } from "@/lib/client/data-table.ts";

const column = createColumns<RealEstatePropertyItem>();

function getColumns(canUpdate: boolean) {
  // Os títulos são os do arquivo CSV da importação.
  return column.columns([
    column.accessor("physical_property_id", { header: "IdFisico" }),
    column.accessor("physical_registration", { header: "InscrFisico" }),
    column.accessor("ctm", { header: "Ctm" }),
    column.accessor("ctm_count", { header: "CtmCount" }),
    column.accessor("grouping", { header: "Englobamento" }),
    column.accessor("property_block", { header: "ImovelQuadra" }),
    column.accessor("property_lots", { header: "ImovelLotes" }),
    column.accessor("land_area", { header: "AreaTerreno" }),
    column.accessor("built_area", { header: "AreaEdificada" }),
    column.accessor("property_neighborhood", { header: "ImovelBairro" }),
    column.accessor("owner_name", { header: "Proprietario" }),
    column.accessor("promissory_buyer", { header: "Compromissario" }),
    column.accessor("land_sector", { header: "SetorTerreno" }),
    column.accessor("property_street", { header: "ImovelLogradouro" }),
    column.accessor("property_number", { header: "ImovelNumero" }),
    column.accessor("property_complement", { header: "ImovelComplemento" }),
    column.accessor("construction_type", { header: "TipoConstr" }),
    column.accessor("ideal_fraction", { header: "FracaoIdeal" }),
    column.accessor("points", { header: "Pontos" }),
    column.display({
      id: "actions",
      cell: ({ row: { original: record } }) => (
        <RowLink
          href={`/admin/real-estate-properties/${record.id}`}
          name={`o imóvel ${record.physical_registration}`}
          editable={canUpdate}
        />
      ),
    }),
  ]);
}

function RealEstatePropertiesPage() {
  const router = useRouter();
  const access = useAccessGate({
    checks: [adminSectionCheck("real-estate-properties")],
  });
  const [importCount, setImportCount] = useState(0);

  const table = usePagedRecords<
    RealEstatePropertyItem,
    RecordsPage<RealEstatePropertyItem> & { years: number[] }
  >(
    "/api/v1/admin/real-estate-properties",
    { search: "", year: String(new Date().getFullYear()), annual: "true" },
    { enabled: access.state === "allowed" },
  );
  const { filters, setFilter } = table;

  const canUpdate = Boolean(
    access.user?.features.includes("update:real_estate_property"),
  );
  const columns = useMemo(() => getColumns(canUpdate), [canUpdate]);

  if (access.state !== "allowed") {
    return <AccessFallback access={access} />;
  }

  const { features } = access.user;
  const canCreate = features.includes("create:real_estate_property");
  // O ano escolhido fica na lista mesmo sem imóveis.
  const years = new Set([Number(filters.year), ...(table.data?.years ?? [])]);

  return (
    <AdminShell
      icon={House}
      title="Imóveis"
      intro="Consulte, cadastre e mantenha os dados cadastrais dos imóveis utilizados na emissão das certidões de valor venal."
    >
      {canCreate && (
        <RealEstatePropertyImport
          onImported={() => {
            setImportCount((count) => count + 1);
            table.reload();
          }}
        />
      )}

      <DataTable
        // A importação troca os imóveis: os marcados podem não existir mais.
        key={importCount}
        title="Imóveis cadastrados"
        columns={columns}
        server={table}
        emptyMessage="Nenhum imóvel encontrado."
        getRowLabel={(record) => `o imóvel ${record.physical_registration}`}
        filters={
          <>
            <SearchField
              label="Pesquisar por ID ou cadastro"
              placeholder="ID, inscrição física ou CTM"
              value={filters.search!}
              onChange={(value) => setFilter("search", value)}
            />
            <div className="w-32 shrink-0 max-md:w-full">
              <FilterSelect
                label="Ano"
                options={[...years]
                  .sort((first, second) => second - first)
                  .map((year) => ({
                    value: String(year),
                    label: String(year),
                  }))}
                value={filters.year!}
                onChange={(value) => setFilter("year", value)}
              />
            </div>
            <Field
              orientation="horizontal"
              className="h-9 w-auto shrink-0 self-end max-md:self-start"
            >
              <Switch
                id="only-updated"
                checked={filters.annual === "false"}
                onCheckedChange={(checked) =>
                  setFilter("annual", String(!checked))
                }
              />
              <FieldLabel htmlFor="only-updated">Só atualizados</FieldLabel>
            </Field>
            {canCreate && (
              <Button
                className="self-end max-md:w-full"
                onClick={() => router.push("/admin/real-estate-properties/new")}
              >
                <Plus />
                Novo imóvel
              </Button>
            )}
          </>
        }
        renderSelection={
          features.includes("delete:real_estate_property")
            ? (ids, clear, names) => (
                <DeleteSelected
                  ids={ids}
                  names={names}
                  endpoint="/api/v1/admin/real-estate-properties/bulk"
                  title="Excluir imóveis?"
                  selection="os imóveis selecionados"
                  result="imóvel(is) excluído(s)"
                  onDeleted={() => {
                    clear();
                    table.reload();
                  }}
                />
              )
            : undefined
        }
      />
    </AdminShell>
  );
}

export default RealEstatePropertiesPage;
