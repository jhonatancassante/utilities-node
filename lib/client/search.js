// lib/client/search.js
// Comparação de texto para filtros e buscas: sem acento e sem diferença entre
// maiúsculas e minúsculas ("Ação" encontra "acao").

export function normalizeSearchText(text) {
  return String(text ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

// Verdadeiro quando `query` (já normalizada ou não) aparece em algum dos
// campos. Uma busca vazia aceita tudo.
export function matchesSearch(fields, query) {
  const normalizedQuery = normalizeSearchText(query).trim();

  if (!normalizedQuery) {
    return true;
  }

  return normalizeSearchText(fields.filter(Boolean).join(" ")).includes(
    normalizedQuery,
  );
}

// Itens de um catálogo (ferramentas, aplicações...) cujos campos de busca
// contêm o termo. `getFields(item)` devolve os textos em que procurar.
export function filterBySearch(items, query, getFields) {
  return items.filter((item) => matchesSearch(getFields(item), query));
}
