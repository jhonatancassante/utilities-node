"use client";

import type { ComponentProps } from "react";
import { cn } from "cn";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { CurrentUser } from "@/lib/client/api.ts";

type UserAvatarProps = ComponentProps<typeof Avatar> & {
  user: Pick<CurrentUser, "username" | "profile_photo_url">;
  fallbackClassName?: string;
};

// "ana-souza" vira "AS"; "ana" vira "AN".
function getInitials(username: string) {
  const parts = username.split(/[-_]+/).filter(Boolean);
  const initials = parts
    .slice(0, 2)
    .map((part) => part[0])
    .join("");
  return (parts.length > 1 ? initials : username.slice(0, 2)).toUpperCase();
}

// Foto da conta ou, sem foto, as iniciais. É só um enfeite: quem usa escreve o nome.
function UserAvatar({ user, fallbackClassName, ...props }: UserAvatarProps) {
  return (
    <Avatar aria-hidden="true" {...props}>
      <AvatarImage src={user.profile_photo_url} alt="" />
      <AvatarFallback
        className={cn(
          "bg-accent font-medium text-accent-foreground",
          fallbackClassName,
        )}
      >
        {getInitials(user.username)}
      </AvatarFallback>
    </Avatar>
  );
}

export default UserAvatar;
