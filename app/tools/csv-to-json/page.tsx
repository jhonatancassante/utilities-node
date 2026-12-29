import ToolPage from "@/components/ToolPage";
import { getToolBySlug } from "@/configs/tools.ts";
import CsvToJson from "@/features/csv-to-json/components/CsvToJson";

const tool = getToolBySlug("csv-to-json")!;

export const metadata = { title: tool.title, description: tool.description };

function CsvToJsonPage() {
  return (
    <ToolPage slug="csv-to-json" wide>
      <CsvToJson />
    </ToolPage>
  );
}

export default CsvToJsonPage;
