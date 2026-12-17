// pages/tools/markitdown/index.js
import ToolPage from "@/components/ToolPage";
import MarkItDown from "@/features/markitdown/components/MarkItDown";

function MarkItDownPage() {
  return (
    <ToolPage slug="markitdown" wide>
      <MarkItDown />
    </ToolPage>
  );
}

export default MarkItDownPage;
