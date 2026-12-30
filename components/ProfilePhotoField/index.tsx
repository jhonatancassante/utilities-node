"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Camera, User } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldTitle,
} from "@/components/ui/field";
import PhotoCropper, { type ImageSize } from "./PhotoCropper.tsx";

const MAX_FILE_SIZE = 2 * 1024 * 1024;
const MIN_DIMENSION = 128;
const MAX_DIMENSION = 2048;

type ProfilePhotoFieldProps = {
  value: string;
  initialUrl?: string;
  onChange: (dataUrl: string) => void;
};

// Escolha e recorte da foto de perfil. `value` é a imagem recortada (data URL).
function ProfilePhotoField({
  value,
  initialUrl,
  onChange,
}: ProfilePhotoFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [cropSource, setCropSource] = useState("");
  const [imageSize, setImageSize] = useState<ImageSize | null>(null);
  const preview = value || initialUrl;

  useEffect(
    () => () => {
      if (cropSource) {
        URL.revokeObjectURL(cropSource);
      }
    },
    [cropSource],
  );

  function closeCropper() {
    setCropSource("");
    setImageSize(null);
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) {
      return;
    }

    setError("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Selecione uma imagem JPEG, PNG ou WebP.");
      input.value = "";
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError("A imagem deve ter no máximo 2 MB.");
      input.value = "";
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      if (
        image.naturalWidth < MIN_DIMENSION ||
        image.naturalHeight < MIN_DIMENSION ||
        image.naturalWidth > MAX_DIMENSION ||
        image.naturalHeight > MAX_DIMENSION
      ) {
        URL.revokeObjectURL(objectUrl);
        setError("A largura e a altura devem ficar entre 128 e 2048 pixels.");
        input.value = "";
        return;
      }
      setImageSize({
        width: image.naturalWidth,
        height: image.naturalHeight,
      });
      setCropSource(objectUrl);
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      setError("O arquivo selecionado não contém uma imagem válida.");
      input.value = "";
    };
    image.src = objectUrl;
    input.value = "";
  }

  return (
    <Field data-invalid={Boolean(error)}>
      <FieldTitle>Foto de perfil</FieldTitle>
      <div className="flex items-center gap-4 max-[401px]:flex-col max-[401px]:items-start">
        <Avatar className="size-22">
          <AvatarImage src={preview} alt="Prévia da foto de perfil" />
          <AvatarFallback>
            <User className="size-7" />
          </AvatarFallback>
        </Avatar>
        <FieldContent className="items-start gap-1.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => inputRef.current?.click()}
          >
            <Camera />
            {preview ? "Trocar imagem" : "Escolher imagem"}
          </Button>
          <input
            ref={inputRef}
            type="file"
            hidden
            aria-label="Foto de perfil"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
          />
          <FieldDescription className="text-xs">
            JPEG, PNG ou WebP, de até 2 MB e de 128 a 2048 px. Você poderá mover
            e ampliar a imagem antes de salvar.
          </FieldDescription>
        </FieldContent>
      </div>
      <FieldError>{error}</FieldError>

      {cropSource && imageSize && (
        <PhotoCropper
          source={cropSource}
          imageSize={imageSize}
          onCancel={closeCropper}
          onCrop={(dataUrl) => {
            onChange(dataUrl);
            closeCropper();
          }}
          onError={setError}
        />
      )}
    </Field>
  );
}

export default ProfilePhotoField;
