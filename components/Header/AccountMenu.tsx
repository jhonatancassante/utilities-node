"use client";

// Foto do usuário logado e o menu da conta (perfil, administração, tema, sair).
import Link from "next/link";
import { LogOut, Shield, User } from "lucide-react";

import { ThemeMenuItem } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import UserAvatar from "@/components/UserAvatar";
import type { CurrentUser } from "@/lib/client/api.ts";
import { hasAdminAccess } from "@/models/authorization.ts";

function AccountMenu({
  user,
  onLogout,
}: {
  user: CurrentUser;
  onLogout: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-lg"
            className="rounded-full hover:bg-white/15 aria-expanded:bg-white/15 dark:hover:bg-white/15"
            aria-label={`Abrir menu da conta de ${user.username}`}
          />
        }
      >
        <UserAvatar
          user={user}
          className="size-9 after:border-white/60"
          fallbackClassName="bg-white/15 text-header-text"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="text-foreground">
            <span className="block font-medium wrap-anywhere">
              {user.username}
            </span>
            <span className="block text-xs font-normal wrap-anywhere text-muted-foreground">
              {user.email}
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem render={<Link href="/profile" />}>
            <User />
            Meu perfil
          </DropdownMenuItem>
          {hasAdminAccess(user) && (
            <DropdownMenuItem render={<Link href="/admin" />}>
              <Shield />
              Administração
            </DropdownMenuItem>
          )}
          <ThemeMenuItem />
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onLogout}>
          <LogOut />
          Sair
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default AccountMenu;
