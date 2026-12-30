"use client";

import { CircleAlertIcon } from "lucide-react";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Toaster } from "@/components/ui/toast";
import { errorDialog, type ErrorMessage } from "@/lib/client/feedback.ts";

// Fica no layout.tsx. As telas chamam `showSuccess` e `showError`, de
// lib/client/feedback.ts.
function Notifications() {
  return (
    <>
      <Toaster limit={3} />
      <AlertDialog handle={errorDialog}>
        {({ payload }: { payload: unknown }) => (
          <ErrorContent error={payload as ErrorMessage | undefined} />
        )}
      </AlertDialog>
    </>
  );
}

function ErrorContent({ error }: { error?: ErrorMessage }) {
  return (
    <AlertDialogContent>
      <AlertDialogHeader className="sm:grid-cols-[auto_1fr]">
        <AlertDialogMedia className="bg-destructive/10 text-destructive">
          <CircleAlertIcon />
        </AlertDialogMedia>
        <AlertDialogTitle>Não foi possível concluir</AlertDialogTitle>
        <AlertDialogDescription className="wrap-anywhere">
          <span className="block text-foreground">{error?.message}</span>
          {error?.action && <span className="mt-2 block">{error.action}</span>}
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel variant="default">Entendi</AlertDialogCancel>
      </AlertDialogFooter>
    </AlertDialogContent>
  );
}

export default Notifications;
