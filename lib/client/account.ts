// lib/client/account.ts
import type { CurrentUser, ManagedUser } from "@/lib/client/api.ts";

type AccountData = Pick<CurrentUser, "name" | "username" | "email">;

// Só o que mudou nos dados da conta, sem os espaços das pontas.
export function getAccountChanges(values: AccountData, user: AccountData) {
  const changes: Partial<AccountData> = {};

  for (const field of ["name", "username", "email"] as const) {
    const value = values[field].trim();
    if (value !== user[field]) {
      changes[field] = value;
    }
  }

  return changes;
}

export function isSuspended({ timeout_until }: ManagedUser) {
  return Boolean(timeout_until && new Date(timeout_until) > new Date());
}

export function getAccountStatus(user: ManagedUser) {
  if (user.banned_at) {
    return { label: "Banido", variant: "destructive" } as const;
  }
  if (isSuspended(user)) {
    return { label: "Suspenso", variant: "warning" } as const;
  }
  return { label: "Ativo", variant: "success" } as const;
}
