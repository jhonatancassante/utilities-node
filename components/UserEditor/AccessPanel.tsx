"use client";

// components/UserEditor/AccessPanel.tsx
// Banimento e suspensão da conta.
import { useRef, useState } from "react";
import { Ban, Clock, LockOpen } from "lucide-react";

import BusyButton from "@/components/BusyButton";
import ConfirmDialog from "@/components/ConfirmDialog";
import { Button } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from "@/components/ui/item";
import { isSuspended } from "@/lib/client/account.ts";
import type { ManagedUser } from "@/lib/client/api.ts";
import { showError, showSuccess } from "@/lib/client/feedback.ts";
import { formatDateTime } from "@/lib/client/format.ts";
import SuspensionDialog from "./SuspensionDialog.tsx";

type AccessPanelProps = {
  user: ManagedUser;
  isOwnAccount: boolean;
  onSave: (path: string, method: string, body?: object) => Promise<void>;
};

function AccessPanel({ user, isOwnAccount, onSave }: AccessPanelProps) {
  const suspensionTitleRef = useRef<HTMLDivElement>(null);
  const [isConfirmingBan, setIsConfirmingBan] = useState(false);
  const [isSuspending, setIsSuspending] = useState(false);
  // O endereço do pedido em andamento.
  const [savingPath, setSavingPath] = useState("");
  const isSaving = savingPath !== "";
  const isBanned = Boolean(user.banned_at);
  const suspended = isSuspended(user);

  async function save(path: string, method: string, message: string) {
    setSavingPath(path);

    try {
      await onSave(path, method);
      showSuccess(message);
      // O botão some com a suspensão: sem isto, o foco voltaria ao começo da página.
      if (path === "/timeout") {
        suspensionTitleRef.current?.focus();
      }
    } catch (error) {
      showError(error);
    } finally {
      setSavingPath("");
    }
  }

  const buttonProps = {
    size: "sm",
    disabled: isOwnAccount || isSaving,
    focusableWhenDisabled: isSaving,
  } as const;

  return (
    <>
      <ItemGroup className="gap-3">
        <Item variant="outline" role="listitem">
          <ItemContent>
            <ItemTitle>Banimento</ItemTitle>
            <ItemDescription className="line-clamp-none">
              {isBanned
                ? "A conta está banida e não entra no site."
                : "Encerra as sessões abertas e bloqueia a conta até ela ser desbanida."}
            </ItemDescription>
          </ItemContent>
          <ItemActions>
            {isBanned ? (
              <BusyButton
                variant="outline"
                {...buttonProps}
                icon={LockOpen}
                isBusy={savingPath === "/ban"}
                busyLabel="Desbanindo..."
                onClick={() =>
                  save("/ban", "DELETE", "Usuário desbanido com sucesso.")
                }
              >
                Desbanir usuário
              </BusyButton>
            ) : (
              <BusyButton
                variant="destructive"
                {...buttonProps}
                icon={Ban}
                isBusy={savingPath === "/ban"}
                busyLabel="Banindo..."
                onClick={() => setIsConfirmingBan(true)}
              >
                Banir usuário
              </BusyButton>
            )}
          </ItemActions>
        </Item>

        <Item variant="outline" role="listitem">
          <ItemContent>
            <ItemTitle ref={suspensionTitleRef} tabIndex={-1}>
              Suspensão
            </ItemTitle>
            <ItemDescription className="line-clamp-none">
              {suspended
                ? `Acesso suspenso até ${formatDateTime(user.timeout_until)}.${isBanned ? " A conta também está banida: a suspensão pode ser removida, mas o banimento continua ativo." : ""}`
                : "Bloqueia a conta por um tempo ou até uma data."}
            </ItemDescription>
          </ItemContent>
          <ItemActions className="flex-wrap">
            {suspended && (
              <BusyButton
                variant="outline"
                {...buttonProps}
                icon={LockOpen}
                isBusy={savingPath === "/timeout"}
                busyLabel="Removendo..."
                onClick={() =>
                  save(
                    "/timeout",
                    "DELETE",
                    "Suspensão removida. O usuário poderá entrar novamente, mas precisará fazer login.",
                  )
                }
              >
                Remover suspensão
              </BusyButton>
            )}
            <Button
              variant="outline"
              {...buttonProps}
              disabled={buttonProps.disabled || isBanned}
              onClick={() => setIsSuspending(true)}
            >
              <Clock />
              {suspended ? "Mudar prazo" : "Suspender"}
            </Button>
          </ItemActions>
        </Item>
      </ItemGroup>

      {isOwnAccount && (
        <p className="mt-3 text-xs text-muted-foreground">
          Não é permitido banir ou suspender a própria conta administrativa.
        </p>
      )}

      <ConfirmDialog
        open={isConfirmingBan}
        onOpenChange={setIsConfirmingBan}
        title={`Banir ${user.username}?`}
        confirmLabel="Banir usuário"
        destructive
        onConfirm={() => save("/ban", "POST", "Usuário banido com sucesso.")}
      >
        As sessões abertas são encerradas e a conta não entra mais no site até
        ser desbanida.
      </ConfirmDialog>

      {isSuspending && (
        <SuspensionDialog
          username={user.username}
          onSubmit={async (timeoutUntil) => {
            await onSave("/timeout", "POST", { timeout_until: timeoutUntil });
            showSuccess(
              "Suspensão aplicada com sucesso. As sessões anteriores foram encerradas.",
            );
          }}
          onClose={() => setIsSuspending(false)}
        />
      )}
    </>
  );
}

export default AccessPanel;
