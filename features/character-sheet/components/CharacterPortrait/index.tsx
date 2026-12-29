"use client";

import { useState } from "react";

import styles from "./index.module.css";

function initialsOf(name: string) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  return (parts[0]?.[0] || "?").toLocaleUpperCase("pt-BR");
}

// Retrato do personagem. Se a URL não carregar, mostra a inicial do nome.
function CharacterPortrait({
  url,
  name,
  size = "medium",
}: {
  url: string;
  name: string;
  size?: "small" | "medium";
}) {
  const [failedUrl, setFailedUrl] = useState("");
  const showImage = Boolean(url) && failedUrl !== url;

  return (
    <div
      className={`${styles.portrait} ${size === "small" ? styles.small : ""}`}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt={name ? `Retrato de ${name}` : "Retrato do personagem"}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailedUrl(url)}
        />
      ) : (
        <span aria-hidden="true">{initialsOf(name)}</span>
      )}
    </div>
  );
}

export default CharacterPortrait;
