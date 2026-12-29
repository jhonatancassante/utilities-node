// Origem do conteúdo de cada catálogo. Cada livro é uma fonte: o Livro Base e
// os suplementos. Entradas sem `source` são tratadas como do Livro Base.
// `as const` impede que `source: SOURCE_X` vire `string` dentro dos catálogos.
export const SOURCE_BASE_BOOK = "livro-base" as const;
export const SOURCE_THREATS_OF_ARTON = "ameacas-de-arton" as const;
export const SOURCE_ATLAS_OF_ARTON = "atlas-de-arton" as const;
export const SOURCE_GODS_OF_ARTON = "deuses-de-arton" as const;
export const SOURCE_HEROES_OF_ARTON = "herois-de-arton" as const;
export const SOURCE_MINOR_GODS = "deuses-menores" as const;

export type SourceId =
  | typeof SOURCE_BASE_BOOK
  | typeof SOURCE_THREATS_OF_ARTON
  | typeof SOURCE_ATLAS_OF_ARTON
  | typeof SOURCE_GODS_OF_ARTON
  | typeof SOURCE_HEROES_OF_ARTON
  | typeof SOURCE_MINOR_GODS;

type BookSource = { id: SourceId; name: string };

export const bookSources: Readonly<Record<SourceId, BookSource>> =
  Object.freeze({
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

export const allSourceIds: readonly string[] = Object.freeze(
  Object.keys(bookSources),
);

export function getSourceName(sourceId: string) {
  const sources: Record<string, BookSource> = bookSources;

  return sources[sourceId]?.name || "";
}

// Filtro por livro: `enabledSources` é a lista de fontes liberadas. Sem lista
// (ou com entrada sem fonte), tudo é liberado, e o que já foi escolhido nunca
// some das opções (`keepId`).
export function isSourceEnabled(
  sourceId: string | undefined,
  enabledSources?: readonly string[] | null,
) {
  if (!Array.isArray(enabledSources)) {
    return true;
  }

  return enabledSources.includes(sourceId ?? SOURCE_BASE_BOOK);
}

export function filterBySource<Entry extends { id: string; source?: string }>(
  entries: readonly Entry[],
  enabledSources?: readonly string[] | null,
  keepIds: readonly string[] = [],
): readonly Entry[] {
  if (!Array.isArray(enabledSources)) {
    return entries;
  }

  return entries.filter(
    (entry) =>
      keepIds.includes(entry.id) ||
      isSourceEnabled(entry.source, enabledSources),
  );
}
