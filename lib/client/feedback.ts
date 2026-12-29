import type { APIError } from "@/lib/client/api.ts";

// Converte um erro de requisição no objeto de feedback do StatusMessage.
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
