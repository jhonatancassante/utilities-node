"use client";

// Conversor restrito: só usuários logados e com a feature de conversão.
import AccessFallback from "@/components/AccessFallback";
import ToolPage from "@/components/ToolPage";
import { MARKITDOWN_FEATURE } from "@/configs/markitdown.ts";
import MarkItDown from "@/features/markitdown/components/MarkItDown";
import useAccessGate, { featureCheck } from "@/hooks/use-access-gate.ts";

function MarkItDownPage() {
  const access = useAccessGate({
    checks: [featureCheck(MARKITDOWN_FEATURE, "/tools")],
  });

  if (access.state !== "allowed") {
    return <AccessFallback access={access} />;
  }

  return (
    <ToolPage slug="markitdown" wide>
      <MarkItDown />
    </ToolPage>
  );
}

export default MarkItDownPage;
