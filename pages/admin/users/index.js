import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import Image from "next/image";

import AdminBackButton from "@/components/AdminBackButton";
import AccessFallback from "@/components/AccessFallback";
import AppHead from "@/components/AppHead";
import Layout from "@/components/Layout";
import Pagination from "@/components/Pagination";
import StatusMessage from "@/components/StatusMessage";
import UserEditor from "@/components/UserEditor";
import useAccessGate, { adminSectionCheck } from "@/hooks/use-access-gate.js";
import usePagination from "@/hooks/use-pagination.js";
import { feedbackFromError } from "@/lib/client/feedback.js";
import { matchesSearch } from "@/lib/client/search.js";
import requestAPI from "@/lib/client/api.js";
import {
  hasAdminAccess,
  hasAdminSectionAccess,
} from "@/models/authorization.js";
import shared from "@/styles/shared.module.css";
import styles from "./index.module.css";

function AdminUsersPage() {
  const router = useRouter();
  const access = useAccessGate({
    checks: [adminSectionCheck("users")],
  });
  const { user, setUser } = access;
  const [searchTerm, setSearchTerm] = useState("");
  const [allUsers, setAllUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const canListUsers = Boolean(user) && hasAdminSectionAccess(user, "users");

  const filteredUsers = useMemo(
    () =>
      allUsers.filter((listedUser) =>
        matchesSearch(
          [listedUser.username, listedUser.name, listedUser.email],
          searchTerm,
        ),
      ),
    [allUsers, searchTerm],
  );
  const pagination = usePagination(filteredUsers);

  useEffect(() => {
    if (!canListUsers) {
      return undefined;
    }

    let active = true;

    setIsLoadingList(true);
    requestAPI("/api/v1/admin/users")
      .then((users) => {
        if (active) {
          setAllUsers(users);
        }
      })
      .catch((requestError) => {
        if (active) {
          setFeedback({ id: 1, ...feedbackFromError(requestError) });
        }
      })
      .finally(() => {
        if (active) {
          setIsLoadingList(false);
        }
      });

    return () => {
      active = false;
    };
  }, [canListUsers]);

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

  function handleFilterChange(event) {
    setSearchTerm(event.target.value);
    pagination.resetPage();
  }

  async function handleSelectUser(username) {
    setFeedback(null);

    try {
      const foundUser = await requestAPI(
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
    const username = router.query.username;

    if (
      !router.isReady ||
      typeof username !== "string" ||
      !user ||
      !hasAdminSectionAccess(user, "users")
    ) {
      return undefined;
    }

    let active = true;

    setSearchTerm(username);

    requestAPI(`/api/v1/admin/users/${encodeURIComponent(username)}`)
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
  }, [router.isReady, router.query.username, user]);

  async function handleBanStatusChanged(updatedUser, successMessage) {
    setSelectedUser(updatedUser);
    setAllUsers((currentUsers) =>
      currentUsers.map((result) =>
        result.id === updatedUser.id
          ? {
              ...result,
              banned_at: updatedUser.banned_at,
              timeout_until: updatedUser.timeout_until,
            }
          : result,
      ),
    );
    setFeedback({
      type: "success",
      message:
        successMessage ||
        (updatedUser.banned_at
          ? "Usuário banido com sucesso."
          : "Usuário desbanido com sucesso."),
    });
  }

  async function handleUserUpdated(updatedUser) {
    setSelectedUser(null);
    setIsLoadingList(true);
    setFeedback(null);

    try {
      if (updatedUser.id === user.id) {
        setUser(updatedUser);

        if (!hasAdminSectionAccess(updatedUser, "users")) {
          router.replace(hasAdminAccess(updatedUser) ? "/admin" : "/perfil");
          return;
        }
      }

      const refreshedUsers = await requestAPI("/api/v1/admin/users");
      setAllUsers(refreshedUsers);
      setFeedback({
        type: "success",
        message: "Alterações salvas e lista de usuários atualizada.",
      });
    } catch (requestError) {
      setFeedback(feedbackFromError(requestError));
    } finally {
      setIsLoadingList(false);
    }
  }

  if (access.state !== "allowed") {
    return <AccessFallback title="Gerenciar usuários" access={access} />;
  }

  return (
    <>
      <AppHead
        title="Gerenciar usuários"
        description="Pesquise e gerencie contas e permissões de usuários."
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

            {isLoadingList && allUsers.length === 0 && (
              <p role="status">Carregando usuários...</p>
            )}

            {allUsers.length > 0 && (
              <section
                className={styles.results}
                aria-label="Lista de usuários"
              >
                <div className={styles.sectionHeading}>
                  <h2>Usuários</h2>
                  <span role="status">
                    {searchTerm.trim()
                      ? `${filteredUsers.length} de ${allUsers.length} usuário(s)`
                      : `${allUsers.length} usuário(s)`}
                  </span>
                </div>
                {filteredUsers.length === 0 && (
                  <p className={styles.hint}>
                    Nenhum usuário encontrado para “{searchTerm.trim()}”.
                  </p>
                )}
                <ul className={styles.userList}>
                  {pagination.visibleRecords.map((result) => (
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
                                      new Date(result.timeout_until) >
                                        new Date()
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
                {filteredUsers.length > 0 && <Pagination {...pagination} />}
              </section>
            )}

            {selectedUser && (
              <UserEditor
                key={selectedUser.id}
                user={selectedUser}
                currentUserId={user.id}
                onUpdated={handleUserUpdated}
                onBanStatusChanged={handleBanStatusChanged}
                canManageUserStatus={user.features.includes(
                  "update:user:status",
                )}
                canManageUserData={user.features.includes("update:user:others")}
                canManageUserFeatures={user.features.includes(
                  "update:user:features",
                )}
                onCancel={() => setSelectedUser(null)}
              />
            )}
          </section>
        </main>
      </Layout>
    </>
  );
}

export default AdminUsersPage;
