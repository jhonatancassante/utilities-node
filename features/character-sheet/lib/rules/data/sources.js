// Origem do conteúdo de cada catálogo. Hoje tudo vem do Livro Base; o campo
// existe para identificar conteúdo de suplementos quando eles forem incluídos.
export const SOURCE_BASE_BOOK = "livro-base";

export const bookSources = Object.freeze({
  [SOURCE_BASE_BOOK]: Object.freeze({
    id: SOURCE_BASE_BOOK,
    name: "Livro Base",
  }),
});

export function getSourceName(sourceId) {
  return bookSources[sourceId]?.name || "";
}
