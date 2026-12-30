"use client";

import type { ComponentProps } from "react";
import { LoaderCircle, type LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

type BusyButtonProps = ComponentProps<typeof Button> & {
  icon: LucideIcon;
  isBusy: boolean;
  busyLabel: string;
};

// Botão de uma ação demorada: enquanto ela corre, gira, muda o texto e não
// aceita outro clique, sem perder o foco.
function BusyButton({
  icon: Icon,
  isBusy,
  busyLabel,
  disabled = false,
  children,
  ...props
}: BusyButtonProps) {
  return (
    <Button {...props} disabled={isBusy || disabled} focusableWhenDisabled>
      {isBusy ? <LoaderCircle className="animate-spin" /> : <Icon />}
      {isBusy ? busyLabel : children}
    </Button>
  );
}

export default BusyButton;
