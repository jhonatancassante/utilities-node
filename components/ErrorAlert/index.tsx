import type { ReactNode } from "react";
import { CircleAlert } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

// Erro que fica na página: o do arquivo enviado ou o de um serviço fora do ar.
function ErrorAlert({
  children,
  action,
  className,
}: {
  children: ReactNode;
  action?: string;
  className?: string;
}) {
  return (
    <Alert variant="destructive" className={className}>
      <CircleAlert />
      <AlertTitle className="wrap-anywhere">{children}</AlertTitle>
      {action && <AlertDescription>{action}</AlertDescription>}
    </Alert>
  );
}

export default ErrorAlert;
