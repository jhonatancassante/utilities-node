"use client";

import { useEffect, useRef, type ComponentProps, type ReactNode } from "react";

import Stepper from "@/components/Stepper";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type WizardDialogProps = ComponentProps<typeof Stepper> & {
  title: string;
  description?: string;
  // Muda a cada etapa: o conteúdo volta ao topo em vez de manter a rolagem.
  scrollKey: string;
  // Nome do conteúdo de uma etapa sem campos: sem um foco nele, quem usa o teclado
  // não consegue rolar.
  contentLabel?: string;
  footer: ReactNode;
  children: ReactNode;
  onExit: () => void;
};

// Passo a passo da ficha em tela cheia: etapas em cima, conteúdo que rola no meio e
// botões sempre à vista embaixo. Escape chama `onExit`; clicar fora não fecha.
function WizardDialog({
  title,
  description,
  scrollKey,
  contentLabel,
  footer,
  children,
  onExit,
  ...stepperProps
}: WizardDialogProps) {
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
  }, [scrollKey]);

  return (
    <Dialog open disablePointerDismissal onOpenChange={onExit}>
      <DialogContent
        showCloseButton={false}
        className="h-dvh max-h-dvh max-w-full grid-cols-1 grid-rows-[auto_minmax(0,1fr)_auto] gap-0 overflow-hidden rounded-none bg-background p-0 sm:max-w-full md:h-[calc(100dvh-2rem)] md:max-h-230 md:max-w-275 md:rounded-xl"
      >
        <DialogHeader className="min-w-0 border-b bg-card px-4 pt-4 pb-2 sm:px-6">
          <DialogTitle className="text-lg font-semibold">{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
          <Stepper {...stepperProps} />
        </DialogHeader>
        <div
          ref={bodyRef}
          className="flex min-w-0 flex-col gap-4 overflow-y-auto p-4 -outline-offset-3 sm:p-6"
          {...(contentLabel
            ? { tabIndex: 0, role: "region", "aria-label": contentLabel }
            : {})}
        >
          {children}
        </div>
        <footer className="flex flex-wrap items-center gap-3 border-t bg-card px-4 py-3 sm:px-6">
          {footer}
        </footer>
      </DialogContent>
    </Dialog>
  );
}

export default WizardDialog;
