import Container from "@/components/Container";
import ErrorAlert from "@/components/ErrorAlert";
import Layout from "@/components/Layout";
import PageCard from "@/components/PageCard";
import PageSkeleton from "@/components/PageSkeleton";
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
            <ErrorAlert action={access.error!.action}>
              {access.error!.message}
            </ErrorAlert>
          )}
        </PageCard>
      </Container>
    </Layout>
  );
}

export default AccessFallback;
