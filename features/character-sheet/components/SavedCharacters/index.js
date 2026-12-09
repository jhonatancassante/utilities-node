import { useState } from "react";
import Link from "next/link";

import Button from "@/components/Button";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.js";
import { races } from "@/features/character-sheet/lib/rules/data/races.js";

import styles from "./index.module.css";

const dateFormat = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
});

function describe(summary) {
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

// "Meus personagens": lista dos personagens salvos na conta. Visitantes veem
// o convite para entrar.
function SavedCharacters({ saved, currentId, openingId, onOpen, onDelete }) {
  const [confirmingId, setConfirmingId] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  async function handleDelete(id) {
    setDeleteError("");

    try {
      await onDelete(id);
      setConfirmingId(null);
    } catch (error) {
      setDeleteError(error.message);
    }
  }

  if (saved.isUserLoading) {
    return null;
  }

  if (!saved.isLoggedIn) {
    return (
      <section className={styles.panel} aria-label="Meus personagens">
        <h2>Meus personagens</h2>
        <p className={styles.muted}>
          Entre na sua conta para salvar seus personagens e abri-los depois, em
          qualquer dispositivo. Enquanto isso, a ficha continua guardada neste
          navegador e você pode exportá-la em JSON ou PDF.
        </p>
        <div className={styles.actions}>
          <Link href="/login" className={styles.link}>
            Entrar
          </Link>
          <Link href="/cadastro" className={styles.link}>
            Criar conta
          </Link>
        </div>
      </section>
    );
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
          &quot;Salvar ficha&quot;.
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
                    variant="danger"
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
                  <Button
                    onClick={() => onOpen(item.id)}
                    disabled={openingId === item.id}
                  >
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
