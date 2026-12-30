"use client";

import { useRef, useState } from "react";

import SearchField from "@/components/SearchField";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Item, ItemContent, ItemGroup, ItemTitle } from "@/components/ui/item";
import GuideDialog from "@/features/character-sheet/components/GuideDialog";
import { filterOptions } from "@/features/character-sheet/components/PowerChoiceList";
import SourceBadge from "@/features/character-sheet/components/SourceBadge";
import {
  PARTNER_KIND_LABELS,
  PARTNER_LEVELS,
  PARTNER_LEVEL_LABELS,
  type Partner,
} from "@/features/character-sheet/lib/rules/data/partners.ts";

// Tipo, tamanho e livro do parceiro.
export function PartnerBadges({ partner }: { partner: Partner }) {
  return (
    <>
      <Badge variant="outline">
        {PARTNER_KIND_LABELS[partner.kind]}
        {partner.size ? ` · ${partner.size}` : ""}
      </Badge>
      <SourceBadge source={partner.source} />
    </>
  );
}

// O que o parceiro dá em cada nível, com o atual em destaque.
export function PartnerLevels({
  partner,
  current,
}: {
  partner: Partner;
  current?: string;
}) {
  return (
    <ul className="list-disc space-y-1 pl-4.5 text-sm leading-normal">
      {PARTNER_LEVELS.map((level) => (
        <li key={level} className={level === current ? "font-semibold" : ""}>
          <strong>{PARTNER_LEVEL_LABELS[level]}:</strong>{" "}
          {partner.levels[level]}
        </li>
      ))}
    </ul>
  );
}

type PartnerAddModalProps = {
  title: string;
  options: Partner[];
  onSelect: (partnerId: string) => void;
  onClose: () => void;
};

// Modal para escolher um parceiro ou montaria a adicionar: busca por nome e,
// em cada opção, a descrição, os níveis e o pré-requisito.
function PartnerAddModal({
  title,
  options,
  onSelect,
  onClose,
}: PartnerAddModalProps) {
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const visible = filterOptions(options, query);

  return (
    <GuideDialog
      title={title}
      regionLabel="Opções"
      initialFocus={searchRef}
      onClose={onClose}
    >
      <SearchField
        ref={searchRef}
        label="Buscar"
        value={query}
        onChange={setQuery}
        placeholder="Digite o nome"
      />
      {visible.length === 0 ? (
        <p className="text-muted-foreground" role="status">
          Nenhuma opção encontrada.
        </p>
      ) : (
        <ItemGroup className="gap-2">
          {visible.map((partner) => (
            <Item
              key={partner.id}
              variant="outline"
              size="sm"
              role="listitem"
              className="items-start"
            >
              <ItemContent className="min-w-0 basis-60">
                <ItemTitle className="line-clamp-none flex flex-wrap">
                  {partner.name}
                  <PartnerBadges partner={partner} />
                </ItemTitle>
                {partner.description && <p>{partner.description}</p>}
                {partner.requirementText && (
                  <p className="text-muted-foreground">
                    Pré-requisito: {partner.requirementText}
                  </p>
                )}
                <PartnerLevels partner={partner} />
              </ItemContent>
              <Button
                onClick={() => {
                  onSelect(partner.id);
                  onClose();
                }}
                aria-label={`Adicionar ${partner.name}`}
              >
                Adicionar
              </Button>
            </Item>
          ))}
        </ItemGroup>
      )}
    </GuideDialog>
  );
}

export default PartnerAddModal;
