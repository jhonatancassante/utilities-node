import type { CurrentUser } from "@/lib/client/api.ts";

export const REMEMBERED_USER_KEY = "remembered-user";

// O que as telas precisam para abrir antes de o servidor responder. Fica no
// navegador, então o e-mail e os demais dados da conta ficam de fora.
export type RememberedUser = Pick<
  CurrentUser,
  "id" | "username" | "features" | "role" | "privileged_features"
>;

export function rememberUser(user: RememberedUser | null) {
  try {
    if (user) {
      const { id, username, features, role, privileged_features } = user;
      window.localStorage.setItem(
        REMEMBERED_USER_KEY,
        JSON.stringify({ id, username, features, role, privileged_features }),
      );
    } else {
      window.localStorage.removeItem(REMEMBERED_USER_KEY);
    }
  } catch {
    // Sem o `localStorage`, a tela só espera a resposta do servidor.
  }
}

// O texto pode ter sido alterado no navegador. Fora do formato, não vale.
export function parseRememberedUser(
  text: string | null,
): RememberedUser | null {
  try {
    const user = JSON.parse(text ?? "null");
    return typeof user?.id === "string" &&
      typeof user.username === "string" &&
      Array.isArray(user.features) &&
      Array.isArray(user.privileged_features) &&
      typeof user.role === "object"
      ? user
      : null;
  } catch {
    return null;
  }
}
