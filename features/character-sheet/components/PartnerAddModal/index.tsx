"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import Modal from "@/components/Modal";
import TextField from "@/components/TextField";
import SourceBadge from "@/features/character-sheet/components/SourceBadge";
import { filterOptions } from "@/features/character-sheet/components/PowerChoiceList";
import {
  PARTNER_KIND_LABELS,
  PARTNER_LEVELS,
  PARTNER_LEVEL_LABELS,
  type Partner,
} from "@/features/character-sheet/lib/rules/data/partners.ts";

import styles from "./index.module.css";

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
  const visible = filterOptions(options, query);

  return (
    <Modal title={title} onClose={onClose} wide>
      <div className={styles.content}>
        <TextField
          label="Buscar"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Digite o nome"
        />
        {visible.length === 0 ? (
          <p className={styles.empty}>Nenhuma opção encontrada.</p>
        ) : (
          <ul className={styles.list}>
            {visible.map((partner) => (
              <li key={partner.id} className={styles.item}>
                <div className={styles.header}>
                  <strong>{partner.name}</strong>
                  <span className={styles.kind}>
                    {PARTNER_KIND_LABELS[partner.kind]}
                    {partner.size ? ` · ${partner.size}` : ""}
                  </span>
                  <SourceBadge source={partner.source} />
                  <Button
                    className={styles.add}
                    onClick={() => {
                      onSelect(partner.id);
                      onClose();
                    }}
                    aria-label={`Adicionar ${partner.name}`}
                  >
                    Adicionar
                  </Button>
                </div>
                {partner.description && (
                  <p className={styles.description}>{partner.description}</p>
                )}
                {partner.requirementText && (
                  <p className={styles.requirement}>
                    Pré-requisito: {partner.requirementText}
                  </p>
                )}
                <ul className={styles.levels}>
                  {PARTNER_LEVELS.map((level) => (
                    <li key={level}>
                      <strong>{PARTNER_LEVEL_LABELS[level]}:</strong>{" "}
                      {partner.levels[level]}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  );
}

export default PartnerAddModal;
