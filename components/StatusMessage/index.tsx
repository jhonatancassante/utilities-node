"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Button from "@/components/Button";
import Modal from "@/components/Modal";
import styles from "./index.module.css";

type StatusMessageProps = {
  type?:
    | "info"
    | "success"
    | "warning"
    | "error"
    | "inline-error"
    | "critical"
    | "warning-modal"
    | "confirmation";
  children?: ReactNode;
  action?: ReactNode;
  name?: string;
  // Muda quando a mesma mensagem precisa aparecer de novo.
  resetKey?: ReactNode | object;
  // Obrigatórios em "confirmation".
  onConfirm?: () => void;
  onCancel?: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
};

type Toast = {
  id: number;
  type: string;
  children: ReactNode;
  action: ReactNode;
  duration: number;
};

const TYPE_CLASS: Record<string, string | undefined> = {
  info: styles.info,
  success: styles.success,
  warning: styles.warning,
  error: styles.error,
};

const TYPE_ICON: Record<string, string> = {
  info: "fa-info-circle",
  success: "fa-check-circle",
  warning: "fa-exclamation-triangle",
  error: "fa-exclamation-circle",
};

const DISPLAY_DURATION_IN_MILLISECONDS = {
  info: 4 * 1000,
  success: 4 * 1000,
  warning: 6 * 1000,
  error: 8 * 1000,
};

function ToastNotification({
  item,
  onDismiss,
}: {
  item: Toast;
  onDismiss: (id: number) => void;
}) {
  useEffect(() => {
    const timeout = setTimeout(() => onDismiss(item.id), item.duration);
    return () => clearTimeout(timeout);
  }, [item, onDismiss]);

  return (
    <div
      className={styles.toast + " " + (TYPE_CLASS[item.type] || styles.info)}
      role={item.type === "error" ? "alert" : "status"}
    >
      <i
        className={
          "fas " + (TYPE_ICON[item.type] || TYPE_ICON.info) + " " + styles.icon
        }
        aria-hidden="true"
      ></i>
      <div className={styles.content}>
        <strong>
          {item.type === "success"
            ? "Sucesso"
            : item.type === "warning"
              ? "Atenção"
              : item.type === "error"
                ? "Erro"
                : "Informação"}
        </strong>
        <p>{item.children}</p>
        {item.action && <small>{item.action}</small>}
        <span
          className={styles.progress}
          style={{ animationDuration: `${item.duration}ms` }}
        />
      </div>
      <button
        type="button"
        className={styles.close}
        aria-label="Dispensar notificação"
        onClick={() => onDismiss(item.id)}
      >
        <i className="fas fa-times" aria-hidden="true"></i>
      </button>
    </div>
  );
}

function StatusMessage({
  type = "info",
  children,
  action,
  name,
  resetKey,
  onConfirm,
  onCancel,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
}: StatusMessageProps) {
  const messageKey = resetKey ?? children;
  const [dismissedKey, setDismissedKey] = useState<ReactNode | object>(null);
  const [toastState, setToastState] = useState<{
    items: Toast[];
    nextId: number;
  }>({
    items: [],
    nextId: 0,
  });
  const [lastToastKey, setLastToastKey] = useState<ReactNode | object>(null);
  const isToast =
    !name &&
    !["inline-error", "critical", "warning-modal", "confirmation"].includes(
      type,
    );

  if (isToast && !children && lastToastKey !== null) {
    // Mensagem limpa: a mesma mensagem pode aparecer de novo depois.
    setLastToastKey(null);
  }

  if (isToast && children && messageKey !== lastToastKey) {
    setLastToastKey(messageKey);
    // No máximo 3 na tela: a mais nova sempre entra e a mais antiga sai.
    setToastState((currentState) => ({
      items: [
        ...currentState.items.slice(-2),
        {
          id: currentState.nextId,
          type,
          children,
          action,
          duration:
            DISPLAY_DURATION_IN_MILLISECONDS[
              type as keyof typeof DISPLAY_DURATION_IN_MILLISECONDS
            ] ?? DISPLAY_DURATION_IN_MILLISECONDS.info,
        },
      ],
      nextId: currentState.nextId + 1,
    }));
  }

  const dismissToast = useCallback((id: number) => {
    setToastState((currentState) => ({
      ...currentState,
      items: currentState.items.filter((item) => item.id !== id),
    }));
  }, []);

  if (
    name ||
    type === "critical" ||
    type === "warning-modal" ||
    type === "confirmation"
  ) {
    if (!children || dismissedKey === messageKey) {
      return null;
    }

    const isWarning = ["warning-modal", "confirmation"].includes(type);
    const closeDialog = () => setDismissedKey(messageKey);

    return (
      <Modal
        title={
          <span className={isWarning ? styles.warningTitle : styles.errorTitle}>
            <i
              className={
                "fas " +
                (isWarning
                  ? "fa-exclamation-triangle"
                  : "fa-exclamation-circle")
              }
              aria-hidden="true"
            ></i>
            <span>{isWarning ? "Atenção" : "Não foi possível concluir"}</span>
          </span>
        }
        onClose={type === "confirmation" ? onCancel! : closeDialog}
        closeOnBackdrop={false}
        closeOnEscape={false}
        showCloseButton={false}
      >
        <div
          className={isWarning ? styles.warningDialog : styles.errorDialog}
          role="alert"
        >
          <p>{children}</p>
          {action && <small>{action}</small>}
        </div>
        <div className={styles.errorActions}>
          {type === "confirmation" ? (
            <>
              <Button type="button" variant="outline" onClick={onCancel}>
                {cancelLabel}
              </Button>
              <Button type="button" onClick={onConfirm}>
                {confirmLabel}
              </Button>
            </>
          ) : (
            <Button type="button" onClick={closeDialog}>
              OK
            </Button>
          )}
        </div>
      </Modal>
    );
  }

  if (type === "inline-error") {
    return (
      <div className={styles.inlineError} role="alert">
        <p>{children}</p>
        {action && <small>{action}</small>}
      </div>
    );
  }

  if (toastState.items.length === 0) {
    return null;
  }

  return (
    <div className={styles.viewport} aria-live="polite">
      <div className={styles.stack}>
        {toastState.items.map((item) => (
          <ToastNotification
            key={item.id}
            item={item}
            onDismiss={dismissToast}
          />
        ))}
      </div>
    </div>
  );
}

export default StatusMessage;
