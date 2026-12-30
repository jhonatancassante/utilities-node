"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "cn";
import { Check, ImageOff } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getCardBoosterNames,
  formatCardCode,
  getCardImageUrl,
} from "@/features/pokemon-pocket/lib/filters.ts";
import type { PocketCardItem, PocketSetItem } from "@/lib/client/api.ts";

// Com a marcação bloqueada, tocar amplia a carta. Liberada, marca como obtida.
function PocketCard({
  card,
  set,
  isLocked,
  onSelect,
}: {
  card: PocketCardItem;
  set: PocketSetItem;
  isLocked: boolean;
  onSelect: (card: PocketCardItem) => void;
}) {
  const [imageStatus, setImageStatus] = useState("loading");
  const imageUrl = getCardImageUrl(card);
  const boosterNames = getCardBoosterNames(card, set);
  const hasImageError = !imageUrl || imageStatus === "error";
  const status = card.collected ? "obtida" : "não obtida";

  return (
    // O navegador só desenha as cartas perto da tela. A folga em volta é para o
    // anel de foco, que esse modo cortaria.
    <li className="-m-1.5 flex min-w-0 flex-col gap-2.5 p-1.5 [contain-intrinsic-size:auto_330px] [content-visibility:auto]">
      <button
        type="button"
        className={cn(
          "relative aspect-245/337 w-full overflow-hidden rounded-lg border bg-card shadow-sm transition-all hover:not-disabled:-translate-y-0.75 hover:not-disabled:shadow-md",
          isLocked && "cursor-zoom-in disabled:cursor-default",
        )}
        onClick={() => onSelect(card)}
        disabled={isLocked && hasImageError}
        aria-pressed={isLocked ? undefined : card.collected}
        aria-label={`${isLocked && !hasImageError ? "Ampliar " : ""}${formatCardCode(card)} ${card.name}, ${status}${hasImageError ? ". Imagem indisponível" : ""}`}
      >
        {imageUrl && imageStatus === "loading" && (
          <Skeleton className="absolute inset-0 rounded-none" />
        )}
        {hasImageError && (
          <span className="absolute inset-0 grid place-content-center justify-items-center gap-2.5 text-sm text-muted-foreground">
            <ImageOff className="size-6" />
            Imagem indisponível
          </span>
        )}
        {imageUrl && (
          <Image
            className={cn(
              "size-full object-cover transition-[opacity,filter]",
              imageStatus !== "loaded" && "opacity-0",
              // Carta obtida: em preto e branco, como no jogo.
              card.collected && !isLocked && "grayscale",
            )}
            src={imageUrl}
            alt=""
            width={245}
            height={337}
            loading="lazy"
            unoptimized
            onLoad={() => setImageStatus("loaded")}
            onError={() => setImageStatus("error")}
          />
        )}
        {card.collected && (
          <span className="absolute top-2 right-2 grid size-6.5 place-items-center rounded-full bg-success text-card shadow-sm">
            <Check className="size-4" />
          </span>
        )}
      </button>

      <div className="grid min-w-0 gap-1">
        <span className="font-mono text-xs font-semibold text-primary">
          {formatCardCode(card)}
        </span>
        <strong className="text-md leading-tight wrap-anywhere">
          {card.name}
        </strong>
        {card.rarity && (
          <span className="text-sm text-muted-foreground">{card.rarity}</span>
        )}
        {boosterNames.length > 0 && (
          <ul className="flex flex-wrap gap-1" aria-label="Pacotes">
            {boosterNames.map((name) => (
              <li key={name}>
                <Badge
                  variant="secondary"
                  className="h-auto whitespace-normal text-accent-foreground"
                >
                  {name}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </div>
    </li>
  );
}

export default PocketCard;
