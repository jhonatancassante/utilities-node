import type { ReactNode } from "react";

// Botões de um formulário longo, presos ao pé da tela enquanto se rola.
function FormActions({ children }: { children: ReactNode }) {
  return (
    <div
      data-slot="form-actions"
      className="sticky bottom-3 z-20 flex justify-end gap-3 rounded-xl border bg-card p-3 shadow-md max-sm:*:flex-1 print:hidden"
    >
      {children}
    </div>
  );
}

export default FormActions;
