"use client";

// components/UserEditor/PermissionsForm.tsx
// O perfil de acesso e as features avulsas da conta.
import { useForm, useWatch } from "react-hook-form";
import { Save } from "lucide-react";

import FeaturesPicker from "@/components/FeaturesPicker";
import Form, { SubmitButton } from "@/components/Form";
import type { ManagedUser } from "@/lib/client/api.ts";
import { showSuccess } from "@/lib/client/feedback.ts";
import type { RememberedUser } from "@/lib/client/remembered-user.ts";
import { canGrantRole, findMissingFeatures } from "@/models/authorization.ts";
import type { UserRole } from "@/models/user.ts";
import RoleCombobox from "./RoleCombobox.tsx";

type Permissions = { role: UserRole | null; features: string[] };

type PermissionsFormProps = {
  user: ManagedUser;
  currentUser: RememberedUser;
  canEditRole: boolean;
  canEditFeatures: boolean;
  onSubmit: (changes: {
    role_id?: string | null;
    features?: string[];
  }) => Promise<void>;
};

function PermissionsForm({
  user,
  currentUser,
  canEditRole,
  canEditFeatures,
  onSubmit,
}: PermissionsFormProps) {
  const form = useForm<Permissions>({
    values: { role: user.role, features: user.standalone_features },
  });
  const [role, features] = useWatch({
    control: form.control,
    name: ["role", "features"],
  });

  // As features que o perfil de acesso dá ficam travadas: voltam a como estavam na conta.
  function changeRole(nextRole: UserRole | null) {
    const isFromRole = (name: string) =>
      Boolean(nextRole?.features.includes(name));

    form.setValue("role", nextRole, { shouldDirty: true });
    form.setValue("features", [
      ...features.filter((name) => !isFromRole(name)),
      ...user.standalone_features.filter(isFromRole),
    ]);
  }

  async function handleSubmit(values: Permissions) {
    const nextFeatures = values.features.toSorted();
    const hasNewFeatures =
      nextFeatures.join() !== user.standalone_features.toSorted().join();
    const hasNewRole = values.role?.id !== user.role?.id;

    if (hasNewFeatures || hasNewRole) {
      await onSubmit({
        ...(hasNewRole ? { role_id: values.role?.id ?? null } : {}),
        ...(canEditFeatures && hasNewFeatures
          ? { features: nextFeatures }
          : {}),
      });
      showSuccess("Permissões salvas.");
    }
    form.reset();
  }

  return (
    <Form form={form} onSubmit={handleSubmit}>
      {canEditRole && (
        <RoleCombobox
          role={role}
          canGrant={(item) =>
            item.id === user.role?.id || canGrantRole(currentUser, item)
          }
          onChange={changeRole}
        />
      )}
      {canEditFeatures && (
        <FeaturesPicker
          description="Marque as permissões avulsas desta conta. As do perfil de acesso já vêm incluídas. Para agir sobre outras contas, a pessoa também precisa de um perfil de acesso de nível maior que o delas."
          canGrant={(name) =>
            user.standalone_features.includes(name) ||
            findMissingFeatures(currentUser, [name]).length === 0
          }
          role={role}
          selected={features}
          onChange={(names) =>
            form.setValue("features", names, { shouldDirty: true })
          }
          isEditingSelf={user.id === currentUser.id}
        />
      )}
      <SubmitButton icon={Save} pendingLabel="Salvando..." onlyChanges>
        Salvar permissões
      </SubmitButton>
    </Form>
  );
}

export default PermissionsForm;
