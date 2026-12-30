"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { CircleAlert, CircleCheck, LoaderCircle, User } from "lucide-react";

import AuthCard, {
  AuthActions,
  AuthHint,
  AuthLink,
  AuthMessage,
} from "@/components/AuthCard";
import requestAPI, { type APIError } from "@/lib/client/api.ts";

const CONTENT = {
  loading: {
    title: "Confirmando seu e-mail...",
    icon: LoaderCircle,
    iconClassName: "text-primary [&_svg]:animate-spin",
  },
  success: {
    title: "E-mail confirmado!",
    icon: CircleCheck,
    iconClassName: "bg-success/10 text-success",
  },
  error: {
    title: "Link indisponível",
    icon: CircleAlert,
    iconClassName: "bg-destructive/10 text-destructive",
  },
};

function EmailConfirmationPage() {
  const { token_id: tokenId } = useParams<{ token_id: string }>();
  // O link só vale uma vez: o efeito duplicado do Strict Mode não pode repetir
  // o pedido.
  const requestedToken = useRef<string | null>(null);
  const [status, setStatus] = useState<keyof typeof CONTENT>("loading");
  const [error, setError] = useState<APIError | null>(null);

  useEffect(() => {
    if (requestedToken.current === tokenId) {
      return;
    }
    requestedToken.current = tokenId;

    requestAPI(`/api/v1/email-changes/${encodeURIComponent(tokenId)}`, {
      method: "PATCH",
    })
      .then(() => setStatus("success"))
      .catch((requestError: APIError) => {
        setError(requestError);
        setStatus("error");
      });
  }, [tokenId]);

  return (
    <AuthCard {...CONTENT[status]} tag="ALTERAÇÃO DE E-MAIL">
      <AuthMessage>
        {status === "success" && (
          <p>Use o novo endereço na próxima vez que entrar.</p>
        )}
        {error && (
          <>
            <p className="font-semibold text-destructive">{error.message}</p>
            {error.action && <AuthHint>{error.action}</AuthHint>}
          </>
        )}
      </AuthMessage>
      {status !== "loading" && (
        <AuthActions>
          <AuthLink href="/profile">
            <User />
            Ir para o perfil
          </AuthLink>
        </AuthActions>
      )}
    </AuthCard>
  );
}

export default EmailConfirmationPage;
