import ToolPage from "@/components/ToolPage";
import { getToolBySlug } from "@/configs/tools.ts";
import ArGenerator from "@/features/ar-generator/components/ArGenerator";

const tool = getToolBySlug("ar-generator")!;

export const metadata = { title: tool.title, description: tool.description };

export default function ArGeneratorPage() {
  return (
    <ToolPage slug="ar-generator" wide>
      <ArGenerator />
    </ToolPage>
  );
}
