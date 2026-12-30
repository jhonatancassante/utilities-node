import type { ReactNode } from "react";
import { cn } from "cn";

import AdminBackButton from "@/components/AdminBackButton";
import Container from "@/components/Container";
import Layout from "@/components/Layout";
import PageCard from "@/components/PageCard";
import PageHeader, { type PageHeaderProps } from "@/components/PageHeader";

// Moldura das telas de administração: cartão largo, botão de voltar e título.
// Sem `back`, o botão leva ao painel administrativo. `hasCards`: o conteúdo já é uma
// pilha de cartões, então a tela não ganha outro em volta, e o voltar que segue a
// rolagem é o do `FormActions`. `className`: a largura.
function AdminShell({
  back,
  tag = "ADMINISTRAÇÃO",
  hasCards = false,
  className,
  children,
  ...header
}: PageHeaderProps & {
  back?: { href: string; label: string };
  hasCards?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const content = (
    <>
      <AdminBackButton isSticky={!hasCards} {...back} />
      <PageHeader tag={tag} {...header} />
      {children}
    </>
  );

  return (
    <Layout>
      <Container wide>
        {hasCards ? (
          <div
            className={cn(
              "w-full max-w-280 self-start pt-4 print:p-4",
              className,
            )}
          >
            {content}
          </div>
        ) : (
          <PageCard className={cn("max-w-280", className)}>{content}</PageCard>
        )}
      </Container>
    </Layout>
  );
}

export default AdminShell;
