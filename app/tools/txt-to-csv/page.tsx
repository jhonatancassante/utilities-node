import ToolPage from "@/components/ToolPage";
import { getToolBySlug } from "@/configs/tools.ts";
import TxtToCsv from "@/features/txt-to-csv/components/TxtToCsv";

const tool = getToolBySlug("txt-to-csv")!;

export const metadata = { title: tool.title, description: tool.description };

function TxtToCsvPage() {
  return (
    <ToolPage slug="txt-to-csv" wide>
      <TxtToCsv />
    </ToolPage>
  );
}

export default TxtToCsvPage;
