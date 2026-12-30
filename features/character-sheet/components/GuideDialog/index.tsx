"use client";

import type { ComponentProps, ReactNode } from "react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// Janela de consulta (guia de uma opção, descrição de um poder, usos de uma perícia) ou de
// escolha de um parceiro.
// No celular sobe de baixo da tela, ao alcance do polegar. O rodapé continua à vista
// enquanto o texto rola.
function GuideDialog({
  title,
  regionLabel = "Descrição",
  children,
  footer,
  initialFocus,
  onClose,
}: {
  title: ReactNode;
  regionLabel?: string;
  children: ReactNode;
  footer?: ReactNode;
  // Campo que recebe o foco ao abrir, em vez do primeiro botão.
  initialFocus?: ComponentProps<typeof DialogContent>["initialFocus"];
  onClose: () => void;
}) {
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent
        initialFocus={initialFocus}
        className="grid-rows-[auto_minmax(0,1fr)_auto] gap-0 overflow-hidden p-0 max-sm:top-auto max-sm:bottom-0 max-sm:max-w-full max-sm:translate-y-0 max-sm:rounded-b-none sm:max-w-190"
      >
        <DialogHeader className="border-b p-4 pr-14 sm:px-6">
          <DialogTitle className="text-lg leading-snug font-semibold">
            {title}
          </DialogTitle>
        </DialogHeader>
        {/* Sem um foco no texto, quem usa o teclado não consegue rolá-lo. */}
        <div
          className="flex min-w-0 flex-col gap-5 overflow-y-auto p-4 -outline-offset-3 sm:p-6"
          tabIndex={0}
          role="region"
          aria-label={regionLabel}
        >
          {children}
        </div>
        {footer && <div className="border-t p-4 sm:px-6">{footer}</div>}
      </DialogContent>
    </Dialog>
  );
}

export default GuideDialog;
