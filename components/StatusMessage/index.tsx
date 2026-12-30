"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { CircleAlert } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  showErrorDialog,
  showToast,
  type Feedback,
} from "@/lib/client/feedback.ts";

type StatusMessageProps = {
  // "critical": sempre em diálogo; "inline-error": fixo na página.
  type?: Feedback["type"] | "inline-error" | "critical";
  children?: ReactNode;
  action?: string;
  // Com nome, o erro veio da API e abre em diálogo.
  name?: string;
  // Muda quando a mesma mensagem precisa aparecer de novo.
  resetKey?: string | object | null;
};

// Aviso das telas ainda não convertidas. As telas novas chamam `showError` e
// `showSuccess`, de lib/client/feedback.ts, ou usam `ui/alert`.
function StatusMessage({
  type = "info",
  children,
  action,
  name,
  resetKey,
}: StatusMessageProps) {
  const isDialog = Boolean(name) || type === "critical";
  const isInline = !isDialog && type === "inline-error";
  const shownKey = useRef<unknown>(null);
  const closeActions = useRef<(() => void)[]>([]);

  useEffect(() => {
    if (isInline || !children) {
      // Mensagem limpa: a mesma mensagem pode aparecer de novo depois.
      shownKey.current = null;
      return;
    }

    const messageKey = resetKey ?? children;
    if (messageKey === shownKey.current) {
      return;
    }
    shownKey.current = messageKey;

    closeActions.current.push(
      isDialog
        ? showErrorDialog({ message: children, action })
        : showToast(type as Feedback["type"], children, action),
    );
  }, [action, children, isDialog, isInline, resetKey, type]);

  // O aviso é desta tela: some junto com ela.
  useEffect(
    () => () => {
      shownKey.current = null;
      closeActions.current.splice(0).forEach((close) => close());
    },
    [],
  );

  if (!isInline) {
    return null;
  }

  return (
    <Alert variant="destructive">
      <CircleAlert />
      <AlertTitle className="wrap-anywhere">{children}</AlertTitle>
      {action && <AlertDescription>{action}</AlertDescription>}
    </Alert>
  );
}

export default StatusMessage;
