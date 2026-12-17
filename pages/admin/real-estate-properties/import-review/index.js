import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import AccessFallback from "@/components/AccessFallback";
import AppHead from "@/components/AppHead";
import AdminBackButton from "@/components/AdminBackButton";
import DataTable from "@/components/DataTable";
import Button from "@/components/Button";
import Layout from "@/components/Layout";
import StatusMessage from "@/components/StatusMessage";
import useAccessGate, { adminSectionCheck } from "@/hooks/use-access-gate.js";
import getGroupingIssues from "@/lib/client/real-estate-property-grouping.js";
import { getNextSortState, sortRecords } from "@/lib/client/sort-records.js";
import {
  getRealEstatePropertyImportDraft,
  saveRealEstatePropertyImportDraft,
} from "@/lib/client/real-estate-property-import-draft.js";
import shared from "@/styles/shared.module.css";
import styles from "./index.module.css";

function RealEstatePropertyGroupingReviewPage() {
  const router = useRouter();
  const access = useAccessGate({
    checks: [adminSectionCheck("real-estate-properties")],
  });
  const [records, setRecords] = useState([]);
  const [isLoadingDraft, setIsLoadingDraft] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [sortState, setSortState] = useState(null);
  const [sortAnnouncement, setSortAnnouncement] = useState("");

  function handleSort(key, label) {
    const nextSortState = getNextSortState(sortState, key);
    setSortState(nextSortState);
    setSortAnnouncement(
      nextSortState
        ? "Ordenado por " +
            label +
            ", ordem " +
            (nextSortState.direction === "asc" ? "crescente." : "decrescente.")
        : "Ordenação removida. A ordem original foi restaurada.",
    );
  }

  useEffect(() => {
    let active = true;
    getRealEstatePropertyImportDraft()
      .then((draft) => {
        if (!active) {
          return;
        }
        if (!draft) {
          setLoadError(
            "A prévia da importação não foi encontrada. Volte à página de imóveis e leia o CSV novamente.",
          );
          return;
        }
        setRecords(draft);
      })
      .catch(() => {
        if (active) {
          setLoadError("Não foi possível recuperar os dados do arquivo CSV.");
        }
      })
      .finally(() => {
        if (active) {
          setIsLoadingDraft(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const groups = useMemo(() => getGroupingIssues(records), [records]);

  function updateGrouping(physicalPropertyId, grouping) {
    setRecords((current) =>
      current.map((record) =>
        record.physical_property_id === physicalPropertyId
          ? { ...record, grouping }
          : record,
      ),
    );
  }

  async function handleSave() {
    setIsSaving(true);
    setLoadError("");
    try {
      await saveRealEstatePropertyImportDraft(records);
      await router.push("/admin/real-estate-properties");
    } catch {
      setLoadError("Não foi possível salvar as correções no navegador.");
    } finally {
      setIsSaving(false);
    }
  }

  if (access.state !== "allowed") {
    return <AccessFallback title="Revisar englobamento" access={access} />;
  }

  return (
    <>
      <AppHead
        title="Revisar englobamento"
        description="Confira e corrija as classificações de englobamento dos imóveis antes da importação."
      />
      <Layout>
        <main
          id="conteudo"
          tabIndex={-1}
          className={shared.container + " " + shared.containerUltraWide}
        >
          <section
            className={
              shared.card + " " + shared.cardUltraWide + " " + styles.card
            }
          >
            <AdminBackButton />
            <header className={styles.header}>
              <span className={shared.badge}>IMPORTAÇÃO DE IMÓVEIS</span>
              <h1>Revisar englobamento</h1>
              <p>
                Confira os cadastros agrupados por CTM e ajuste a classificação
                de englobamento. As alterações serão aplicadas somente à prévia
                do CSV, antes do envio ao banco de dados.
              </p>
            </header>
            {loadError && (
              <div className={styles.feedback}>
                <StatusMessage type="inline-error">{loadError}</StatusMessage>
              </div>
            )}
            {isLoadingDraft ? (
              <p className={styles.empty}>Carregando dados da importação...</p>
            ) : records.length === 0 ? (
              <p className={styles.empty}>
                Nenhum registro disponível para revisão.
              </p>
            ) : groups.length === 0 ? (
              <div className={styles.success}>
                <strong>
                  Nenhuma inconsistência de englobamento encontrada.
                </strong>
                <p>Você pode salvar e retornar à importação.</p>
              </div>
            ) : (
              <>
                <div className={styles.summary}>
                  <strong>{groups.length} CTM(s) com inconsistências</strong>
                  <span>
                    {groups.reduce(
                      (total, group) => total + group.properties.length,
                      0,
                    )}{" "}
                    cadastro(s) para revisar
                  </span>
                </div>
                {groups.map((group) => (
                  <section className={styles.group} key={group.ctm}>
                    <header className={styles.groupHeader}>
                      <div>
                        <h2>CTM {group.properties[0].ctm}</h2>
                        <span>
                          {group.properties.length} cadastro(s) no arquivo
                        </span>
                      </div>
                    </header>
                    <ul className={styles.issueList}>
                      {group.issues.map((issue) => (
                        <li key={issue}>{issue}</li>
                      ))}
                    </ul>
                    <DataTable
                      records={sortRecords(group.properties, sortState)}
                      columns={[
                        { key: "physical_property_id", label: "ID físico" },
                        {
                          key: "physical_registration",
                          label: "Cadastro do imóvel",
                        },
                        { key: "ctm", label: "CTM" },
                        { key: "ctm_count", label: "CTM Count" },
                        {
                          key: "grouping",
                          label: "Englobamento",
                          render: (record) => (
                            <select
                              className={shared.input}
                              value={record.grouping}
                              onChange={(event) =>
                                updateGrouping(
                                  record.physical_property_id,
                                  event.target.value,
                                )
                              }
                              aria-label={
                                "Englobamento do cadastro " +
                                record.physical_registration
                              }
                            >
                              <option value="I">I — Individual</option>
                              <option value="P">P — Principal</option>
                              <option value="A">A — Agregado</option>
                            </select>
                          ),
                        },
                      ]}
                      getRowKey={(record) => record.physical_property_id}
                      sort={{
                        sortState,
                        handleSort,
                        sortAnnouncement:
                          group.ctm === groups[0]?.ctm ? sortAnnouncement : "",
                      }}
                      caption={"Cadastros do CTM " + group.ctm}
                    />
                  </section>
                ))}
              </>
            )}
            <footer className={styles.actions}>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/admin/real-estate-properties")}
                disabled={isSaving}
              >
                Voltar sem salvar
              </Button>
              <Button
                type="button"
                onClick={handleSave}
                disabled={isSaving || isLoadingDraft || Boolean(loadError)}
              >
                {isSaving ? "Salvando..." : "Salvar correções"}
              </Button>
            </footer>
            <p className={styles.note}>
              A revisão é opcional. Mesmo que ainda existam inconsistências, a
              importação continuará disponível na página anterior.
            </p>
          </section>
        </main>
      </Layout>
    </>
  );
}

export default RealEstatePropertyGroupingReviewPage;
