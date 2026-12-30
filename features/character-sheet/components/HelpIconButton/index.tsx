import { CircleHelp } from "lucide-react";

import Hint from "@/components/Hint";
import { Button } from "@/components/ui/button";

type HelpIconButtonProps = {
  expanded: boolean;
  controls: string;
  subject: string;
  onClick: () => void;
};

// Botão "?" que mostra ou oculta um texto explicativo.
function HelpIconButton({
  expanded,
  controls,
  subject,
  onClick,
}: HelpIconButtonProps) {
  return (
    <Hint label="Como funciona?">
      <Button
        variant="ghost"
        size="icon-sm"
        className="text-muted-foreground"
        aria-expanded={expanded}
        aria-controls={controls}
        aria-label={`${expanded ? "Ocultar" : "Mostrar"} explicação sobre ${subject}`}
        onClick={onClick}
      >
        <CircleHelp />
      </Button>
    </Hint>
  );
}

export default HelpIconButton;
