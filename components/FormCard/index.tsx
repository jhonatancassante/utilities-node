"use client";

import { useId, type ReactNode } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

// Um assunto de um formulário longo, em um cartão. Os campos ficam em doze colunas:
// cada um diz quantas ocupa.
function FormCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  const id = useId();

  return (
    <Card
      role="group"
      aria-labelledby={id}
      className="print:break-inside-avoid"
    >
      <CardHeader>
        <CardTitle>
          <h2 id={id} className="text-lg">
            {title}
          </h2>
        </CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className="grid grid-cols-12 items-start gap-x-4 gap-y-5">
        {children}
      </CardContent>
    </Card>
  );
}

export default FormCard;
