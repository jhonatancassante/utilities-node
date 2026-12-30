"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import { cn } from "cn";
import { ImageOff } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";

export type EnlargedImage = {
  src: string;
  title: string;
  description: ReactNode;
  width: number;
  height: number;
};

// Imagem ampliada. Sem `image`, a janela fica fechada.
function ImageDialog({
  image,
  onClose,
}: {
  image: EnlargedImage | null;
  onClose: () => void;
}) {
  // Continua com a última imagem enquanto a janela some.
  const [shown, setShown] = useState(image);

  if (image && image !== shown) {
    setShown(image);
  }

  return (
    <Dialog open={Boolean(image)} onOpenChange={(open) => !open && onClose()}>
      {shown && (
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-130">
          <DialogHeader className="pr-8">
            <DialogTitle>{shown.title}</DialogTitle>
            <DialogDescription>{shown.description}</DialogDescription>
          </DialogHeader>
          <EnlargedPicture key={shown.src} image={shown} />
        </DialogContent>
      )}
    </Dialog>
  );
}

// Separada para `status` durar o mesmo que a imagem na tela.
function EnlargedPicture({ image }: { image: EnlargedImage }) {
  const [status, setStatus] = useState("loading");

  return (
    <div
      className="relative mx-auto"
      // A imagem inteira cabe na tela, na largura e na altura.
      style={{
        aspectRatio: `${image.width} / ${image.height}`,
        width: `min(100%, 70dvh * ${image.width / image.height})`,
      }}
    >
      {status === "loading" && (
        <Skeleton
          className="absolute inset-0 rounded-xl"
          role="status"
          aria-label="Carregando imagem ampliada"
        />
      )}
      {status === "error" ? (
        <p
          className="grid size-full place-content-center justify-items-center gap-3 rounded-xl border text-center text-sm text-muted-foreground"
          role="alert"
        >
          <ImageOff className="size-8" />
          Não foi possível carregar a imagem ampliada.
        </p>
      ) : (
        <Image
          className={cn(
            "size-full rounded-xl object-contain transition-opacity",
            status === "loading" && "opacity-0",
          )}
          src={image.src}
          alt={image.title}
          width={image.width}
          height={image.height}
          unoptimized
          priority
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("error")}
        />
      )}
    </div>
  );
}

export default ImageDialog;
