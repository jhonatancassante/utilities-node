import ToolPage from "@/components/ToolPage";
import { getToolBySlug } from "@/configs/tools.ts";
import PdfMerger from "@/features/pdf-merger/components/PdfMerger";

const tool = getToolBySlug("pdf-merger")!;

export const metadata = { title: tool.title, description: tool.description };

function PdfMergerPage() {
  return (
    <ToolPage wide slug="pdf-merger">
      <PdfMerger />
    </ToolPage>
  );
}

export default PdfMergerPage;
