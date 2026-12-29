import { useEffect } from "react";
import { useRouter } from "next/navigation";

import type { APIError, CurrentUser } from "@/lib/client/api.ts";
import useUser from "@/hooks/use-user.ts";
import {
  hasAdminAccess,
  hasAdminSectionAccess,
} from "@/models/authorization.ts";

type AccessCheck = {
  allowed: (user: CurrentUser) => boolean;
  redirectTo: string | ((user: CurrentUser) => string);
};

export type Access = Omit<ReturnType<typeof useUser>, "user"> &
  (
    | { state: "allowed"; user: CurrentUser }
    | { state: "error"; user: CurrentUser | null; error: APIError }
    | { state: "loading"; user: CurrentUser | null }
    | { state: "denied"; user: CurrentUser | null }
  );

export function adminFallbackPath(user: CurrentUser) {
  return hasAdminAccess(user) ? "/admin" : "/profile";
}

export function adminSectionCheck(section: string): AccessCheck {
  return {
    allowed: (user) => hasAdminSectionAccess(user, section),
    redirectTo: adminFallbackPath,
  };
}

export function featureCheck(
  feature: string,
  redirectTo: AccessCheck["redirectTo"] = adminFallbackPath,
): AccessCheck {
  return {
    allowed: (user) => Boolean(user.features?.includes(feature)),
    redirectTo,
  };
}

// Guarda de acesso das telas autenticadas:
// - sem sessão (ou 401/403): redireciona para /login;
// - com sessão, mas sem permissão numa das `checks`: redireciona para o
//   `redirectTo` da primeira verificação que falhou;
// - devolve `state`; em "allowed", `user` sempre existe.
function useAccessGate({
  checks = [],
}: { checks?: AccessCheck[] } = {}): Access {
  const router = useRouter();
  const userState = useUser();
  const { user, error, isLoading } = userState;

  const failedCheck = user
    ? checks.find((check) => !check.allowed(user))
    : null;
  const deniedPath = failedCheck
    ? typeof failedCheck.redirectTo === "function"
      ? failedCheck.redirectTo(user!)
      : failedCheck.redirectTo
    : null;
  const mustLogin =
    !isLoading &&
    !user &&
    (!error || [401, 403].includes(Number(error.statusCode)));

  useEffect(() => {
    if (mustLogin) {
      router.replace("/login");
    } else if (!isLoading && deniedPath) {
      router.replace(deniedPath);
    }
  }, [deniedPath, isLoading, mustLogin, router]);

  let state: Access["state"] = "allowed";
  if (isLoading || (!user && !error)) {
    state = "loading";
  } else if (error) {
    state = "error";
  } else if (!user || deniedPath) {
    state = "denied";
  }

  // As condições acima garantem o `user` e o `error` de cada `state`.
  return { ...userState, state } as Access;
}

export default useAccessGate;
