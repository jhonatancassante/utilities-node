import ToolPage from "@/components/ToolPage";
import { getToolBySlug } from "@/configs/tools.ts";
import PdfSplitter from "@/features/pdf-splitter/components/PdfSplitter";

const tool = getToolBySlug("pdf-splitter")!;

export const metadata = { title: tool.title, description: tool.description };

function PdfSplitterPage() {
  return (
    <ToolPage wide slug="pdf-splitter">
      <PdfSplitter />
    </ToolPage>
  );
}

export default PdfSplitterPage;
