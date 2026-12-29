// Registro anônimo de uso. Envia apenas o tipo e o código da ferramenta, no
// máximo uma vez por aba/sessão do navegador, e respeita "Do Not Track".
import requestAPI from "@/lib/client/api.ts";

export const USAGE_EVENTS_PATH = "/api/v1/usage/events";
export const USAGE_CHARACTERS_PATH = "/api/v1/usage/characters";

function markAsTracked(key: string) {
  try {
    if (window.sessionStorage.getItem(key)) {
      return false;
    }
    window.sessionStorage.setItem(key, "1");
  } catch {
    // Sem sessionStorage (janela privada, bloqueio): registra mesmo assim.
  }
  return true;
}

export function trackUsage(kind: "tool" | "entertainment", slug: string) {
  if (typeof window === "undefined" || window.navigator?.doNotTrack === "1") {
    return;
  }

  if (!markAsTracked(`usage:${kind}:${slug}`)) {
    return;
  }

  requestAPI(USAGE_EVENTS_PATH, {
    method: "POST",
    body: JSON.stringify({ kind, slug }),
    keepalive: true,
  }).catch(() => {});
}

// Conta uma ficha de personagem criada. Diferente do acesso a uma ferramenta,
// cada ficha conta uma vez (sem o limite de um registro por sessão), mas o
// "Do Not Track" continua respeitado e nada além do aviso é enviado.
export function trackCharacterCreated() {
  if (typeof window === "undefined" || window.navigator?.doNotTrack === "1") {
    return;
  }

  requestAPI(USAGE_CHARACTERS_PATH, {
    method: "POST",
    keepalive: true,
  }).catch(() => {});
}
