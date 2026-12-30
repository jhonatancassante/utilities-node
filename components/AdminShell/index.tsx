import type { ReactNode } from "react";

import AdminBackButton from "@/components/AdminBackButton";
import Container from "@/components/Container";
import Layout from "@/components/Layout";
import PageCard from "@/components/PageCard";
import PageHeader, { type PageHeaderProps } from "@/components/PageHeader";

// Moldura das telas de administração: cartão largo, botão de voltar e título.
// Sem `back`, o botão leva ao painel administrativo.
function AdminShell({
  back,
  tag = "ADMINISTRAÇÃO",
  children,
  ...header
}: PageHeaderProps & {
  back?: { href: string; label: string };
  children: ReactNode;
}) {
  return (
    <Layout>
      <Container wide>
        <PageCard className="max-w-280">
          <AdminBackButton {...back} />
          <PageHeader tag={tag} {...header} />
          {children}
        </PageCard>
      </Container>
    </Layout>
  );
}

export default AdminShell;
