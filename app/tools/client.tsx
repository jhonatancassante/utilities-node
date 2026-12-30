"use client";

import Catalog from "@/components/Catalog";
import { tools } from "@/configs/tools.ts";
import useUser from "@/hooks/use-user.ts";

function ToolsPage() {
  const { user } = useUser();

  return (
    <Catalog
      title="Ferramentas"
      intro="Soluções simples para o trabalho do dia a dia. Escolha uma abaixo para começar."
      listTitle="Encontre a ferramenta certa para sua tarefa"
      searchLabel="Buscar ferramenta"
      searchPlaceholder="Ex.: PDF, CSV, QR Code"
      noun={["ferramenta", "ferramentas"]}
      items={tools.filter(
        (tool) =>
          !tool.requiredFeature ||
          user?.features?.includes(tool.requiredFeature),
      )}
    />
  );
}

export default ToolsPage;
