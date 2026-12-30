"use client";

import { BookOpenIcon, ChevronDownIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import useSourceFilter from "@/features/character-sheet/hooks/use-source-filter.ts";
import {
  SOURCE_BASE_BOOK,
  bookSources,
} from "@/features/character-sheet/lib/rules/data/sources.ts";

import SheetSection, {
  SheetHelper,
} from "@/features/character-sheet/components/SheetSection";

const books = Object.values(bookSources);

// Escolhe de quais livros saem as opções das listas (raças, itens, magias…).
// O Livro Base fica sempre ligado e o que já foi escolhido nunca some.
function SourceFilter() {
  const { enabledSources, toggleSource } = useSourceFilter();

  return (
    <SheetSection
      title="Livros"
      description="Escolha de quais livros aparecem as raças, itens, magias e poderes nas listas."
    >
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="outline" className="justify-start sm:w-fit" />
          }
        >
          <BookOpenIcon />
          Livros ({enabledSources.length} de {books.length})
          <ChevronDownIcon className="ml-auto text-muted-foreground" />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-auto max-w-(--available-width)">
          {books.map(({ id, name }) => (
            <DropdownMenuCheckboxItem
              key={id}
              checked={enabledSources.includes(id)}
              disabled={id === SOURCE_BASE_BOOK}
              onCheckedChange={() => toggleSource(id)}
            >
              {name}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <SheetHelper>
        Este filtro só muda as listas neste navegador. A ficha continua
        guardando o que você já escolheu.
      </SheetHelper>
    </SheetSection>
  );
}

export default SourceFilter;
