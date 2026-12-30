"use client";

import { useRef, useState, type ComponentProps } from "react";
import { Lock, Trash2 } from "lucide-react";

import AccountForm, { type AccountChanges } from "@/components/AccountForm";
import BusyButton from "@/components/BusyButton";
import ConfirmDialog from "@/components/ConfirmDialog";
import PasswordForm, { type PasswordChange } from "@/components/PasswordForm";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import UserAvatar from "@/components/UserAvatar";
import { getAccountStatus } from "@/lib/client/account.ts";
import requestAPI, { type ManagedUser } from "@/lib/client/api.ts";
import { showError, showSuccess } from "@/lib/client/feedback.ts";
import type { RememberedUser } from "@/lib/client/remembered-user.ts";
import { canEditUserBasics, canManageUser } from "@/models/authorization.ts";
import AccessPanel from "./AccessPanel.tsx";
import PermissionsForm from "./PermissionsForm.tsx";

const EDIT_FEATURES = [
  "update:user:others",
  "update:user:features",
  "update:user:role",
  "update:user:status",
];

type UserEditorProps = {
  user: ManagedUser;
  currentUser: RememberedUser;
  onUpdated: (user: ManagedUser) => Promise<void>;
  onClose: () => void;
  // Para onde o foco vai ao fechar, quando o painel não foi aberto por um botão.
  finalFocus?: ComponentProps<typeof SheetContent>["finalFocus"];
};

// Painel de uma conta. Cada aba salva sozinha, e só aparecem as que `currentUser` pode
// usar nesta conta.
function UserEditor({
  user,
  currentUser,
  onUpdated,
  onClose,
  finalFocus,
}: UserEditorProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const isOwnAccount = user.id === currentUser.id;
  const canManage = canManageUser(currentUser, user);
  const has = (feature: string) => currentUser.features.includes(feature);
  const status = getAccountStatus(user);
  const endpoint = `/api/v1/admin/users/${encodeURIComponent(user.username)}`;

  const canEditData =
    has("update:user:others") && canEditUserBasics(currentUser, user);
  const canEditFeatures = has("update:user:features") && canManage;
  const canEditRole = has("update:user:role") && canManage;
  const canEditStatus = has("update:user:status") && canManage;

  async function save(path: string, method: string, body?: object) {
    const updatedUser = await requestAPI<ManagedUser>(`${endpoint}${path}`, {
      method,
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    await onUpdated(updatedUser);
  }

  async function handleSaveAccount(changes: AccountChanges) {
    await save("", "PATCH", changes);
    showSuccess(
      isOwnAccount && changes.email
        ? `Alterações salvas. O e-mail só muda depois que você abrir o link enviado para ${changes.email}.`
        : "Alterações salvas.",
    );
  }

  async function handleRemovePhoto() {
    await save("/photo", "DELETE");
    // O botão some com a foto: sem isto, o foco voltaria ao começo da página.
    titleRef.current?.focus();
  }

  async function handleSavePassword(change: PasswordChange) {
    await save("", "PATCH", change);
    showSuccess("Senha alterada.");
  }

  const tabs = [
    canEditData && {
      value: "account",
      label: "Dados",
      content: (
        <>
          {user.profile_photo_url && (
            <PhotoItem user={user} onRemove={handleRemovePhoto} />
          )}
          <AccountForm
            user={user}
            isOwnAccount={isOwnAccount}
            canEditEmail={canManage}
            canEditPosition={canManage}
            onSubmit={handleSaveAccount}
          />
        </>
      ),
    },
    canEditData && {
      value: "password",
      label: "Senha",
      content: (
        <PasswordForm
          isOwnAccount={isOwnAccount}
          onSubmit={handleSavePassword}
        />
      ),
    },
    (canEditRole || canEditFeatures) && {
      value: "permissions",
      label: "Permissões",
      content: (
        <PermissionsForm
          user={user}
          currentUser={currentUser}
          canEditRole={canEditRole}
          canEditFeatures={canEditFeatures}
          onSubmit={(changes) => save("", "PATCH", changes)}
        />
      ),
    },
    canEditStatus && {
      value: "access",
      label: "Acesso",
      content: (
        <AccessPanel user={user} isOwnAccount={isOwnAccount} onSave={save} />
      ),
    },
  ].filter((tab) => tab !== false);

  return (
    <Sheet
      open
      onOpenChange={(isOpen) => !isOpen && onClose()}
      // Um clique fora do painel perderia o que foi digitado.
      disablePointerDismissal
    >
      <SheetContent
        finalFocus={finalFocus}
        className="overflow-y-auto pb-6 data-[side=right]:w-full data-[side=right]:sm:max-w-2xl"
      >
        <SheetHeader className="flex-row items-center gap-3 pr-14">
          <UserAvatar user={user} className="size-12" />
          <div className="grid min-w-0 gap-1">
            <SheetTitle
              ref={titleRef}
              tabIndex={-1}
              className="flex flex-wrap items-center gap-2 wrap-anywhere"
            >
              {user.username}
              <Badge variant={status.variant}>{status.label}</Badge>
            </SheetTitle>
            <SheetDescription className="text-xs wrap-anywhere">
              {user.email}. ID: {user.id}
            </SheetDescription>
          </div>
        </SheetHeader>

        <div className="grid gap-5 px-4">
          {EDIT_FEATURES.some(has) && !canManage && (
            <Alert>
              <Lock />
              <AlertDescription>
                {canEditData
                  ? "Esta conta tem o mesmo nível que a sua: você só pode alterar o nome, o nome de usuário, a foto e a senha."
                  : "Você só pode consultar esta conta: o perfil de acesso dela tem nível igual ou superior ao seu."}
              </AlertDescription>
            </Alert>
          )}

          {tabs.length > 0 ? (
            <Tabs defaultValue={tabs[0]!.value}>
              <TabsList className="mb-4 w-full" aria-label="Seções da conta">
                {tabs.map(({ value, label }) => (
                  <TabsTrigger key={value} value={value}>
                    {label}
                  </TabsTrigger>
                ))}
              </TabsList>
              {tabs.map(({ value, content }) => (
                <TabsContent key={value} value={value} keepMounted>
                  {content}
                </TabsContent>
              ))}
            </Tabs>
          ) : (
            <p>
              <strong>Nome:</strong> {user.name}. <strong>Cargo:</strong>{" "}
              {user.position || "não informado"}.{" "}
              <strong>Perfil de acesso:</strong> {user.role?.name ?? "nenhum"}.
            </p>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function PhotoItem({
  user,
  onRemove,
}: {
  user: ManagedUser;
  onRemove: () => Promise<void>;
}) {
  const [isConfirming, setIsConfirming] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);

  async function handleRemove() {
    setIsRemoving(true);

    try {
      await onRemove();
      showSuccess("Foto de perfil removida.");
    } catch (error) {
      showError(error);
    } finally {
      setIsRemoving(false);
    }
  }

  return (
    <Item variant="outline" className="mb-5">
      <ItemMedia>
        <UserAvatar user={user} className="size-16" />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>Foto de perfil</ItemTitle>
        <ItemDescription>A imagem atual desta conta.</ItemDescription>
      </ItemContent>
      <ItemActions>
        <BusyButton
          variant="destructive"
          size="sm"
          icon={Trash2}
          isBusy={isRemoving}
          busyLabel="Removendo..."
          onClick={() => setIsConfirming(true)}
        >
          Remover foto
        </BusyButton>
      </ItemActions>
      <ConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        title="Remover a foto de perfil?"
        confirmLabel="Remover foto"
        destructive
        onConfirm={handleRemove}
      >
        Não é possível desfazer: para voltar a ter foto, {user.username} precisa
        enviar outra.
      </ConfirmDialog>
    </Item>
  );
}

export default UserEditor;
