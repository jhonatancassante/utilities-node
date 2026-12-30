"use client";

import { Controller, useForm } from "react-hook-form";
import { Save } from "lucide-react";

import FeaturesPicker from "@/components/FeaturesPicker";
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
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { ADMIN_LEVEL, DEFAULT_LEVEL } from "@/configs/features.ts";
import type { RoleItem } from "@/lib/client/api.ts";
import { required } from "@/lib/client/form-rules.ts";
import type { RememberedUser } from "@/lib/client/remembered-user.ts";
import { findMissingFeatures } from "@/models/authorization.ts";

export type RoleValues = Pick<
  RoleItem,
  "name" | "description" | "features" | "level" | "can_edit_same_level"
>;

// O campo de número guarda texto enquanto se digita.
type RoleFields = Omit<RoleValues, "level"> & { level: string };

type RoleDialogProps = {
  role: RoleItem | null;
  currentUser: RememberedUser;
  onSubmit: (values: RoleValues) => Promise<void>;
  onClose: () => void;
};

// Cadastro e edição de perfis de acesso; `role` null é um perfil de acesso novo. `currentUser`: quem edita,
// que só mexe em níveis abaixo do seu e só dá as features que tem.
function RoleDialog({ role, currentUser, onSubmit, onClose }: RoleDialogProps) {
  const form = useForm<RoleFields>({
    defaultValues: {
      name: role?.name ?? "",
      description: role?.description ?? "",
      level: String(role?.level ?? DEFAULT_LEVEL),
      can_edit_same_level: role?.can_edit_same_level ?? false,
      features: role?.features ?? [],
    },
    mode: "onTouched",
  });
  const { isSubmitting } = form.formState;
  const maxLevel = (currentUser.role?.level ?? DEFAULT_LEVEL) - 1;

  async function handleSubmit(values: RoleFields) {
    await onSubmit({
      ...values,
      name: values.name.trim(),
      description: values.description.trim(),
      level: Number(values.level),
    });
  }

  return (
    <Dialog
      open
      onOpenChange={(isOpen) => !isOpen && !isSubmitting && onClose()}
      // Um clique fora do diálogo perderia o que foi digitado.
      disablePointerDismissal
    >
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {role ? "Editar perfil de acesso" : "Novo perfil de acesso"}
          </DialogTitle>
          <DialogDescription>
            A mudança vale na hora para todos os usuários com este perfil de
            acesso.
          </DialogDescription>
        </DialogHeader>
        <Form form={form} onSubmit={handleSubmit}>
          <FormTextField
            name="name"
            label="Nome do perfil de acesso"
            rules={required("Informe o nome do perfil de acesso.")}
            maxLength={50}
            placeholder="Suporte"
          />
          <FormTextField
            name="description"
            label="Descrição"
            rules={required("Informe a descrição.")}
            multiline
          />
          <FormTextField
            name="level"
            label="Nível"
            rules={{
              validate: (value: string) => {
                const level = Number(value);
                return (
                  (Number.isInteger(level) &&
                    level >= DEFAULT_LEVEL &&
                    level <= maxLevel) ||
                  `Informe um número inteiro de ${DEFAULT_LEVEL} a ${maxLevel}.`
                );
              },
            }}
            type="number"
            min={DEFAULT_LEVEL}
            max={maxLevel}
            description={`De ${DEFAULT_LEVEL} a ${maxLevel}. Quem tem este perfil de acesso só mexe em contas de nível menor. O Usuário é o ${DEFAULT_LEVEL} e o Administrador geral, o ${ADMIN_LEVEL}.`}
          />
          <Controller
            name="can_edit_same_level"
            control={form.control}
            render={({ field: { value, onChange } }) => (
              <FieldLabel htmlFor="can-edit-same-level">
                <Field orientation="horizontal">
                  <FieldContent>
                    <FieldTitle>Editar contas do mesmo nível</FieldTitle>
                    <FieldDescription className="text-xs">
                      Permite alterar só o nome, o nome de usuário, a foto e a
                      senha, e exige a feature “Administrar outros usuários”. No
                      nível {DEFAULT_LEVEL}, isso inclui todos os usuários
                      comuns.
                    </FieldDescription>
                  </FieldContent>
                  <Switch
                    id="can-edit-same-level"
                    checked={value}
                    onCheckedChange={onChange}
                  />
                </Field>
              </FieldLabel>
            )}
          />
          <Controller
            name="features"
            control={form.control}
            render={({ field: { value, onChange } }) => (
              <FeaturesPicker
                description="Marque o que todo usuário com este perfil de acesso poderá fazer."
                canGrant={(name) =>
                  Boolean(role?.features.includes(name)) ||
                  findMissingFeatures(currentUser, [name]).length === 0
                }
                selected={value}
                onChange={onChange}
              />
            )}
          />
          <DialogFooter>
            <Button
              variant="outline"
              size="lg"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <SubmitButton icon={Save} pendingLabel="Salvando...">
              Salvar perfil de acesso
            </SubmitButton>
          </DialogFooter>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export default RoleDialog;
