import ToolPage from "@/components/ToolPage";
import { getToolBySlug } from "@/configs/tools.ts";
import QrCodeGenerator from "@/features/qr-code/components/QrCodeGenerator";

const tool = getToolBySlug("qr-code")!;

export const metadata = { title: tool.title, description: tool.description };

function QrCodePage() {
  return (
    <ToolPage wide slug="qr-code">
      <QrCodeGenerator />
    </ToolPage>
  );
}

export default QrCodePage;
