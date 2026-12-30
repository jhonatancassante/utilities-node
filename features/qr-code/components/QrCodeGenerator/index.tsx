"use client";

import { useEffect, useRef, useState } from "react";
import { Download, QrCode, Trash2 } from "lucide-react";

import BusyButton from "@/components/BusyButton";
import HelpToggle from "@/components/HelpToggle";
import ToolActions from "@/components/ToolActions";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { downloadElementAsPng } from "@/features/qr-code/lib/download.ts";
import { normalizeUrl } from "@/features/qr-code/lib/url.ts";
import ColorField from "@/features/qr-code/components/ColorField";
import QrCard, { type QrColors } from "@/features/qr-code/components/QrCard";

const DEFAULT_COLORS: QrColors = Object.freeze({
  qr: "#000000",
  bg: "#ffffff",
  border: "#2554c7",
  text: "#ffffff",
});

const COLOR_FIELDS: { key: keyof QrColors; label: string }[] = [
  { key: "qr", label: "Cor do QR Code:" },
  { key: "bg", label: "Cor do fundo:" },
  { key: "border", label: "Cor da borda:" },
  { key: "text", label: "Cor do texto:" },
];

function QrCodeGenerator() {
  const [url, setUrl] = useState("");
  const [colors, setColors] = useState(DEFAULT_COLORS);
  // O QR só muda ao clicar em "Gerar": guardamos o que foi gerado.
  const [generated, setGenerated] = useState<{
    value: string;
    colors: QrColors;
  } | null>(null);
  const [error, setError] = useState("");
  const [isDownloading, setIsDownloading] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (generated) {
      cardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [generated]);

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const result = normalizeUrl(url);
    if (!result.ok) {
      setError(result.error);
      inputRef.current?.focus();
      return;
    }

    setError("");
    setGenerated({ value: result.value, colors });
  }

  function handleColorChange(key: keyof QrColors, value: string) {
    setColors((current) => ({ ...current, [key]: value }));
  }

  async function handleDownload() {
    if (!cardRef.current) {
      return;
    }

    setIsDownloading(true);
    try {
      await downloadElementAsPng(cardRef.current);
    } catch {
      setError("Não foi possível gerar a imagem. Tente novamente.");
    } finally {
      setIsDownloading(false);
    }
  }

  function handleClear() {
    setUrl("");
    setColors(DEFAULT_COLORS);
    setGenerated(null);
    setError("");
    inputRef.current?.focus();
  }

  return (
    <div>
      <HelpToggle>
        <strong>Como funciona:</strong> digite o link que deseja codificar,
        escolha as cores e clique em &quot;Gerar QR Code&quot;. Depois, baixe a
        imagem com fundo transparente.
      </HelpToggle>

      <form onSubmit={handleSubmit} noValidate>
        <Field data-invalid={Boolean(error)}>
          <FieldLabel htmlFor="qr-url">Link a codificar</FieldLabel>
          <Input
            id="qr-url"
            ref={inputRef}
            type="text"
            inputMode="url"
            autoComplete="url"
            placeholder="Digite o link que deseja codificar..."
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "qr-error" : undefined}
          />
          {error && <FieldError id="qr-error">{error}</FieldError>}
        </Field>

        <div className="mt-6 grid grid-cols-2 gap-x-8 gap-y-3 max-xs:grid-cols-1">
          {COLOR_FIELDS.map(({ key, label }) => (
            <ColorField
              key={key}
              id={`qr-color-${key}`}
              label={label}
              value={colors[key]}
              onChange={(value) => handleColorChange(key, value)}
            />
          ))}
        </div>

        <ToolActions>
          <Button type="submit">
            <QrCode />
            Gerar QR Code
          </Button>
        </ToolActions>
      </form>

      {generated && (
        <>
          <div className="mt-6">
            <QrCard
              ref={cardRef}
              value={generated.value}
              colors={generated.colors}
            />
          </div>

          <ToolActions>
            <BusyButton
              onClick={handleDownload}
              icon={Download}
              isBusy={isDownloading}
              busyLabel="Gerando imagem..."
            >
              Download QR Code
            </BusyButton>
            <Button variant="destructive" onClick={handleClear}>
              <Trash2 />
              Limpar
            </Button>
          </ToolActions>
        </>
      )}
    </div>
  );
}

export default QrCodeGenerator;
