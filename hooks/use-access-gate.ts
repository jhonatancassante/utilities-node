import { useEffect } from "react";
import { useRouter } from "next/navigation";

import type { APIError } from "@/lib/client/api.ts";
import type { RememberedUser } from "@/lib/client/remembered-user.ts";
import useUser from "@/hooks/use-user.ts";
import {
  hasAdminAccess,
  hasAdminSectionAccess,
} from "@/models/authorization.ts";

type AccessCheck = {
  allowed: (user: RememberedUser) => boolean;
  redirectTo: string | ((user: RememberedUser) => string);
};

export type Access = Omit<ReturnType<typeof useUser>, "user" | "expectedUser"> &
  (
    | { state: "allowed"; user: RememberedUser }
    | { state: "error"; user: RememberedUser | null; error: APIError }
    | { state: "loading"; user: RememberedUser | null }
    | { state: "denied"; user: RememberedUser | null }
  );

export function adminFallbackPath(user: RememberedUser) {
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
// - devolve `state`; em "allowed", `user` sempre existe;
// - a quem já entrou neste navegador, abre a tela antes de o servidor responder.
//   Os redirecionamentos esperam a resposta.
function useAccessGate({
  checks = [],
}: { checks?: AccessCheck[] } = {}): Access {
  const router = useRouter();
  const { expectedUser: user, ...userState } = useUser();
  const { error, isLoading } = userState;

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
  if (isLoading ? !user || deniedPath : !user && !error) {
    state = "loading";
  } else if (error) {
    state = "error";
  } else if (!user || deniedPath) {
    state = "denied";
  }

  // As condições acima garantem o `user` e o `error` de cada `state`.
  return { ...userState, user, state } as Access;
}

export default useAccessGate;
