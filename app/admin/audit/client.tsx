"use client";

import { ClipboardList, Database, UserX } from "lucide-react";

import AccessFallback from "@/components/AccessFallback";
import AdminShell from "@/components/AdminShell";
import LinkCard from "@/components/LinkCard";
import useAccessGate, { adminSectionCheck } from "@/hooks/use-access-gate.ts";

export default function AdminAuditPage() {
  const access = useAccessGate({ checks: [adminSectionCheck("audit")] });

  if (access.state !== "allowed") {
    return <AccessFallback access={access} />;
  }

  return (
    <AdminShell
      icon={ClipboardList}
      title="Auditoria"
      intro="Selecione o tipo de auditoria que deseja consultar."
    >
      <nav className="grid gap-2.5" aria-label="Tipos de auditoria">
        <LinkCard
          href="/admin/audit/banned"
          icon={UserX}
          title="Contas banidas"
          description="Consulte os registros de banimento e desbanimento de usuários."
        />
        <LinkCard
          href="/admin/audit/migrations"
          icon={Database}
          title="Migrations executadas"
          description="Consulte o histórico de alterações aplicadas ao banco de dados."
        />
      </nav>
    </AdminShell>
  );
}
