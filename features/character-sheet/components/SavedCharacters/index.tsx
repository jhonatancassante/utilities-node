"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import type useSavedCharacters from "@/features/character-sheet/hooks/use-saved-characters.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";
import { races } from "@/features/character-sheet/lib/rules/data/races.ts";
import { describeCharacterError } from "@/features/character-sheet/lib/saved-characters-api.ts";
import type { CharacterItem } from "@/lib/client/api.ts";

import styles from "./index.module.css";

const dateFormat = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
});

function describe(summary: CharacterItem["summary"]) {
  if (!summary) {
    return "";
  }

  return [
    races[summary.raceId]?.name,
    classes[summary.classId]?.name,
    summary.level && `nível ${summary.level}`,
  ]
    .filter(Boolean)
    .join(" · ");
}

type SavedCharactersProps = {
  saved: ReturnType<typeof useSavedCharacters>;
  currentId: string | null;
  openingId: string | null;
  disabled: boolean;
  onOpen: (id: string) => void;
  onDelete: (id: string) => Promise<void>;
};

// "Meus personagens": lista dos personagens salvos na conta.
function SavedCharacters({
  saved,
  currentId,
  openingId,
  disabled,
  onOpen,
  onDelete,
}: SavedCharactersProps) {
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState("");

  async function handleDelete(id: string) {
    setDeleteError("");

    try {
      await onDelete(id);
      setConfirmingId(null);
    } catch (error) {
      setDeleteError(describeCharacterError(error));
    }
  }

  if (saved.isUserLoading) {
    return null;
  }

  // Visitantes não veem o botão que abre este painel.
  if (!saved.isLoggedIn) {
    return null;
  }

  return (
    <section className={styles.panel} aria-label="Meus personagens">
      <div className={styles.heading}>
        <h2>Meus personagens</h2>
        {saved.limit !== null && (
          <span className={styles.counter}>
            {saved.characters.length} de {saved.limit}
          </span>
        )}
      </div>

      {saved.isLoading && <p className={styles.muted}>Carregando...</p>}

      {saved.error && (
        <p className={styles.error} role="alert">
          Não foi possível carregar seus personagens.
        </p>
      )}

      {!saved.isLoading && !saved.error && saved.characters.length === 0 && (
        <p className={styles.muted}>
          Você ainda não salvou nenhum personagem. Crie uma ficha e use
          &quot;Salvar&quot;.
        </p>
      )}

      {deleteError && (
        <p className={styles.error} role="alert">
          {deleteError}
        </p>
      )}

      <ul className={styles.list}>
        {saved.characters.map((item) => (
          <li key={item.id} className={styles.item}>
            <div className={styles.info}>
              <strong>
                {item.name}
                {item.id === currentId && (
                  <span className={styles.badge}>Aberto</span>
                )}
              </strong>
              <span className={styles.muted}>
                {[
                  describe(item.summary),
                  `Salvo em ${dateFormat.format(new Date(item.updated_at))}`,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </div>
            <div className={styles.actions}>
              {confirmingId === item.id ? (
                <>
                  <Button
                    variant="destructive"
                    onClick={() => handleDelete(item.id)}
                  >
                    Confirmar exclusão
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setConfirmingId(null)}
                  >
                    Cancelar
                  </Button>
                </>
              ) : (
                <>
                  <Button onClick={() => onOpen(item.id)} disabled={disabled}>
                    {openingId === item.id ? "Abrindo..." : "Abrir"}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setConfirmingId(item.id)}
                  >
                    Excluir
                  </Button>
                </>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default SavedCharacters;
