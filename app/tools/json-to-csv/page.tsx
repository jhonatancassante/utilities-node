import ToolPage from "@/components/ToolPage";
import { getToolBySlug } from "@/configs/tools.ts";
import JsonToCsv from "@/features/json-to-csv/components/JsonToCsv";

const tool = getToolBySlug("json-to-csv")!;

export const metadata = { title: tool.title, description: tool.description };

function JsonToCsvPage() {
  return (
    <ToolPage slug="json-to-csv" wide>
      <JsonToCsv />
    </ToolPage>
  );
}

export default JsonToCsvPage;
