import type { ComponentProps, ReactNode } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FieldDescription, FieldError } from "@/components/ui/field";

// Bloco de campos com erro: o leitor de tela anuncia o motivo ao entrar nele.
export const getErrorProps = (
  label: string | undefined,
  error: string | undefined,
  errorId: string | undefined,
) =>
  error
    ? { role: "group", "aria-label": label, "aria-describedby": errorId }
    : {};

type SheetSectionProps = {
  title: string;
  description: ReactNode;
  error?: string;
  errorId?: string;
  children: ReactNode;
};

// Seção da ficha com título, descrição e conteúdo. O `error` aparece no fim, para o
// que não pertence a um campo só.
function SheetSection({
  title,
  description,
  error,
  errorId,
  children,
}: SheetSectionProps) {
  return (
    // `shrink-0`: dentro do passo a passo, quem rola é a etapa, não o cartão.
    <Card
      className="shrink-0 max-sm:[--card-spacing:--spacing(4)] [&_h3]:text-sm [&_h3]:font-semibold"
      {...getErrorProps(title, error, errorId)}
    >
      <CardHeader>
        <CardTitle>
          <h2 className="text-lg font-semibold">{title}</h2>
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="gap-4">
        {children}
        <FieldError id={errorId}>{error}</FieldError>
      </CardContent>
    </Card>
  );
}

type SheetSubSectionProps = {
  as?: "div" | "section";
  label?: string;
  error?: string;
  errorId?: string;
  children: ReactNode;
};

// Bloco separado por uma linha dentro de uma seção. O título (h3) vai como
// filho, junto com o texto de apoio e os campos. Com `error`, passe também o
// `label`, que dá nome ao bloco no leitor de tela.
export function SheetSubSection({
  as: Tag = "div",
  label,
  error,
  errorId,
  children,
}: SheetSubSectionProps) {
  return (
    <Tag
      className="flex flex-col gap-3 not-first:border-t not-first:pt-5"
      {...getErrorProps(label, error, errorId)}
    >
      {children}
      <FieldError id={errorId}>{error}</FieldError>
    </Tag>
  );
}

// Texto de apoio em tom secundário.
export function SheetHelper({ children }: { children: ReactNode }) {
  return <FieldDescription>{children}</FieldDescription>;
}

// Grade de dois campos por linha (uma coluna no celular).
export function SheetFieldGrid({ children, ...props }: ComponentProps<"div">) {
  return (
    <div className="grid items-start gap-4 *:min-w-0 sm:grid-cols-2" {...props}>
      {children}
    </div>
  );
}

export default SheetSection;
