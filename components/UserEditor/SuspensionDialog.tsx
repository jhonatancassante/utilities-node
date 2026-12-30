"use client";

// components/UserEditor/SuspensionDialog.tsx
// Suspensão da conta: por duração ou até uma data.
import { Controller, useForm, useWatch } from "react-hook-form";
import { Clock } from "lucide-react";

import Form, { SubmitButton } from "@/components/Form";
import FormTextField from "@/components/FormTextField";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  getSuspensionEnd,
  SUSPENSION_UNITS,
  type SuspensionUnit,
} from "@/lib/client/suspension.ts";

const MODES = [
  { value: "duration", label: "Por duração" },
  { value: "date", label: "Até uma data" },
];

const AMOUNT_RULES = {
  validate: (value: string) => {
    const amount = Number(value);
    return (
      (Number.isInteger(amount) && amount >= 1 && amount <= 10000) ||
      "Informe uma quantidade inteira entre 1 e 10.000."
    );
  },
};

const DATE_RULES = {
  validate: (value: string) =>
    new Date(value) > new Date() ||
    "Informe uma data e hora futuras para a suspensão.",
};

// Amanhã, nesta hora, como o campo `datetime-local` espera.
function getTomorrow() {
  const date = new Date(Date.now() + 24 * 60 * 60 * 1000);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60 * 1000)
    .toISOString()
    .slice(0, 16);
}

type Values = {
  mode: string;
  amount: string;
  unit: SuspensionUnit;
  date: string;
};

type SuspensionDialogProps = {
  username: string;
  onSubmit: (timeoutUntil: string) => Promise<void>;
  onClose: () => void;
};

function SuspensionDialog({
  username,
  onSubmit,
  onClose,
}: SuspensionDialogProps) {
  const form = useForm<Values>({
    defaultValues: {
      mode: "duration",
      amount: "1",
      unit: "hours",
      date: getTomorrow(),
    },
    mode: "onTouched",
  });
  const { isSubmitting } = form.formState;
  const mode = useWatch({ control: form.control, name: "mode" });

  async function handleSubmit({ mode, amount, unit, date }: Values) {
    const end =
      mode === "date"
        ? new Date(date)
        : getSuspensionEnd(new Date(), Number(amount), unit);
    await onSubmit(end.toISOString());
    onClose();
  }

  return (
    <Dialog
      open
      onOpenChange={(isOpen) => !isOpen && !isSubmitting && onClose()}
      // Um clique fora do diálogo perderia o que foi digitado.
      disablePointerDismissal
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Suspender {username}</DialogTitle>
          <DialogDescription>
            O usuário ficará sem acesso até o prazo escolhido. As sessões atuais
            serão encerradas e não serão reativadas automaticamente.
          </DialogDescription>
        </DialogHeader>
        <Form form={form} onSubmit={handleSubmit}>
          <Controller
            name="mode"
            control={form.control}
            render={({ field: { value, onChange } }) => (
              <FieldSet>
                <FieldLegend variant="label">Prazo</FieldLegend>
                <RadioGroup
                  value={value}
                  onValueChange={onChange}
                  className="flex flex-wrap gap-4"
                >
                  {MODES.map((option) => (
                    <Field
                      key={option.value}
                      orientation="horizontal"
                      className="w-auto"
                    >
                      <RadioGroupItem
                        value={option.value}
                        id={`suspension-${option.value}`}
                      />
                      <FieldLabel htmlFor={`suspension-${option.value}`}>
                        {option.label}
                      </FieldLabel>
                    </Field>
                  ))}
                </RadioGroup>
              </FieldSet>
            )}
          />
          {mode === "duration" ? (
            <div className="grid grid-cols-2 items-start gap-4">
              <FormTextField
                name="amount"
                label="Quantidade"
                rules={AMOUNT_RULES}
                type="number"
                min={1}
                max={10000}
              />
              <Controller
                name="unit"
                control={form.control}
                render={({ field: { value, onChange } }) => (
                  <Field>
                    <FieldLabel htmlFor="unit">Unidade</FieldLabel>
                    <Select
                      items={SUSPENSION_UNITS}
                      value={value}
                      onValueChange={onChange}
                    >
                      <SelectTrigger id="unit" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {SUSPENSION_UNITS.map((unit) => (
                            <SelectItem key={unit.value} value={unit.value}>
                              {unit.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                )}
              />
            </div>
          ) : (
            <FormTextField
              name="date"
              label="Data e hora para liberar o acesso"
              rules={DATE_RULES}
              type="datetime-local"
            />
          )}
          <DialogFooter>
            <Button
              variant="outline"
              size="lg"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <SubmitButton icon={Clock} pendingLabel="Aplicando...">
              Suspender
            </SubmitButton>
          </DialogFooter>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export default SuspensionDialog;
