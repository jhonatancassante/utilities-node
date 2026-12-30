"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Pen, UserCog } from "lucide-react";

import AccessFallback from "@/components/AccessFallback";
import AdminShell from "@/components/AdminShell";
import DataTable from "@/components/DataTable";
import Hint from "@/components/Hint";
import SearchField from "@/components/SearchField";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import UserAvatar from "@/components/UserAvatar";
import UserEditor from "@/components/UserEditor";
import useAccessGate, {
  adminFallbackPath,
  adminSectionCheck,
} from "@/hooks/use-access-gate.ts";
import usePagedRecords from "@/hooks/use-paged-records.ts";
import { getAccountStatus } from "@/lib/client/account.ts";
import requestAPI, { type ManagedUser } from "@/lib/client/api.ts";
import { createColumns } from "@/lib/client/data-table.ts";
import { showError } from "@/lib/client/feedback.ts";
import { formatDate } from "@/lib/client/format.ts";
import { hasAdminSectionAccess } from "@/models/authorization.ts";

const USERS_PATH = "/api/v1/admin/users";

const column = createColumns<ManagedUser>();

function getRoleName(user: ManagedUser) {
  return user.role?.name ?? "—";
}

function StatusBadge({ user }: { user: ManagedUser }) {
  const { label, variant } = getAccountStatus(user);
  return <Badge variant={variant}>{label}</Badge>;
}

function getColumns(openUser: (username: string) => void) {
  return column.columns([
    column.accessor("username", {
      header: "Usuário",
      enableSorting: false,
      // Diz de quem é a linha.
      enableHiding: false,
      // Ocupa a sobra da linha; o que não cabe ganha reticências.
      meta: { className: "w-full max-w-0 min-w-51" },
      cell: ({ row: { original: user }, table }) => (
        <div className="flex items-center gap-3">
          <UserAvatar user={user} />
          <div className="grid min-w-0 *:truncate">
            <span className="font-medium">{user.username}</span>
            <span title={user.name}>{user.name}</span>
            <span className="text-xs text-muted-foreground" title={user.email}>
              {user.email}
            </span>
            {/* No celular, no lugar das colunas, que não cabem ao lado. */}
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs md:hidden">
              {table.getColumn("status")?.getIsVisible() && (
                <StatusBadge user={user} />
              )}
              {table.getColumn("role")?.getIsVisible() && (
                <span className="truncate">{getRoleName(user)}</span>
              )}
            </div>
          </div>
        </div>
      ),
    }),
    column.accessor(getRoleName, {
      id: "role",
      header: "Perfil de acesso",
      enableSorting: false,
      meta: { className: "max-w-50 truncate max-md:hidden" },
    }),
    column.accessor((user) => getAccountStatus(user).label, {
      id: "status",
      header: "Situação",
      enableSorting: false,
      meta: { className: "max-md:hidden" },
      cell: ({ row }) => <StatusBadge user={row.original} />,
    }),
    column.accessor("created_at", {
      header: "Criada em",
      enableSorting: false,
      cell: ({ row }) => formatDate(row.original.created_at),
    }),
    column.display({
      id: "actions",
      cell: ({ row: { original: user } }) => (
        <Hint label="Abrir conta">
          <Button
            id={`open-${user.id}`}
            variant="ghost"
            size="icon-sm"
            aria-label={`Abrir a conta de ${user.username}`}
            onClick={() => openUser(user.username)}
          >
            <Pen />
          </Button>
        </Hint>
      ),
    }),
  ]);
}

function AdminUsersPage({ username }: { username?: string | string[] }) {
  const router = useRouter();
  const access = useAccessGate({ checks: [adminSectionCheck("users")] });
  const isAllowed = access.state === "allowed";
  // `username`: a conta que outra tela pediu para abrir (ver Auditoria).
  const requestedUsername = typeof username === "string" ? username : "";
  const [selectedUser, setSelectedUser] = useState<ManagedUser | null>(null);
  const lastRequested = useRef("");
  const searchRef = useRef<HTMLInputElement>(null);

  const table = usePagedRecords<ManagedUser>(
    USERS_PATH,
    { search: requestedUsername },
    { enabled: isAllowed },
  );
  const columns = useMemo(() => getColumns(openUser), []);

  // A lista pode estar velha: o painel abre com os dados de agora.
  async function openUser(name: string) {
    lastRequested.current = name;

    try {
      const user = await requestAPI<ManagedUser>(
        `${USERS_PATH}/${encodeURIComponent(name)}`,
      );

      // Em dois cliques seguidos, vale o último.
      if (lastRequested.current === name) {
        setSelectedUser(user);
      }
    } catch (error) {
      showError(error);
    }
  }

  useEffect(() => {
    if (requestedUsername && isAllowed) {
      openUser(requestedUsername);
    }
  }, [requestedUsername, isAllowed]);

  if (access.state !== "allowed") {
    return <AccessFallback access={access} />;
  }

  const { user: currentUser, setUser } = access;

  async function handleUserUpdated(updatedUser: ManagedUser) {
    if (updatedUser.id === currentUser.id) {
      await setUser(updatedUser);

      // Quem tirou de si o acesso a esta tela sai dela.
      if (!hasAdminSectionAccess(updatedUser, "users")) {
        router.replace(adminFallbackPath(updatedUser));
        return;
      }
    }

    // Enquanto salvava, o painel pode ter sido fechado ou aberto em outra conta.
    setSelectedUser((current) =>
      current?.id === updatedUser.id ? updatedUser : current,
    );
    // Sem esperar: até a lista chegar, o formulário já liberado perderia o que se digitasse.
    table.reload();
  }

  return (
    <AdminShell
      icon={UserCog}
      title="Gerenciar usuários"
      intro="Veja todas as contas cadastradas e filtre por nome, nome de usuário ou e-mail para consultar e alterar os dados e as permissões de uma conta."
    >
      <DataTable
        title="Usuários"
        columns={columns}
        server={table}
        emptyMessage={`Nenhum usuário encontrado para “${table.filters.search!.trim()}”.`}
        filters={
          <SearchField
            ref={searchRef}
            label="Filtrar usuários"
            placeholder="Nome, nome de usuário ou e-mail"
            value={table.filters.search!}
            onChange={(value) => table.setFilter("search", value)}
          />
        }
      />

      {selectedUser && (
        <UserEditor
          key={selectedUser.id}
          user={selectedUser}
          currentUser={currentUser}
          onUpdated={handleUserUpdated}
          onClose={() => setSelectedUser(null)}
          // Aberto pelo endereço, ou com a conta já fora da lista, não há botão para voltar.
          finalFocus={() =>
            document.getElementById(`open-${selectedUser.id}`) ??
            searchRef.current
          }
        />
      )}
    </AdminShell>
  );
}

export default AdminUsersPage;
