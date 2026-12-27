import { useEffect, useMemo, useState } from "react";
import useSWR from "swr";

import AdminBackButton from "@/components/AdminBackButton";
import AccessFallback from "@/components/AccessFallback";
import AppHead from "@/components/AppHead";
import Button from "@/components/Button";
import Layout from "@/components/Layout";
import Modal from "@/components/Modal";
import RoleForm from "@/components/RoleForm";
import StatusMessage from "@/components/StatusMessage";
import useAccessGate, { adminSectionCheck } from "@/hooks/use-access-gate.js";
import { SYSTEM_ROLE_IDS } from "@/configs/features.js";
import requestAPI from "@/lib/client/api.js";
import { feedbackFromError } from "@/lib/client/feedback.js";
import { normalizeSearchText } from "@/lib/shared/search-text.js";
import shared from "@/styles/shared.module.css";
import styles from "./index.module.css";

const ROLES_PATH = "/api/v1/admin/roles";

function AdminRolesPage() {
  const access = useAccessGate({ checks: [adminSectionCheck("roles")] });
  const { user, refreshUser } = access;
  const [searchTerm, setSearchTerm] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  // null: formulário fechado; {}: perfil de acesso novo; um perfil de acesso: edição.
  const [editingRole, setEditingRole] = useState(null);
  const [deleteCandidate, setDeleteCandidate] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const { data, error, isLoading, mutate } = useSWR(
    access.state === "allowed" ? ROLES_PATH : null,
    requestAPI,
    { revalidateOnFocus: false, shouldRetryOnError: false },
  );
  const roles = useMemo(() => data ?? [], [data]);
  const loadError = useMemo(
    () => (error ? feedbackFromError(error) : null),
    [error],
  );
  const shownFeedback = feedback ?? loadError;

  const visibleRoles = useMemo(() => {
    const term = normalizeSearchText(searchTerm).trim();
    return roles.filter((role) =>
      normalizeSearchText(
        [role.name, role.description, ...role.features].join(" "),
      ).includes(term),
    );
  }, [roles, searchTerm]);

  useEffect(() => {
    if (feedback?.type !== "success") {
      return undefined;
    }

    const timeoutId = setTimeout(() => setFeedback(null), 10000);
    return () => clearTimeout(timeoutId);
  }, [feedback]);

  if (access.state !== "allowed") {
    return (
      <AccessFallback title="Gerenciar perfis de acesso" access={access} />
    );
  }

  const canCreate = user.features.includes("create:role");
  const canUpdate = user.features.includes("update:role");
  const canDelete = user.features.includes("delete:role");

  // O perfil de acesso alterado pode ser o de quem está logado.
  async function reload(message) {
    setFeedback({ type: "success", message });
    await Promise.all([mutate(), refreshUser()]);
  }

  async function handleSave(values) {
    setIsSaving(true);
    setFeedback(null);

    try {
      await requestAPI(
        editingRole.id ? `${ROLES_PATH}/${editingRole.id}` : ROLES_PATH,
        {
          method: editingRole.id ? "PATCH" : "POST",
          body: JSON.stringify(values),
        },
      );
    } catch (requestError) {
      return requestError;
    } finally {
      setIsSaving(false);
    }

    setEditingRole(null);
    await reload(
      editingRole.id
        ? "Perfil de acesso atualizado com sucesso."
        : "Perfil de acesso cadastrado com sucesso.",
    );
  }

  async function confirmDelete() {
    const { id } = deleteCandidate;
    setDeleteCandidate(null);
    setFeedback(null);

    try {
      await requestAPI(`${ROLES_PATH}/${id}`, { method: "DELETE" });
    } catch (requestError) {
      setFeedback(feedbackFromError(requestError));
      return;
    }
    await reload("Perfil de acesso excluído com sucesso.");
  }

  return (
    <>
      <AppHead
        title="Gerenciar perfis de acesso"
        description="Monte conjuntos de features para dar de uma vez a cada usuário."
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
                <i className="fas fa-user-tag"></i>
              </div>
              <span className={shared.badge}>ADMINISTRAÇÃO</span>
              <h1>Gerenciar perfis de acesso</h1>
              <p className={styles.description}>
                Um perfil de acesso é um conjunto de features. Ao mudar um
                perfil de acesso, a mudança vale na hora para todos os usuários
                que o possuem.
              </p>
            </header>

            <div className={styles.toolbar}>
              <div className={styles.searchField}>
                <label className={shared.label} htmlFor="role-search">
                  Pesquisar perfis de acesso
                </label>
                <input
                  className={shared.input}
                  id="role-search"
                  type="search"
                  placeholder="Nome, descrição ou feature"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                />
              </div>
              {canCreate && (
                <Button
                  type="button"
                  icon="fa-plus"
                  onClick={() => {
                    setFeedback(null);
                    setEditingRole({});
                  }}
                >
                  Novo perfil de acesso
                </Button>
              )}
            </div>

            {shownFeedback && (
              <StatusMessage
                type={shownFeedback.type}
                name={shownFeedback.name}
                action={shownFeedback.action}
                resetKey={shownFeedback}
              >
                {shownFeedback.message}
              </StatusMessage>
            )}

            {editingRole && (
              <Modal
                title={
                  editingRole.id
                    ? "Editar perfil de acesso"
                    : "Novo perfil de acesso"
                }
                onClose={() => {
                  if (!isSaving) {
                    setEditingRole(null);
                  }
                }}
                wide
              >
                <RoleForm
                  role={editingRole}
                  onSubmit={handleSave}
                  onCancel={() => setEditingRole(null)}
                  isSaving={isSaving}
                />
              </Modal>
            )}

            {deleteCandidate && (
              <Modal
                title="Confirmar exclusão"
                onClose={() => setDeleteCandidate(null)}
              >
                <p className={styles.confirmText}>
                  Deseja realmente excluir o perfil de acesso{" "}
                  <strong>{deleteCandidate.name}</strong>?{" "}
                  {deleteCandidate.users_count > 0
                    ? `${deleteCandidate.users_count} usuário(s) ficarão sem perfil de acesso e perderão as features que vêm só dele. As avulsas continuam.`
                    : "Nenhum usuário tem este perfil de acesso."}
                </p>
                <div className={styles.formActions}>
                  <Button
                    type="button"
                    variant="danger"
                    icon="fa-trash-alt"
                    onClick={confirmDelete}
                  >
                    Excluir perfil de acesso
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

            {!error && (
              <section
                className={styles.results}
                aria-labelledby="roles-heading"
              >
                <div className={styles.sectionHeading}>
                  <h2 id="roles-heading">Perfis de acesso cadastrados</h2>
                  <span role="status">
                    {isLoading
                      ? "Carregando..."
                      : `${visibleRoles.length} de ${roles.length} perfil(is) de acesso`}
                  </span>
                </div>

                {!isLoading && visibleRoles.length === 0 && (
                  <p className={styles.emptyState}>
                    {roles.length === 0
                      ? "Nenhum perfil de acesso cadastrado. Crie o primeiro para dar um conjunto de features de uma vez."
                      : "Nenhum perfil de acesso corresponde à pesquisa."}
                  </p>
                )}

                <ul className={styles.roleList}>
                  {visibleRoles.map((role) => {
                    const isSystemRole = SYSTEM_ROLE_IDS.includes(role.id);
                    return (
                      <li className={styles.roleItem} key={role.id}>
                        <div className={styles.roleDetails}>
                          <h3>{role.name}</h3>
                          <p>{role.description}</p>
                          <p className={styles.roleCount}>
                            {role.users_count} usuário(s) com este perfil de
                            acesso
                            {isSystemRole &&
                              ". Perfil do sistema, muda só por migration."}
                          </p>
                          {role.features.length > 0 ? (
                            <ul
                              className={styles.roleFeatures}
                              aria-label={`Features do perfil de acesso ${role.name}`}
                            >
                              {role.features.map((name) => (
                                <li key={name}>
                                  <code>{name}</code>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p>
                              Este perfil de acesso ainda não dá nenhuma
                              feature.
                            </p>
                          )}
                        </div>

                        <div className={styles.actions}>
                          {canUpdate && !isSystemRole && (
                            <button
                              type="button"
                              className={styles.iconButton}
                              title="Alterar perfil de acesso"
                              aria-label={`Alterar perfil de acesso ${role.name}`}
                              onClick={() => {
                                setFeedback(null);
                                setEditingRole(role);
                              }}
                            >
                              <i className="fas fa-pen" aria-hidden="true"></i>
                            </button>
                          )}
                          {canDelete && !isSystemRole && (
                            <button
                              type="button"
                              className={`${styles.iconButton} ${styles.deleteButton}`}
                              title="Excluir perfil de acesso"
                              aria-label={`Excluir perfil de acesso ${role.name}`}
                              onClick={() => setDeleteCandidate(role)}
                            >
                              <i
                                className="fas fa-trash-alt"
                                aria-hidden="true"
                              ></i>
                            </button>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}
          </section>
        </main>
      </Layout>
    </>
  );
}

export default AdminRolesPage;
