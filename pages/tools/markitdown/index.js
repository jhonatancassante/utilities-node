// pages/tools/markitdown/index.js
// Conversor restrito: só usuários logados e com a feature de conversão.
import AccessFallback from "@/components/AccessFallback";
import ToolPage from "@/components/ToolPage";
import { MARKITDOWN_FEATURE } from "@/configs/markitdown.js";
import { getToolBySlug } from "@/configs/tools.js";
import MarkItDown from "@/features/markitdown/components/MarkItDown";
import useAccessGate, { featureCheck } from "@/hooks/use-access-gate.js";

function MarkItDownPage() {
  const access = useAccessGate({
    checks: [featureCheck(MARKITDOWN_FEATURE, "/tools")],
  });

  if (access.state !== "allowed") {
    return (
      <AccessFallback
        title={getToolBySlug("markitdown").title}
        access={access}
      />
    );
  }

  return (
    <ToolPage slug="markitdown" wide>
      <MarkItDown />
    </ToolPage>
  );
}

export default MarkItDownPage;
