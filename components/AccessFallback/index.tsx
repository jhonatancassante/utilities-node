import { CircleAlertIcon } from "lucide-react";

import Container from "@/components/Container";
import Layout from "@/components/Layout";
import PageCard from "@/components/PageCard";
import PageSkeleton from "@/components/PageSkeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { Access } from "@/hooks/use-access-gate.ts";

// O que mostrar enquanto a guarda de acesso (useAccessGate) não libera a tela.
// Acesso negado não renderiza nada: o redirecionamento já está em andamento.
// `isBusy`: a tela pode abrir, mas os dados dela ainda não chegaram.
function AccessFallback({
  access,
  isBusy = false,
  loadingMessage = "Carregando permissões...",
}: {
  access: Access;
  isBusy?: boolean;
  loadingMessage?: string;
}) {
  if (!isBusy && access.state !== "loading" && access.state !== "error") {
    return null;
  }

  return (
    <Layout>
      <Container>
        <PageCard>
          {isBusy || access.state === "loading" ? (
            <PageSkeleton label={loadingMessage} />
          ) : (
            <Alert variant="destructive">
              <CircleAlertIcon />
              <AlertTitle>{access.error!.message}</AlertTitle>
              <AlertDescription>{access.error!.action}</AlertDescription>
            </Alert>
          )}
        </PageCard>
      </Container>
    </Layout>
  );
}

export default AccessFallback;
