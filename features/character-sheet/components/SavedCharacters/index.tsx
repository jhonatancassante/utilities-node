"use client";

import { useRef, useState } from "react";
import { FolderOpenIcon, Trash2Icon } from "lucide-react";

import ConfirmDialog from "@/components/ConfirmDialog";
import ErrorAlert from "@/components/ErrorAlert";
import Hint from "@/components/Hint";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Skeleton } from "@/components/ui/skeleton";
import CharacterPortrait from "@/features/character-sheet/components/CharacterPortrait";
import type useSavedCharacters from "@/features/character-sheet/hooks/use-saved-characters.ts";
import { classes } from "@/features/character-sheet/lib/rules/data/classes.ts";
import { races } from "@/features/character-sheet/lib/rules/data/races.ts";
import { describeCharacterError } from "@/features/character-sheet/lib/saved-characters-api.ts";
import type { CharacterItem } from "@/lib/client/api.ts";
import { showSuccess } from "@/lib/client/feedback.ts";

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
  const [confirming, setConfirming] = useState<CharacterItem | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const cardRef = useRef<HTMLDivElement>(null);

  async function handleDelete({ id, name }: CharacterItem) {
    setDeleteError("");
    setDeletingId(id);

    try {
      await onDelete(id);
      showSuccess(`Personagem excluído: ${name}.`);
      // O botão some com o personagem: sem isto, o foco voltaria ao começo da página.
      cardRef.current?.focus({ preventScroll: true });
    } catch (error) {
      setDeleteError(describeCharacterError(error));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <Card
      ref={cardRef}
      tabIndex={-1}
      role="region"
      aria-label="Meus personagens"
      className="mx-auto w-full max-w-215"
    >
      <CardHeader>
        <CardTitle>
          <h2 className="text-lg font-semibold">Meus personagens</h2>
        </CardTitle>
        {saved.limit !== null && (
          <CardAction className="text-sm text-muted-foreground">
            {saved.characters.length} de {saved.limit}
          </CardAction>
        )}
      </CardHeader>
      <CardContent className="gap-3">
        {saved.isLoading && (
          <div role="status" aria-label="Carregando seus personagens">
            <Skeleton className="h-24 rounded-md" />
          </div>
        )}

        {saved.error && (
          <ErrorAlert>Não foi possível carregar seus personagens.</ErrorAlert>
        )}

        {!saved.isLoading && !saved.error && saved.characters.length === 0 && (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <FolderOpenIcon />
              </EmptyMedia>
              <EmptyTitle>Nenhum personagem salvo</EmptyTitle>
              <EmptyDescription>
                Você ainda não salvou nenhum personagem. Crie uma ficha e use
                &quot;Salvar&quot;.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}

        {deleteError && <ErrorAlert>{deleteError}</ErrorAlert>}

        {saved.characters.length > 0 && (
          <ItemGroup className="gap-2">
            {saved.characters.map((item) => (
              <Item
                key={item.id}
                variant="outline"
                size="sm"
                role="listitem"
                className={
                  item.id === currentId ? "border-primary bg-accent" : ""
                }
              >
                <ItemMedia>
                  <CharacterPortrait url="" name={item.name} size="small" />
                </ItemMedia>
                <ItemContent className="min-w-0 basis-40">
                  <ItemTitle className="line-clamp-none flex">
                    <span className="wrap-anywhere">{item.name}</span>
                    {item.id === currentId && <Badge>Aberto</Badge>}
                  </ItemTitle>
                  <ItemDescription className="line-clamp-none">
                    {describe(item.summary)}
                  </ItemDescription>
                  <ItemDescription className="line-clamp-none text-xs">
                    Salvo em {dateFormat.format(new Date(item.updated_at))}
                  </ItemDescription>
                </ItemContent>
                <ItemActions>
                  <Button
                    onClick={() => onOpen(item.id)}
                    disabled={disabled || deletingId === item.id}
                  >
                    {openingId === item.id ? "Abrindo..." : "Abrir"}
                  </Button>
                  <Hint label="Excluir">
                    <Button
                      variant="destructive"
                      size="icon"
                      aria-label={`Excluir ${item.name}`}
                      // O foco volta ao botão quando a janela fecha.
                      focusableWhenDisabled
                      disabled={deletingId === item.id}
                      onClick={() => setConfirming(item)}
                    >
                      <Trash2Icon />
                    </Button>
                  </Hint>
                </ItemActions>
              </Item>
            ))}
          </ItemGroup>
        )}
      </CardContent>

      {confirming && (
        <ConfirmDialog
          open
          onOpenChange={() => setConfirming(null)}
          title="Excluir o personagem?"
          confirmLabel="Excluir"
          onConfirm={() => handleDelete(confirming)}
          destructive
        >
          <strong>{confirming.name}</strong> sai da sua conta. Não é possível
          desfazer.
        </ConfirmDialog>
      )}
    </Card>
  );
}

export default SavedCharacters;
