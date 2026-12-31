"use client";

import type { ReactNode } from "react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";

type CollapsibleListProps = {
  groups: {
    id: string;
    label: string;
    entries: readonly {
      id: string;
      name: string;
      badge?: string;
      details?: string[];
      description?: string;
      action?: ReactNode;
    }[];
  }[];
  empty: string;
};

// Lista agrupada em que cada item abre e fecha para mostrar a descrição e as demais
// informações. Usada nas abas da ficha final.
function CollapsibleList({ groups, empty }: CollapsibleListProps) {
  const visibleGroups = groups.filter((group) => group.entries.length > 0);

  if (visibleGroups.length === 0) {
    return <p className="text-muted-foreground">{empty}</p>;
  }

  return (
    <div className="flex flex-col gap-5">
      {visibleGroups.map((group) => (
        <section key={group.id} aria-label={group.label}>
          <p className="mb-2 text-sm font-semibold">
            {group.label}{" "}
            <span className="font-normal text-muted-foreground">
              ({group.entries.length})
            </span>
          </p>
          <Accordion multiple className="rounded-lg border">
            {group.entries.map(
              ({ id, name, badge, details = [], description, action }) => (
                <AccordionItem key={id} value={id} className="px-3">
                  <AccordionTrigger className="items-center gap-2 py-2.5">
                    <span className="min-w-0 wrap-anywhere">{name}</span>
                    {badge && <Badge variant="secondary">{badge}</Badge>}
                  </AccordionTrigger>
                  <AccordionContent className="flex flex-col gap-1.5 leading-relaxed text-muted-foreground">
                    {details.length > 0 && (
                      <p className="font-medium text-foreground">
                        {details.join(" · ")}
                      </p>
                    )}
                    {description && <p>{description}</p>}
                    {!description && details.length === 0 && (
                      <p>Sem descrição cadastrada.</p>
                    )}
                    {action && <div className="mt-1">{action}</div>}
                  </AccordionContent>
                </AccordionItem>
              ),
            )}
          </Accordion>
        </section>
      ))}
    </div>
  );
}

export default CollapsibleList;
