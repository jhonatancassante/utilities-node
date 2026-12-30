"use client";

import { useRef, useState } from "react";
import useSWR from "swr";
import { Pen, Plus, Tag, Trash2 } from "lucide-react";

import AccessFallback from "@/components/AccessFallback";
import AdminShell from "@/components/AdminShell";
import ConfirmDialog from "@/components/ConfirmDialog";
import Hint from "@/components/Hint";
import RoleDialog, { type RoleValues } from "@/components/RoleDialog";
import SearchField from "@/components/SearchField";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Empty, EmptyDescription } from "@/components/ui/empty";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemTitle,
} from "@/components/ui/item";
import { Skeleton } from "@/components/ui/skeleton";
import { DEFAULT_LEVEL, SYSTEM_ROLE_IDS } from "@/configs/features.ts";
import useAccessGate, { adminSectionCheck } from "@/hooks/use-access-gate.ts";
import requestAPI, { type RoleItem } from "@/lib/client/api.ts";
import { showError, showSuccess } from "@/lib/client/feedback.ts";
import { normalizeSearchText } from "@/lib/shared/search-text.ts";
import { outranks } from "@/models/authorization.ts";

const ROLES_PATH = "/api/v1/admin/roles";

function AdminRolesPage() {
  const access = useAccessGate({ checks: [adminSectionCheck("roles")] });
  const { refreshUser } = access;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [searchTerm, setSearchTerm] = useState("");
  // O perfil de acesso em edição; null: perfil de acesso novo; undefined: diálogo fechado.
  const [editingRole, setEditingRole] = useState<RoleItem | null>();
  const [deleteCandidate, setDeleteCandidate] = useState<RoleItem | null>(null);

  const { data, error, isLoading, mutate } = useSWR(
    access.state === "allowed" ? ROLES_PATH : null,
    (path: string) => requestAPI<RoleItem[]>(path),
    {
      revalidateOnFocus: false,
      shouldRetryOnError: false,
      onError: showError,
    },
  );

  if (access.state !== "allowed") {
    return <AccessFallback access={access} />;
  }

  const { user } = access;
  const canCreate =
    user.features.includes("create:role") && outranks(user, DEFAULT_LEVEL);
  const canUpdate = user.features.includes("update:role");
  const canDelete = user.features.includes("delete:role");

  // Depois de um erro, os perfis de acesso que ficaram são da consulta anterior.
  const roles = error ? [] : (data ?? []);
  const term = normalizeSearchText(searchTerm).trim();
  const visibleRoles = roles.filter((role) =>
    normalizeSearchText(
      [role.name, role.description, ...role.features].join(" "),
    ).includes(term),
  );

  // O perfil de acesso alterado pode ser o de quem está logado.
  async function reload() {
    await Promise.all([mutate(), refreshUser()]);
  }

  async function handleSave(values: RoleValues) {
    await requestAPI(
      editingRole ? `${ROLES_PATH}/${editingRole.id}` : ROLES_PATH,
      {
        method: editingRole ? "PATCH" : "POST",
        body: JSON.stringify(values),
      },
    );
    setEditingRole(undefined);
    showSuccess(
      editingRole
        ? "Perfil de acesso atualizado com sucesso."
        : "Perfil de acesso cadastrado com sucesso.",
    );
    await reload();
  }

  async function handleDelete({ id }: RoleItem) {
    try {
      await requestAPI(`${ROLES_PATH}/${id}`, { method: "DELETE" });
      showSuccess("Perfil de acesso excluído com sucesso.");
      await reload();
      // O botão some com o perfil: sem isto, o foco voltaria ao começo da página.
      headingRef.current?.focus({ preventScroll: true });
    } catch (requestError) {
      showError(requestError);
    }
  }

  return (
    <AdminShell
      icon={Tag}
      title="Gerenciar perfis de acesso"
      intro="Um perfil de acesso é um conjunto de features. Ao mudar um perfil de acesso, a mudança vale na hora para todos os usuários que o possuem. O nível diz em quem a pessoa pode mexer: só em contas e perfis de acesso de nível menor que o dela."
    >
      <div className="mb-7 flex items-end gap-4 max-md:flex-col max-md:items-stretch">
        <SearchField
          label="Pesquisar perfis de acesso"
          placeholder="Nome, descrição ou feature"
          value={searchTerm}
          onChange={setSearchTerm}
        />
        {canCreate && (
          <Button onClick={() => setEditingRole(null)}>
            <Plus />
            Novo perfil de acesso
          </Button>
        )}
      </div>

      <section aria-labelledby="roles-heading">
        <div className="mb-3 flex items-center gap-4">
          <h2
            ref={headingRef}
            id="roles-heading"
            tabIndex={-1}
            className="text-lg"
          >
            Perfis de acesso cadastrados
          </h2>
          <span className="text-sm text-muted-foreground" role="status">
            {isLoading
              ? "Carregando..."
              : !error &&
                `${visibleRoles.length} de ${roles.length} ${roles.length === 1 ? "perfil" : "perfis"} de acesso`}
          </span>
        </div>

        {isLoading && (
          <div className="grid gap-3">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
        )}

        {!isLoading && visibleRoles.length === 0 && (
          <Empty className="border">
            <EmptyDescription>
              {error
                ? "Não foi possível carregar os perfis de acesso."
                : roles.length === 0
                  ? "Nenhum perfil de acesso cadastrado. Crie o primeiro para dar um conjunto de features de uma vez."
                  : "Nenhum perfil de acesso corresponde à pesquisa."}
            </EmptyDescription>
          </Empty>
        )}

        <ItemGroup className="gap-3" hidden={visibleRoles.length === 0}>
          {visibleRoles.map((role) => {
            const canChange =
              !SYSTEM_ROLE_IDS.includes(role.id) && outranks(user, role.level);
            return (
              <RoleCard
                key={role.id}
                role={role}
                onEdit={
                  canUpdate && canChange
                    ? () => setEditingRole(role)
                    : undefined
                }
                onDelete={
                  canDelete && canChange
                    ? () => setDeleteCandidate(role)
                    : undefined
                }
              />
            );
          })}
        </ItemGroup>
      </section>

      {editingRole !== undefined && (
        <RoleDialog
          role={editingRole}
          currentUser={user}
          onSubmit={handleSave}
          onClose={() => setEditingRole(undefined)}
        />
      )}

      {deleteCandidate && (
        <ConfirmDialog
          open
          onOpenChange={() => setDeleteCandidate(null)}
          title={`Excluir o perfil de acesso ${deleteCandidate.name}?`}
          confirmLabel="Excluir perfil de acesso"
          destructive
          onConfirm={() => handleDelete(deleteCandidate)}
        >
          {deleteCandidate.users_count > 0
            ? `${deleteCandidate.users_count === 1 ? "1 usuário ficará sem perfil de acesso e perderá" : `${deleteCandidate.users_count} usuários ficarão sem perfil de acesso e perderão`} as features que vêm só dele. As avulsas continuam.`
            : "Nenhum usuário tem este perfil de acesso."}
        </ConfirmDialog>
      )}
    </AdminShell>
  );
}

function RoleCard({
  role,
  onEdit,
  onDelete,
}: {
  role: RoleItem;
  onEdit?: () => void;
  onDelete?: () => void;
}) {
  return (
    <Item variant="outline" role="listitem" className="items-start">
      <ItemContent className="min-w-0 wrap-anywhere">
        <ItemTitle className="flex-wrap">
          <h3 className="text-base">{role.name}</h3>
          <Badge variant="secondary">Nível {role.level}</Badge>
          {SYSTEM_ROLE_IDS.includes(role.id) && (
            <Hint label="Este perfil de acesso só muda por migration">
              <Badge variant="outline" tabIndex={0}>
                Do sistema
              </Badge>
            </Hint>
          )}
        </ItemTitle>
        <ItemDescription className="line-clamp-none">
          {role.description}
        </ItemDescription>
        <p className="text-xs text-muted-foreground">
          {role.users_count} {role.users_count === 1 ? "usuário" : "usuários"}{" "}
          com este perfil de acesso.
          {role.can_edit_same_level &&
            " Edita os dados básicos de contas do mesmo nível."}
        </p>
      </ItemContent>

      <ItemActions>
        {onEdit && (
          <Hint label="Alterar perfil de acesso">
            <Button
              variant="outline"
              size="icon-sm"
              aria-label={`Alterar perfil de acesso ${role.name}`}
              onClick={onEdit}
            >
              <Pen />
            </Button>
          </Hint>
        )}
        {onDelete && (
          <Hint label="Excluir perfil de acesso">
            <Button
              variant="destructive"
              size="icon-sm"
              aria-label={`Excluir perfil de acesso ${role.name}`}
              onClick={onDelete}
            >
              <Trash2 />
            </Button>
          </Hint>
        )}
      </ItemActions>

      <ItemFooter>
        {role.features.length > 0 ? (
          <Collapsible className="w-full">
            <CollapsibleTrigger
              render={<Button variant="link" size="sm" className="px-0" />}
            >
              Ver {role.features.length} feature(s)
              <span className="sr-only"> do perfil de acesso {role.name}</span>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <ul className="flex flex-wrap gap-1.5 pt-2">
                {role.features.map((name) => (
                  <li key={name}>
                    <Badge variant="secondary" className="font-mono">
                      {name}
                    </Badge>
                  </li>
                ))}
              </ul>
            </CollapsibleContent>
          </Collapsible>
        ) : (
          <p className="text-xs text-muted-foreground">
            Este perfil de acesso ainda não dá nenhuma feature.
          </p>
        )}
      </ItemFooter>
    </Item>
  );
}

export default AdminRolesPage;
