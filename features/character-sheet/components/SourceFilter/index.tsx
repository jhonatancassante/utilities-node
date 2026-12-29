"use client";

import CheckboxField from "@/components/CheckboxField";
import useSourceFilter from "@/features/character-sheet/hooks/use-source-filter.ts";
import {
  SOURCE_BASE_BOOK,
  bookSources,
} from "@/features/character-sheet/lib/rules/data/sources.ts";

import SheetSection from "@/features/character-sheet/components/SheetSection";
import ProgressionNote from "@/features/character-sheet/components/ProgressionNote";
import styles from "./index.module.css";

// Escolhe de quais livros saem as opções das listas (raças, itens, magias…).
// O Livro Base fica sempre ligado e o que já foi escolhido nunca some.
function SourceFilter() {
  const { enabledSources, toggleSource } = useSourceFilter();

  return (
    <SheetSection
      title="Livros"
      description="Escolha de quais livros aparecem as raças, itens, magias e poderes nas listas."
    >
      <div className={styles.list}>
        {Object.values(bookSources).map(({ id, name }) => (
          <CheckboxField
            key={id}
            variant="inline"
            checked={enabledSources.includes(id)}
            disabled={id === SOURCE_BASE_BOOK}
            onChange={() => toggleSource(id)}
          >
            {name}
          </CheckboxField>
        ))}
      </div>
      <ProgressionNote>
        Este filtro só muda as listas neste navegador. A ficha continua
        guardando o que você já escolheu.
      </ProgressionNote>
    </SheetSection>
  );
}

export default SourceFilter;
