"use client";

import { useState } from "react";
import { Save } from "lucide-react";

import BusyButton from "@/components/BusyButton";
import ProfilePhotoField from "@/components/ProfilePhotoField";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { CurrentUser } from "@/lib/client/api.ts";
import { showError } from "@/lib/client/feedback.ts";

type PhotoDialogProps = {
  user: CurrentUser;
  onSave: (profilePhoto: string) => Promise<void>;
  onClose: () => void;
};

function PhotoDialog({ user, onSave, onClose }: PhotoDialogProps) {
  const [profilePhoto, setProfilePhoto] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function handleSave() {
    setIsSaving(true);

    try {
      await onSave(profilePhoto);
      onClose();
    } catch (error) {
      showError(error);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(isOpen) => !isOpen && !isSaving && onClose()}
      // Um clique fora do diálogo perderia a foto escolhida.
      disablePointerDismissal
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Alterar foto de perfil</DialogTitle>
          <DialogDescription>
            Escolha uma imagem e ajuste o enquadramento antes de salvar.
          </DialogDescription>
        </DialogHeader>
        <ProfilePhotoField
          value={profilePhoto}
          initialUrl={user.profile_photo_url}
          onChange={setProfilePhoto}
        />
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isSaving}>
            Cancelar
          </Button>
          <BusyButton
            icon={Save}
            isBusy={isSaving}
            busyLabel="Salvando..."
            disabled={!profilePhoto}
            onClick={handleSave}
          >
            Salvar foto
          </BusyButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default PhotoDialog;
