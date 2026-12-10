// Origem do conteúdo de cada catálogo. Cada livro é uma fonte: o Livro Base e
// os suplementos. Entradas sem `source` são tratadas como do Livro Base.
export const SOURCE_BASE_BOOK = "livro-base";
export const SOURCE_THREATS_OF_ARTON = "ameacas-de-arton";
export const SOURCE_ATLAS_OF_ARTON = "atlas-de-arton";
export const SOURCE_GODS_OF_ARTON = "deuses-de-arton";
export const SOURCE_HEROES_OF_ARTON = "herois-de-arton";
export const SOURCE_MINOR_GODS = "deuses-menores";

export const bookSources = Object.freeze({
  [SOURCE_BASE_BOOK]: Object.freeze({
    id: SOURCE_BASE_BOOK,
    name: "Livro Base",
  }),
  [SOURCE_THREATS_OF_ARTON]: Object.freeze({
    id: SOURCE_THREATS_OF_ARTON,
    name: "Ameaças de Arton",
  }),
  [SOURCE_ATLAS_OF_ARTON]: Object.freeze({
    id: SOURCE_ATLAS_OF_ARTON,
    name: "Atlas de Arton",
  }),
  [SOURCE_GODS_OF_ARTON]: Object.freeze({
    id: SOURCE_GODS_OF_ARTON,
    name: "Deuses de Arton",
  }),
  [SOURCE_HEROES_OF_ARTON]: Object.freeze({
    id: SOURCE_HEROES_OF_ARTON,
    name: "Heróis de Arton",
  }),
  [SOURCE_MINOR_GODS]: Object.freeze({
    id: SOURCE_MINOR_GODS,
    name: "Deuses Menores",
  }),
});

export const allSourceIds = Object.freeze(Object.keys(bookSources));

export function getSourceName(sourceId) {
  return bookSources[sourceId]?.name || "";
}

// Filtro por livro: `enabledSources` é a lista de fontes liberadas. Sem lista
// (ou com entrada sem fonte), tudo é liberado, e o que já foi escolhido nunca
// some das opções (`keepId`).
export function isSourceEnabled(sourceId, enabledSources) {
  if (!Array.isArray(enabledSources)) {
    return true;
  }

  return enabledSources.includes(sourceId ?? SOURCE_BASE_BOOK);
}

export function filterBySource(entries, enabledSources, keepIds = []) {
  if (!Array.isArray(enabledSources)) {
    return entries;
  }

  return entries.filter(
    (entry) =>
      keepIds.includes(entry.id) ||
      isSourceEnabled(entry.source, enabledSources),
  );
}
