"use client";

import { useId } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";

const LINK_CLASS = "px-0 text-sm font-semibold underline";

// Escolha das colunas que entram no arquivo convertido.
function ColumnsPicker({
  title,
  fields,
  selected,
  onChange,
}: {
  title: string;
  fields: string[];
  selected: string[];
  onChange: (selected: string[]) => void;
}) {
  const id = useId();

  return (
    <div role="group" aria-labelledby={`${id}-title`}>
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <span id={`${id}-title`} className="text-sm font-semibold">
          {title}
        </span>
        <div className="flex gap-3">
          <Button
            size="xs"
            variant="link"
            className={LINK_CLASS}
            onClick={() => onChange(fields)}
            disabled={!fields.length}
          >
            Selecionar todas
          </Button>
          <Button
            size="xs"
            variant="link"
            className={LINK_CLASS}
            onClick={() => onChange([])}
            disabled={!fields.length}
          >
            Limpar seleção
          </Button>
        </div>
      </div>

      {fields.length > 0 ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(180px,100%),1fr))] gap-2.5 rounded-lg border p-3.5">
          {fields.map((field, index) => (
            <Field
              key={index}
              orientation="horizontal"
              className="items-start gap-2"
            >
              <Checkbox
                id={`${id}-${index}`}
                checked={selected.includes(field)}
                onCheckedChange={(checked) =>
                  onChange(
                    checked
                      ? [...selected, field]
                      : selected.filter((item) => item !== field),
                  )
                }
              />
              <FieldLabel
                htmlFor={`${id}-${index}`}
                className="-mt-0.5 min-w-0 font-normal wrap-anywhere"
              >
                {field.trim() ? field : `(coluna ${index + 1})`}
              </FieldLabel>
            </Field>
          ))}
        </div>
      ) : (
        <FieldDescription>
          Nenhuma coluna identificada nesta linha de cabeçalho.
        </FieldDescription>
      )}
    </div>
  );
}

export default ColumnsPicker;
