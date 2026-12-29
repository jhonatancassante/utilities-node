import ToolPage from "@/components/ToolPage";
import { getToolBySlug } from "@/configs/tools.ts";
import CpfTester from "@/features/cpf-tester/components/CpfTester";

const tool = getToolBySlug("cpf-tester")!;

export const metadata = { title: tool.title, description: tool.description };

function CpfTesterPage() {
  return (
    <ToolPage slug="cpf-tester" wide>
      <CpfTester />
    </ToolPage>
  );
}

export default CpfTesterPage;
