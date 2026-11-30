// lib/client/usage.js
// Registro anônimo de uso. Envia apenas o tipo e o código da ferramenta, no
// máximo uma vez por aba/sessão do navegador, e respeita "Do Not Track".
import requestAPI from "@/lib/client/api.js";

export const USAGE_EVENTS_PATH = "/api/v1/usage/events";

function markAsTracked(key) {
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

export function trackUsage(kind, slug) {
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
