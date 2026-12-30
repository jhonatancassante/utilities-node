"use client";

// Página que lista as ferramentas ou o entretenimento, com pesquisa.
import { useRef, useState } from "react";
import { SearchX, type LucideIcon } from "lucide-react";

import Container from "@/components/Container";
import Layout from "@/components/Layout";
import LinkCard from "@/components/LinkCard";
import SearchField from "@/components/SearchField";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { filterBySearch } from "@/lib/client/search.ts";

type CatalogItem = {
  slug: string;
  href: string;
  icon: LucideIcon;
  title: string;
  description: string;
  isAvailable?: boolean;
};

type CatalogProps = {
  title: string;
  intro: string;
  listTitle: string;
  searchLabel: string;
  searchPlaceholder: string;
  // Ex.: ["ferramenta", "ferramentas"]
  noun: readonly [singular: string, plural: string];
  items: readonly CatalogItem[];
};

function Catalog({
  title,
  intro,
  listTitle,
  searchLabel,
  searchPlaceholder,
  noun: [singular, plural],
  items,
}: CatalogProps) {
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const trimmedQuery = query.trim();
  const shownItems = filterBySearch(items, trimmedQuery, (item) => [
    item.title,
    item.description,
  ]);
  const total = `${items.length} ${items.length === 1 ? singular : plural}`;

  return (
    <Layout>
      <Container wide>
        <div className="w-full max-w-275 self-start py-4">
          <header className="mb-10 text-center">
            <h1 className="mb-3 text-4xl leading-tight max-sm:text-3xl">
              {title}
            </h1>
            <p className="mx-auto max-w-160 leading-relaxed text-muted-foreground">
              {intro}
            </p>
          </header>

          <section aria-labelledby="catalog-title">
            <div className="mb-5 flex items-end justify-between gap-x-5 gap-y-1 max-sm:flex-col max-sm:items-start">
              <h2 id="catalog-title" className="text-2xl max-sm:text-xl">
                {listTitle}
              </h2>
              <span
                className="shrink-0 text-sm text-muted-foreground"
                role="status"
              >
                {trimmedQuery ? `${shownItems.length} de ${total}` : total}
              </span>
            </div>

            <SearchField
              ref={searchRef}
              label={searchLabel}
              placeholder={searchPlaceholder}
              value={query}
              onChange={setQuery}
            />

            {trimmedQuery && !shownItems.length ? (
              <Empty className="mt-6 border bg-card">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <SearchX />
                  </EmptyMedia>
                  <EmptyTitle>Nada encontrado</EmptyTitle>
                  <EmptyDescription className="wrap-anywhere">
                    Nenhuma {singular} corresponde a “{trimmedQuery}”.
                  </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setQuery("");
                      searchRef.current?.focus();
                    }}
                  >
                    Limpar pesquisa
                  </Button>
                </EmptyContent>
              </Empty>
            ) : (
              <CardGrid items={shownItems} />
            )}
          </section>
        </div>
      </Container>
    </Layout>
  );
}

// Também é usada na página inicial.
export function CardGrid({ items }: { items: readonly CatalogItem[] }) {
  return (
    <ul className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-3">
      {items.map((item) => (
        <li key={item.slug}>
          <LinkCard {...item} />
        </li>
      ))}
    </ul>
  );
}

export default Catalog;
