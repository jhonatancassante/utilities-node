"use client";

import { Shield } from "lucide-react";

import AccessFallback from "@/components/AccessFallback";
import Container from "@/components/Container";
import Layout from "@/components/Layout";
import LinkCard from "@/components/LinkCard";
import PageCard from "@/components/PageCard";
import PageHeader from "@/components/PageHeader";
import useAccessGate from "@/hooks/use-access-gate.ts";
import {
  getAvailableAdminSections,
  hasAdminAccess,
} from "@/models/authorization.ts";

function AdminPage() {
  const access = useAccessGate({
    checks: [{ allowed: hasAdminAccess, redirectTo: "/profile" }],
  });

  if (access.state !== "allowed") {
    return <AccessFallback access={access} />;
  }

  return (
    <Layout>
      <Container wide>
        <PageCard className="max-w-280">
          <PageHeader
            icon={Shield}
            tag="ÁREA RESTRITA"
            title="Administração"
            intro="Selecione uma área para administrar os recursos disponíveis de acordo com suas permissões."
          />

          <div className="grid grid-cols-3 gap-4 max-lg:grid-cols-2 max-sm:grid-cols-1">
            {getAvailableAdminSections(access.user).map((section) => (
              <LinkCard key={section.id} {...section} />
            ))}
          </div>
        </PageCard>
      </Container>
    </Layout>
  );
}

export default AdminPage;
