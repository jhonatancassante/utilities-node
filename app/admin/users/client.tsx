"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

import AdminBackButton from "@/components/AdminBackButton";
import AccessFallback from "@/components/AccessFallback";
import Layout from "@/components/Layout";
import Pagination from "@/components/Pagination";
import StatusMessage from "@/components/StatusMessage";
import UserEditor from "@/components/UserEditor";
import useAccessGate, { adminSectionCheck } from "@/hooks/use-access-gate.ts";
import usePagedRecords from "@/hooks/use-paged-records.ts";
import { type Feedback, feedbackFromError } from "@/lib/client/feedback.ts";
import requestAPI, { type ManagedUser } from "@/lib/client/api.ts";
import {
  canEditUserBasics,
  canManageUser,
  hasAdminAccess,
  hasAdminSectionAccess,
} from "@/models/authorization.ts";
import shared from "@/styles/shared.module.css";
import styles from "./page.module.css";

const SUCCESS_MESSAGE_IN_MILLISECONDS = 10 * 1000; // 10 segundos

function AdminUsersPage({ username }: { username?: string | string[] }) {
  const router = useRouter();
  const access = useAccessGate({
    checks: [adminSectionCheck("users")],
  });
  const { user, setUser } = access;
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUser, setSelectedUser] = useState<ManagedUser | null>(null);
  const [feedback, setFeedback] = useState<(Feedback & { id?: number }) | null>(
    null,
  );
  const canListUsers = Boolean(user) && hasAdminSectionAccess(user, "users");

  const table = usePagedRecords<ManagedUser>(
    "/api/v1/admin/users",
    { search: searchTerm },
    { enabled: canListUsers },
  );
  const { records: users, pagination } = table;
  const shownFeedback =
    feedback ?? (table.error ? feedbackFromError(table.error) : null);

  useEffect(() => {
    if (feedback?.type !== "success") {
      return undefined;
    }

    const timeoutId = setTimeout(() => {
      setFeedback((currentFeedback) =>
        currentFeedback?.type === "success" ? null : currentFeedback,
      );
    }, SUCCESS_MESSAGE_IN_MILLISECONDS);

    return () => clearTimeout(timeoutId);
  }, [feedback]);

  function handleFilterChange(event: React.ChangeEvent<HTMLInputElement>) {
    setSearchTerm(event.target.value);
    pagination.resetPage();
  }

  async function handleSelectUser(username: string) {
    setFeedback(null);

    try {
      const foundUser = await requestAPI<ManagedUser>(
        `/api/v1/admin/users/${encodeURIComponent(username)}`,
      );
      setSelectedUser(foundUser);
    } catch (requestError) {
      setFeedback((current) => ({
        id: (current?.id ?? 0) + 1,
        ...feedbackFromError(requestError),
      }));
    }
  }

  useEffect(() => {
    if (typeof username !== "string" || !canListUsers) {
      return undefined;
    }

    let active = true;

    setSearchTerm(username);

    requestAPI<ManagedUser>(
      `/api/v1/admin/users/${encodeURIComponent(username)}`,
    )
      .then((foundUser) => {
        if (active) {
          setSelectedUser(foundUser);
        }
      })
      .catch((requestError) => {
        if (!active) {
          return;
        }

        setFeedback(feedbackFromError(requestError));
      });

    return () => {
      active = false;
    };
  }, [username, canListUsers]);

  async function handleBanStatusChanged(
    updatedUser: ManagedUser,
    successMessage?: string,
  ) {
    setSelectedUser(updatedUser);
    table.reload();
    setFeedback({
      type: "success",
      message:
        successMessage ||
        (updatedUser.banned_at
          ? "Usuário banido com sucesso."
          : "Usuário desbanido com sucesso."),
    });
  }

  async function handleUserUpdated(updatedUser: ManagedUser) {
    setSelectedUser(null);
    setFeedback(null);

    try {
      if (updatedUser.id === user!.id) {
        setUser(updatedUser);

        if (!hasAdminSectionAccess(updatedUser, "users")) {
          router.replace(hasAdminAccess(updatedUser) ? "/admin" : "/profile");
          return;
        }
      }

      await table.reload();
      setFeedback({
        type: "success",
        message: "Alterações salvas e lista de usuários atualizada.",
      });
    } catch (requestError) {
      setFeedback(feedbackFromError(requestError));
    }
  }

  if (access.state !== "allowed") {
    return <AccessFallback access={access} />;
  }

  function canManage(featureName: string) {
    return (
      user!.features.includes(featureName) &&
      canManageUser(user!, selectedUser!)
    );
  }

  return (
    <Layout>
      <main
        id="content"
        tabIndex={-1}
        className={`${shared.container} ${shared.containerUltraWide}`}
      >
        <section
          className={`${shared.card} ${shared.cardUltraWide} ${styles.card}`}
        >
          <AdminBackButton />

          <header className={styles.pageHeader}>
            <div className={shared.icon} aria-hidden="true">
              <i className="fas fa-users-cog"></i>
            </div>
            <span className={shared.badge}>ADMINISTRAÇÃO</span>
            <h1>Gerenciar usuários</h1>
            <p className={styles.description}>
              Veja todas as contas cadastradas e filtre por nome, nome de
              usuário ou e-mail para consultar e alterar os dados e as
              permissões de uma conta.
            </p>
          </header>

          <form
            className={styles.searchForm}
            onSubmit={(event) => event.preventDefault()}
          >
            <label className={shared.label} htmlFor="user-search">
              Filtrar usuários
            </label>
            <div className={styles.searchControls}>
              <input
                className={shared.input}
                id="user-search"
                type="search"
                placeholder="Nome, nome de usuário ou e-mail"
                value={searchTerm}
                onChange={handleFilterChange}
                autoComplete="off"
              />
            </div>
            <small className={styles.hint}>
              A lista é filtrada enquanto você digita, sem diferenciar
              maiúsculas, minúsculas e acentos.
            </small>
          </form>

          {shownFeedback && (
            <StatusMessage
              type={shownFeedback.type}
              name={shownFeedback.name}
              action={shownFeedback.action}
              resetKey={feedback ?? table.error}
            >
              {shownFeedback.message}
            </StatusMessage>
          )}

          {table.isLoading && <p role="status">Carregando usuários...</p>}

          {!table.isLoading && !table.error && (
            <section className={styles.results} aria-label="Lista de usuários">
              <div className={styles.sectionHeading}>
                <h2>Usuários</h2>
                <span role="status">{table.total} usuário(s)</span>
              </div>
              {users.length === 0 && (
                <p className={styles.hint}>
                  Nenhum usuário encontrado para “{searchTerm.trim()}”.
                </p>
              )}
              <ul className={styles.userList}>
                {users.map((result) => (
                  <li key={result.id}>
                    <button
                      type="button"
                      className={`${styles.userResult} ${
                        selectedUser?.id === result.id
                          ? styles.userResultActive
                          : ""
                      }`}
                      onClick={() => handleSelectUser(result.username)}
                    >
                      <span className={styles.userAvatar} aria-hidden="true">
                        {result.profile_photo_url ? (
                          <Image
                            src={result.profile_photo_url}
                            alt=""
                            width={40}
                            height={40}
                            unoptimized
                          />
                        ) : (
                          result.username.slice(0, 2).toUpperCase()
                        )}
                      </span>
                      <span className={styles.userIdentity}>
                        <span className={styles.userIdentityHeading}>
                          <strong>{result.username}</strong>
                          <span
                            className={`${styles.userStatusBadge} ${
                              result.banned_at
                                ? styles.userStatusBanned
                                : result.timeout_until &&
                                    new Date(result.timeout_until) > new Date()
                                  ? styles.userStatusTimeout
                                  : styles.userStatusActive
                            }`}
                          >
                            {result.banned_at
                              ? "Banido"
                              : result.timeout_until &&
                                  new Date(result.timeout_until) > new Date()
                                ? "Suspenso"
                                : "Ativo"}
                          </span>
                          {result.role && (
                            <span className={styles.userRole}>
                              <i
                                className="fas fa-user-tag"
                                aria-hidden="true"
                              ></i>
                              {result.role.name}
                            </span>
                          )}
                        </span>
                        <small>{result.email}</small>
                      </span>
                      <i
                        className="fas fa-chevron-right"
                        aria-hidden="true"
                      ></i>
                    </button>
                  </li>
                ))}
              </ul>
              {users.length > 0 && <Pagination {...pagination} />}
            </section>
          )}

          {selectedUser && (
            <UserEditor
              key={selectedUser.id}
              user={selectedUser}
              currentUser={user!}
              onUpdated={handleUserUpdated}
              onBanStatusChanged={handleBanStatusChanged}
              canManageUserStatus={canManage("update:user:status")}
              canManageUserData={
                user!.features.includes("update:user:others") &&
                canEditUserBasics(user!, selectedUser)
              }
              canManageEmailAndPosition={canManage("update:user:others")}
              canManageUserFeatures={canManage("update:user:features")}
              canManageUserRole={canManage("update:user:role")}
              onCancel={() => setSelectedUser(null)}
            />
          )}
        </section>
      </main>
    </Layout>
  );
}

export default AdminUsersPage;
