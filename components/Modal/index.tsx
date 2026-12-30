"use client";

import type { ReactNode } from "react";
import { cn } from "cn";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// Janela das telas ainda não convertidas, já com a peça do shadcn/ui. As telas
// novas usam `ui/dialog` direto.
function Modal({
  title,
  children,
  onClose,
  wide = false,
  closeOnBackdrop = true,
  closeOnEscape = true,
  showCloseButton = true,
}: {
  title: ReactNode;
  children: ReactNode;
  onClose: () => void;
  wide?: boolean;
  closeOnBackdrop?: boolean;
  closeOnEscape?: boolean;
  showCloseButton?: boolean;
}) {
  return (
    <Dialog
      open
      disablePointerDismissal={!closeOnBackdrop}
      onOpenChange={(_open, { reason }) => {
        if (closeOnEscape || reason !== "escape-key") {
          onClose();
        }
      }}
    >
      <DialogContent
        showCloseButton={showCloseButton}
        className={cn("gap-5 text-base sm:max-w-130", wide && "sm:max-w-190")}
      >
        <DialogHeader>
          <DialogTitle className="pr-8 text-xl leading-snug font-bold">
            {title}
          </DialogTitle>
        </DialogHeader>
        <div className="min-w-0">{children}</div>
      </DialogContent>
    </Dialog>
  );
}

export default Modal;
