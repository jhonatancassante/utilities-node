// Comparação de texto para filtros e buscas: sem acento e sem diferença entre
// maiúsculas e minúsculas ("Ação" encontra "acao").

import { normalizeSearchText } from "@/lib/shared/search-text.ts";

export { normalizeSearchText };

// Verdadeiro quando `query` (já normalizada ou não) aparece em algum dos
// campos. Uma busca vazia aceita tudo.
export function matchesSearch(fields: unknown[], query: string) {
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
export function filterBySearch<Item>(
  items: readonly Item[],
  query: string,
  getFields: (item: Item) => unknown[],
) {
  return items.filter((item) => matchesSearch(getFields(item), query));
}
