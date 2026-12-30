import type { ReactNode } from "react";

import { FieldGroup } from "@/components/ui/field";

// Aviso com barra lateral usado ao longo da evolução do personagem.
function ProgressionNote({ children }: { children: ReactNode }) {
  return (
    <p className="border-l-3 pl-3 text-sm leading-relaxed text-muted-foreground">
      {children}
    </p>
  );
}

// Agrupa os campos de escolha de uma classe em um nível.
export function ClassChoiceFields({ children }: { children: ReactNode }) {
  return (
    <FieldGroup className="gap-3 rounded-lg border p-3">{children}</FieldGroup>
  );
}

export default ProgressionNote;
