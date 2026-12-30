import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import NextImage from "next/image";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldTitle } from "@/components/ui/field";
import { Slider } from "@/components/ui/slider";

const VIEWPORT_SIZE = 280;
const OUTPUT_SIZE = 1024;
const KEYBOARD_STEP = 10;
const KEYBOARD_MOVES: Record<string, [x: number, y: number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

export type ImageSize = { width: number; height: number };

type PhotoCropperProps = {
  source: string;
  imageSize: ImageSize;
  onCancel: () => void;
  onCrop: (dataUrl: string) => void;
  onError: (message: string) => void;
};

function PhotoCropper({
  source,
  imageSize,
  onCancel,
  onCrop,
  onError,
}: PhotoCropperProps) {
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [viewportSize, setViewportSize] = useState(VIEWPORT_SIZE);
  const cropViewportRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  const scale =
    Math.max(viewportSize / imageSize.width, viewportSize / imageSize.height) *
    zoom;
  const imageWidth = imageSize.width * scale;
  const imageHeight = imageSize.height * scale;
  const maxOffsetX = Math.max(0, (imageWidth - viewportSize) / 2);
  const maxOffsetY = Math.max(0, (imageHeight - viewportSize) / 2);
  const safeOffset = {
    x: Math.min(maxOffsetX, Math.max(-maxOffsetX, offset.x)),
    y: Math.min(maxOffsetY, Math.max(-maxOffsetY, offset.y)),
  };
  const imageLeft = (viewportSize - imageWidth) / 2 + safeOffset.x;
  const imageTop = (viewportSize - imageHeight) / 2 + safeOffset.y;

  useEffect(() => {
    // `offsetWidth` ignora a animação de entrada do diálogo, que muda a escala.
    setViewportSize(cropViewportRef.current?.offsetWidth ?? VIEWPORT_SIZE);
  }, []);

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      offsetX: safeOffset.x,
      offsetY: safeOffset.y,
    };
  }

  function handlePointerMove(event: PointerEvent) {
    if (!dragRef.current || dragRef.current.pointerId !== event.pointerId) {
      return;
    }
    setOffset({
      x: dragRef.current.offsetX + event.clientX - dragRef.current.startX,
      y: dragRef.current.offsetY + event.clientY - dragRef.current.startY,
    });
  }

  function handlePointerUp() {
    dragRef.current = null;
  }

  function handleKeyDown(event: KeyboardEvent) {
    const move = KEYBOARD_MOVES[event.key];
    if (!move) {
      return;
    }
    event.preventDefault();
    setOffset({
      x: safeOffset.x + move[0] * KEYBOARD_STEP,
      y: safeOffset.y + move[1] * KEYBOARD_STEP,
    });
  }

  function handleCrop() {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = OUTPUT_SIZE;
      canvas.height = OUTPUT_SIZE;
      const context = canvas.getContext("2d");
      if (!context) {
        onError("Não foi possível preparar o recorte.");
        return;
      }
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);
      const sourceX = Math.max(0, -imageLeft / scale);
      const sourceY = Math.max(0, -imageTop / scale);
      const sourceSize = viewportSize / scale;

      context.drawImage(
        image,
        sourceX,
        sourceY,
        sourceSize,
        sourceSize,
        0,
        0,
        OUTPUT_SIZE,
        OUTPUT_SIZE,
      );
      onCrop(canvas.toDataURL("image/jpeg", 0.92));
    };
    image.onerror = () => onError("Não foi possível preparar o recorte.");
    image.src = source;
  }

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onCancel()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Ajustar foto de perfil</DialogTitle>
          <DialogDescription>
            Arraste a imagem, ou use as setas do teclado, para posicionar o
            rosto dentro do círculo.
          </DialogDescription>
        </DialogHeader>
        <div
          ref={cropViewportRef}
          className="relative mx-auto aspect-square w-full max-w-70 cursor-grab touch-none overflow-hidden rounded-full bg-media-bg outline-none select-none focus-visible:ring-4 focus-visible:ring-ring active:cursor-grabbing"
          role="group"
          tabIndex={0}
          aria-label="Posição da foto"
          onKeyDown={handleKeyDown}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onLostPointerCapture={handlePointerUp}
        >
          <NextImage
            className="pointer-events-none absolute max-w-none select-none"
            src={source}
            alt="Imagem sendo ajustada"
            width={imageSize.width}
            height={imageSize.height}
            unoptimized
            draggable={false}
            style={{
              width: imageWidth,
              height: imageHeight,
              left: imageLeft,
              top: imageTop,
            }}
          />
          <span
            className="pointer-events-none absolute inset-0 rounded-full border-2 border-white/90"
            aria-hidden="true"
          />
        </div>
        <Field>
          <FieldTitle id="photo-zoom">Zoom</FieldTitle>
          <Slider
            aria-labelledby="photo-zoom"
            min={1}
            max={3}
            step={0.01}
            value={[zoom]}
            onValueChange={(value) => setZoom([value].flat()[0]!)}
          />
        </Field>
        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
          <Button onClick={handleCrop}>Usar esta foto</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default PhotoCropper;
