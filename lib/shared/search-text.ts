// Texto sem acentos e em minúsculas, para comparar buscas ("Ação" = "acao").
export function normalizeSearchText(text: unknown) {
  return String(text ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}
