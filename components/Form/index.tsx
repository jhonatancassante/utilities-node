"use client";

import type { ReactNode } from "react";
import {
  FormProvider,
  useFormContext,
  type FieldValues,
  type UseFormReturn,
} from "react-hook-form";
import type { LucideIcon } from "lucide-react";

import BusyButton from "@/components/BusyButton";
import { FieldGroup } from "@/components/ui/field";
import { showError } from "@/lib/client/feedback.ts";

type FormProps<Values extends FieldValues> = {
  form: UseFormReturn<Values>;
  onSubmit: (values: Values) => Promise<unknown>;
  children: ReactNode;
};

// Agrupa os campos e envia tudo junto. `form` vem do `useForm` do React Hook Form, e
// cada campo se liga a ele pelo `name`. Campo inválido recebe o foco e não deixa
// enviar; o erro que `onSubmit` lançar abre no diálogo de erros. Durante o envio, os
// campos ficam só para leitura: `disabled` tiraria o foco.
function Form<Values extends FieldValues>({
  form,
  onSubmit,
  children,
}: FormProps<Values>) {
  async function submit(values: Values) {
    try {
      await onSubmit(values);
    } catch (error) {
      showError(error);
    }
  }

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(submit)} noValidate>
        <FieldGroup className="gap-5 text-left">{children}</FieldGroup>
      </form>
    </FormProvider>
  );
}

// Botão de enviar do `Form`. Durante o envio, mostra `pendingLabel` e não aceita outro
// clique, sem perder o foco. `onlyChanges`: só libera depois que algum campo mudou.
export function SubmitButton({
  icon,
  pendingLabel,
  onlyChanges = false,
  disabled = false,
  children,
}: {
  icon: LucideIcon;
  pendingLabel: string;
  onlyChanges?: boolean;
  disabled?: boolean;
  children: ReactNode;
}) {
  const { isSubmitting, isDirty } = useFormContext().formState;

  return (
    <BusyButton
      type="submit"
      size="lg"
      icon={icon}
      isBusy={isSubmitting}
      busyLabel={pendingLabel}
      disabled={disabled || (onlyChanges && !isDirty)}
    >
      {children}
    </BusyButton>
  );
}

export default Form;
