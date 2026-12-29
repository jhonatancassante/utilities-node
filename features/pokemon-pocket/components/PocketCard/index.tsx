"use client";

import { useState } from "react";
import Image from "next/image";

import {
  getCardBoosterNames,
  formatCardCode,
  getCardImageUrl,
} from "@/features/pokemon-pocket/lib/filters.ts";
import type { PocketCardItem, PocketSetItem } from "@/lib/client/api.ts";
import styles from "./index.module.css";

function PocketCard({
  card,
  set,
  isLocked,
  onToggle,
}: {
  card: PocketCardItem;
  set: PocketSetItem;
  isLocked: boolean;
  onToggle: (card: PocketCardItem) => void;
}) {
  const [imageStatus, setImageStatus] = useState("loading");
  const imageUrl = getCardImageUrl(card);
  const boosterNames = getCardBoosterNames(card, set);
  const status = card.collected ? "obtida" : "não obtida";

  const hasImageError = !imageUrl || imageStatus === "error";

  return (
    <li className={styles.card}>
      <button
        type="button"
        className={`${styles.imageButton} ${card.collected ? styles.collected : ""}`}
        onClick={() => onToggle(card)}
        disabled={isLocked}
        aria-pressed={card.collected}
        aria-label={`${formatCardCode(card)} ${card.name}, ${status}${isLocked ? ". Marcação bloqueada" : ""}${hasImageError ? ". Imagem indisponível" : ""}`}
        title={isLocked ? "Desbloqueie para marcar cartas" : undefined}
      >
        {imageUrl && imageStatus === "loading" && (
          <span className={styles.imagePlaceholder} role="status">
            <span className={styles.loader}></span>
          </span>
        )}
        {hasImageError && (
          <span className={styles.imageError}>
            <i className="fas fa-image" aria-hidden="true"></i>
            Imagem indisponível
          </span>
        )}
        {imageUrl && (
          <Image
            className={`${styles.image} ${imageStatus === "loaded" ? styles.imageLoaded : ""}`}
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
          <span className={styles.check} aria-hidden="true">
            <i className="fas fa-check"></i>
          </span>
        )}
      </button>

      <div className={styles.info}>
        <span className={styles.code}>{formatCardCode(card)}</span>
        <strong className={styles.name}>{card.name}</strong>
        {card.rarity && <span className={styles.rarity}>{card.rarity}</span>}
        {boosterNames.length > 0 && (
          <ul className={styles.boosters} aria-label="Pacotes">
            {boosterNames.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        )}
      </div>
    </li>
  );
}

export default PocketCard;
