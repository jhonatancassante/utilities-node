import { useCallback, useEffect, useMemo, useState } from "react";

import AdminBackButton from "@/components/AdminBackButton";
import AccessFallback from "@/components/AccessFallback";
import AppHead from "@/components/AppHead";
import Button from "@/components/Button";
import CheckboxField from "@/components/CheckboxField";
import FeatureForm from "@/components/FeatureForm";
import Layout from "@/components/Layout";
import StatusMessage from "@/components/StatusMessage";
import Modal from "@/components/Modal";
import useAccessGate, { adminSectionCheck } from "@/hooks/use-access-gate.js";
import { feedbackFromError } from "@/lib/client/feedback.js";
import requestAPI from "@/lib/client/api.js";
import { hasAdminSectionAccess } from "@/models/authorization.js";
import shared from "@/styles/shared.module.css";
import styles from "./index.module.css";

function AdminFeaturesPage() {
  const access = useAccessGate({
    checks: [adminSectionCheck("features")],
  });
  const { user, isLoading } = access;
  const [features, setFeatures] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [privilegedOnly, setPrivilegedOnly] = useState(false);
  const [protectedOnly, setProtectedOnly] = useState(false);
  const [isLoadingFeatures, setIsLoadingFeatures] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [creating, setCreating] = useState(false);
  const [editingFeature, setEditingFeature] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [deleteCandidate, setDeleteCandidate] = useState(null);

  const canCreate = user?.features?.includes("create:feature") ?? false;
  const canUpdate = user?.features?.includes("update:feature") ?? false;
  const canDelete = user?.features?.includes("delete:feature") ?? false;
  const hasFeaturesAccess =
    !isLoading && Boolean(user) && hasAdminSectionAccess(user, "features");

  const loadFeatures = useCallback(async ({ showFeedback = true } = {}) => {
    setIsLoadingFeatures(true);
    try {
      const loadedFeatures = await requestAPI("/api/v1/admin/features");
      setFeatures(loadedFeatures);
      return true;
    } catch (requestError) {
      if (showFeedback) {
        setFeedback((current) => ({
          id: (current?.id ?? 0) + 1,
          ...feedbackFromError(requestError),
        }));
      }
      return false;
    } finally {
      setIsLoadingFeatures(false);
    }
  }, []);

  useEffect(() => {
    if (!hasFeaturesAccess) {
      return undefined;
    }

    let active = true;

    async function fetchInitialFeatures() {
      setIsLoadingFeatures(true);
      try {
        const loadedFeatures = await requestAPI("/api/v1/admin/features");
        if (!active) {
          return;
        }
        setFeatures(loadedFeatures);
      } catch (requestError) {
        if (!active) {
          return;
        }
        setFeedback((current) => ({
          id: (current?.id ?? 0) + 1,
          ...feedbackFromError(requestError),
        }));
      } finally {
        if (active) {
          setIsLoadingFeatures(false);
        }
      }
    }

    fetchInitialFeatures();

    return () => {
      active = false;
    };
  }, [hasFeaturesAccess]);

  useEffect(() => {
    if (feedback?.type !== "success") {
      return undefined;
    }

    const timeoutId = setTimeout(() => {
      setFeedback((currentFeedback) =>
        currentFeedback?.type === "success" ? null : currentFeedback,
      );
    }, 10000);

    return () => clearTimeout(timeoutId);
  }, [feedback]);

  const groupedFeatures = useMemo(() => {
    const term = searchTerm.trim().toLocaleLowerCase("pt-BR");
    const filteredFeatures = features.filter((feature) => {
      if (privilegedOnly && !feature.is_privileged) {
        return false;
      }
      if (protectedOnly && !feature.is_protected) {
        return false;
      }
      if (!term) {
        return true;
      }

      return [
        feature.name,
        feature.label,
        feature.group_name,
        feature.description,
      ].some((value) => value.toLocaleLowerCase("pt-BR").includes(term));
    });

    return filteredFeatures.reduce((groups, feature) => {
      if (!Object.hasOwn(groups, feature.group_name)) {
        groups[feature.group_name] = [];
      }
      groups[feature.group_name].push(feature);
      return groups;
    }, Object.create(null));
  }, [features, searchTerm, privilegedOnly, protectedOnly]);

  const sortedGroups = Object.keys(groupedFeatures).sort((a, b) =>
    a.localeCompare(b, "pt-BR"),
  );
  const visibleFeatureCount = sortedGroups.reduce(
    (total, group) => total + groupedFeatures[group].length,
    0,
  );

  async function handleSaveFeature(featureValues, featureId) {
    setIsSaving(true);
    setFeedback(null);

    try {
      await requestAPI(
        featureId
          ? `/api/v1/admin/features/${encodeURIComponent(featureId)}`
          : "/api/v1/admin/features",
        {
          method: featureId ? "PATCH" : "POST",
          body: JSON.stringify(featureValues),
        },
      );

      setCreating(false);
      setEditingFeature(null);
      const refreshed = await loadFeatures({ showFeedback: false });

      setFeedback({
        type: refreshed ? "success" : "error",
        message: refreshed
          ? featureId
            ? "Feature atualizada com sucesso."
            : "Feature cadastrada com sucesso."
          : "A alteração foi salva, mas não foi possível atualizar a listagem.",
      });
    } catch (requestError) {
      return requestError;
    } finally {
      setIsSaving(false);
    }
  }

  async function confirmDeleteFeature() {
    const feature = deleteCandidate;
    if (!feature) {
      return;
    }
    setDeleteCandidate(null);
    setFeedback(null);
    try {
      await requestAPI(
        "/api/v1/admin/features/" + encodeURIComponent(feature.id),
        { method: "DELETE" },
      );
      const refreshed = await loadFeatures({ showFeedback: false });
      setFeedback({
        type: refreshed ? "success" : "error",
        message: refreshed
          ? "Feature excluída com sucesso."
          : "A feature foi excluída, mas não foi possível atualizar a listagem.",
      });
    } catch (requestError) {
      setFeedback(feedbackFromError(requestError));
    }
  }

  function handleStartCreate() {
    setEditingFeature(null);
    setCreating(true);
    setFeedback(null);
  }

  function handleStartEdit(feature) {
    setCreating(false);
    setEditingFeature(feature);
    setFeedback(null);
  }

  if (access.state !== "allowed") {
    return <AccessFallback title="Gerenciar features" access={access} />;
  }

  return (
    <>
      <AppHead
        title="Gerenciar features"
        description="Consulte e gerencie as permissões disponíveis no sistema."
      />
      <Layout>
        <main
          id="conteudo"
          tabIndex={-1}
          className={`${shared.container} ${shared.containerUltraWide}`}
        >
          <section
            className={`${shared.card} ${shared.cardUltraWide} ${styles.card}`}
          >
            <AdminBackButton />

            <header className={styles.pageHeader}>
              <div className={shared.icon} aria-hidden="true">
                <i className="fas fa-key"></i>
              </div>
              <span className={shared.badge}>ADMINISTRAÇÃO</span>
              <h1>Gerenciar features</h1>
              <p className={styles.description}>
                Consulte as permissões do sistema, pesquise por nome ou grupo e
                gerencie as features de acordo com suas permissões.
              </p>
            </header>

            <div className={styles.toolbar}>
              <div className={styles.searchField}>
                <label className={shared.label} htmlFor="feature-search">
                  Pesquisar features
                </label>
                <input
                  className={shared.input}
                  id="feature-search"
                  type="search"
                  placeholder="Nome, título, grupo ou descrição"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                />
                <div className={styles.searchFilters}>
                  <CheckboxField
                    variant="inline"
                    checked={privilegedOnly}
                    onChange={(event) =>
                      setPrivilegedOnly(event.target.checked)
                    }
                  >
                    Privilegiadas
                  </CheckboxField>
                  <CheckboxField
                    variant="inline"
                    checked={protectedOnly}
                    onChange={(event) => setProtectedOnly(event.target.checked)}
                  >
                    Protegidas
                  </CheckboxField>
                </div>
              </div>
              {canCreate && (
                <Button
                  type="button"
                  icon="fa-plus"
                  onClick={handleStartCreate}
                  disabled={isSaving}
                >
                  Nova feature
                </Button>
              )}
            </div>

            {feedback && (
              <StatusMessage
                type={feedback.type}
                name={feedback.name}
                action={feedback.action}
                resetKey={feedback}
              >
                {feedback.message}
              </StatusMessage>
            )}

            {(creating || editingFeature) && (
              <Modal
                title={creating ? "Nova feature" : "Editar feature"}
                onClose={() => {
                  if (!isSaving) {
                    setCreating(false);
                    setEditingFeature(null);
                  }
                }}
                wide
              >
                <FeatureForm
                  key={creating ? "new-feature" : editingFeature.id}
                  feature={editingFeature}
                  onSubmit={(values) =>
                    handleSaveFeature(
                      values,
                      editingFeature ? editingFeature.id : null,
                    )
                  }
                  onCancel={() => {
                    setCreating(false);
                    setEditingFeature(null);
                  }}
                  isSaving={isSaving}
                  title={creating ? "Nova feature" : "Editar feature"}
                />
              </Modal>
            )}

            {deleteCandidate && (
              <Modal
                title="Confirmar exclusão"
                onClose={() => setDeleteCandidate(null)}
              >
                <p className={styles.confirmText}>
                  Deseja realmente excluir a feature{" "}
                  <strong>{deleteCandidate.name}</strong>? Essa ação não poderá
                  ser desfeita pela interface.
                </p>
                <div className={styles.formActions}>
                  <Button
                    type="button"
                    variant="danger"
                    icon="fa-trash-alt"
                    onClick={confirmDeleteFeature}
                  >
                    Excluir feature
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    icon="fa-times"
                    onClick={() => setDeleteCandidate(null)}
                  >
                    Cancelar
                  </Button>
                </div>
              </Modal>
            )}

            <section
              className={styles.results}
              aria-label="Features cadastradas"
            >
              <div className={styles.sectionHeading}>
                <h2>Features cadastradas</h2>
                <span>
                  {isLoadingFeatures
                    ? "Carregando..."
                    : `${visibleFeatureCount} de ${features.length} feature(s)`}
                </span>
              </div>

              {isLoadingFeatures ? (
                <p className={styles.emptyState}>Carregando features...</p>
              ) : visibleFeatureCount === 0 ? (
                <p className={styles.emptyState}>
                  {features.length === 0
                    ? "Nenhuma feature cadastrada."
                    : "Nenhuma feature corresponde à pesquisa."}
                </p>
              ) : (
                <div className={styles.groups}>
                  {sortedGroups.map((group) => (
                    <section className={styles.featureGroup} key={group}>
                      <h3>{group}</h3>
                      <ul className={styles.featureList}>
                        {groupedFeatures[group]
                          .sort((a, b) =>
                            a.label.localeCompare(b.label, "pt-BR"),
                          )
                          .map((feature) => (
                            <li className={styles.featureItem} key={feature.id}>
                              <div className={styles.featureDetails}>
                                <div className={styles.featureHeading}>
                                  <strong>{feature.label}</strong>
                                  <div className={styles.badges}>
                                    {feature.is_privileged && (
                                      <span
                                        className={`${styles.badgeIcon} ${styles.privilegedBadge}`}
                                        title="Feature privilegiada"
                                        role="img"
                                        aria-label="Feature privilegiada"
                                      >
                                        <i
                                          className="fas fa-crown"
                                          aria-hidden="true"
                                        ></i>
                                      </span>
                                    )}
                                    {!feature.is_self_removable && (
                                      <span
                                        className={`${styles.badgeIcon} ${styles.nonRemovableBadge}`}
                                        title="Não pode ser removida pelo próprio usuário"
                                        role="img"
                                        aria-label="Não pode ser removida pelo próprio usuário"
                                      >
                                        <i
                                          className="fas fa-ban"
                                          aria-hidden="true"
                                        ></i>
                                      </span>
                                    )}
                                    {feature.is_protected && (
                                      <span
                                        className={`${styles.badgeIcon} ${styles.protectedBadge}`}
                                        title="Feature protegida"
                                        role="img"
                                        aria-label="Feature protegida"
                                      >
                                        <i
                                          className="fas fa-shield-alt"
                                          aria-hidden="true"
                                        ></i>
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <code>{feature.name}</code>
                                <p>{feature.description}</p>
                              </div>

                              <div className={styles.actions}>
                                {canUpdate && !feature.is_protected && (
                                  <button
                                    type="button"
                                    className={styles.iconButton}
                                    title="Alterar feature"
                                    aria-label={`Alterar feature ${feature.name}`}
                                    disabled={isSaving}
                                    onClick={() => handleStartEdit(feature)}
                                  >
                                    <i
                                      className="fas fa-pen"
                                      aria-hidden="true"
                                    ></i>
                                  </button>
                                )}
                                {canDelete && !feature.is_protected && (
                                  <button
                                    type="button"
                                    className={`${styles.iconButton} ${styles.deleteButton}`}
                                    title="Excluir feature"
                                    aria-label={`Excluir feature ${feature.name}`}
                                    disabled={isSaving}
                                    onClick={() => setDeleteCandidate(feature)}
                                  >
                                    <i
                                      className="fas fa-trash-alt"
                                      aria-hidden="true"
                                    ></i>
                                  </button>
                                )}
                              </div>
                            </li>
                          ))}
                      </ul>
                    </section>
                  ))}
                </div>
              )}
            </section>
          </section>
        </main>
      </Layout>
    </>
  );
}

export default AdminFeaturesPage;
