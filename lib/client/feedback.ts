// Avisos do site todo, mostrados por `components/Notifications`.
import { createElement, Fragment, type ReactNode } from "react";
import { AlertDialog } from "@base-ui/react/alert-dialog";

import { toast } from "@/components/ui/toast";
import type { APIError } from "@/lib/client/api.ts";

export type ErrorMessage = { message: ReactNode; action?: string };

export const errorDialog = AlertDialog.createHandle<ErrorMessage>();

// O tipo do aviso, lido pelo leitor de tela, e o tempo na tela em milissegundos.
const TOAST_TYPES = {
  info: { label: "Informação", timeout: 4000 },
  success: { label: "Sucesso", timeout: 4000 },
  warning: { label: "Atenção", timeout: 6000 },
  error: { label: "Erro", timeout: 8000 },
};

// `showToast` e `showErrorDialog` devolvem a função que fecha o que abriram.
export function showToast(
  type: keyof typeof TOAST_TYPES,
  message: ReactNode,
  action?: string,
) {
  const { label, timeout } = TOAST_TYPES[type];
  const id = toast.add({
    type,
    timeout,
    title: createElement(
      Fragment,
      null,
      createElement("span", { className: "sr-only" }, `${label}: `),
      message,
    ),
    description: action,
    priority: type === "error" ? "high" : "low",
  });

  return () => toast.close(id);
}

let shownError: ErrorMessage | null = null;

export function showErrorDialog(error: ErrorMessage) {
  shownError = error;
  errorDialog.openWithPayload(error);

  return () => {
    // O diálogo é um só: outro erro pode ter tomado o lugar deste.
    if (shownError === error && errorDialog.isOpen) {
      errorDialog.close();
    }
  };
}

export function showSuccess(message: string) {
  showToast("success", message);
}

// O erro devolvido pela API (com statusCode) abre em diálogo. A falha sem resposta
// (rede, navegador) vira um aviso que some sozinho.
export function showError(error: unknown) {
  const { message, action, statusCode } = error as APIError;

  if (statusCode) {
    showErrorDialog({ message, action });
    return;
  }

  showToast("error", message, action);
}

// Converte um erro de requisição no objeto de feedback do StatusMessage, usado nas
// telas ainda não convertidas.
// Erros devolvidos pela API (com statusCode) levam `name` e são exibidos em
// modal; falhas sem resposta (rede, navegador) viram aviso simples (toast).
export type Feedback = {
  type: "error" | "success" | "warning" | "info";
  name?: string;
  message: string;
  action?: string;
};

// `caught`: o que um `catch` recebe. Aqui só chegam objetos `Error`.
export function feedbackFromError(caught: unknown): Feedback {
  const error = caught as APIError;
  return {
    type: "error",
    name: error.statusCode ? error.name : undefined,
    message: error.message,
    action: error.action,
  };
}
