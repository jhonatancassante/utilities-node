"use client";

import { cn } from "cn";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const SIZES = {
  small: "size-16 text-2xl",
  medium: "size-24 text-3xl sm:size-28",
};

// Retrato do personagem. Se a URL não carregar, mostra a inicial do nome.
function CharacterPortrait({
  url,
  name,
  size = "medium",
}: {
  url: string;
  name: string;
  size?: keyof typeof SIZES;
}) {
  return (
    <Avatar className={cn("rounded-xl after:rounded-xl", SIZES[size])}>
      {url && (
        <AvatarImage
          src={url}
          alt={name ? `Retrato de ${name}` : "Retrato do personagem"}
          referrerPolicy="no-referrer"
          className="rounded-xl"
        />
      )}
      <AvatarFallback
        aria-hidden="true"
        className="rounded-xl bg-accent text-[1em] font-bold text-primary"
      >
        {(name.trim()[0] || "?").toLocaleUpperCase("pt-BR")}
      </AvatarFallback>
    </Avatar>
  );
}

export default CharacterPortrait;
