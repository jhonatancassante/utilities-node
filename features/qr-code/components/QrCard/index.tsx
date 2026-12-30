import { QRCodeCanvas } from "qrcode.react";
import { Smartphone } from "lucide-react";

export type QrColors = Record<"qr" | "bg" | "border" | "text", string>;

const QR_SIZE = 260;

// `ref` aponta para o container inteiro: é ele que vira a imagem baixada.
function QrCard({
  ref,
  value,
  colors,
}: {
  ref: React.Ref<HTMLDivElement>;
  value: string;
  colors: QrColors;
}) {
  return (
    <div className="mx-auto w-90 max-w-full p-5 max-[401px]:p-2.5" ref={ref}>
      {/* Fundo sempre branco por fora do QR: mantém a leitura em qualquer tema. */}
      <div
        className="overflow-hidden rounded-lg border-12 bg-paper p-3.75 shadow-md max-[401px]:border-8 max-[401px]:p-2.5"
        style={{ borderColor: colors.border }}
      >
        <QRCodeCanvas
          value={value}
          size={QR_SIZE}
          level="H"
          marginSize={0}
          fgColor={colors.qr}
          bgColor={colors.bg}
          title={`QR Code para ${value}`}
          style={{ width: "100%", height: "auto" }}
        />
      </div>

      <div
        className="mt-3.75 flex items-center justify-center gap-3.75 rounded-[50px] p-3 font-heading text-[clamp(1.1rem,4vw,1.9rem)] font-bold uppercase"
        style={{ backgroundColor: colors.border, color: colors.text }}
      >
        <Smartphone className="size-[1em]" />
        <span>Escaneie-me</span>
      </div>
    </div>
  );
}

export default QrCard;
