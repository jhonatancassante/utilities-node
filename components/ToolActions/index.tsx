import type { ReactNode } from "react";

// Linha dos botões de uma ferramenta.
function ToolActions({ children }: { children: ReactNode }) {
  return (
    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
      {children}
    </div>
  );
}

export default ToolActions;
