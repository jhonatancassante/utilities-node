// Aviso em destaque amarelo com uma lista de itens. A lista tem altura máxima
// e rolagem própria, para continuar legível mesmo com centenas de itens.
import { TriangleAlert } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

function WarningList({ title, items }: { title: string; items?: string[] }) {
  if (!items || items.length === 0) {
    return null;
  }

  return (
    <Alert variant="warning" role="status" className="mt-5">
      <TriangleAlert />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>
        <ul
          className="max-h-45 list-disc overflow-y-auto py-1 pl-5 wrap-anywhere"
          tabIndex={0}
          aria-label={title}
        >
          {items.map((item, index) => (
            <li key={`${index}-${item}`} className="mt-1.5">
              {item}
            </li>
          ))}
        </ul>
      </AlertDescription>
    </Alert>
  );
}

export default WarningList;
