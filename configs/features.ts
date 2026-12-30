// Todas as features do catálogo (tabela `features`). Uma feature nova entra na
// migration e aqui: assim um nome digitado errado no código nem compila.
export type Feature =
  | "create:assessed_value"
  | "create:certificate"
  | "create:character"
  | "create:feature"
  | "create:markdown_conversion"
  | "create:migration"
  | "create:password_reset"
  | "create:position"
  | "create:real_estate_property"
  | "create:role"
  | "create:session"
  | "create:user"
  | "delete:assessed_value"
  | "delete:certificate"
  | "delete:character"
  | "delete:feature"
  | "delete:position"
  | "delete:real_estate_property"
  | "delete:role"
  | "read:activation_token"
  | "read:assessed_value"
  | "read:audit"
  | "read:certificate"
  | "read:character"
  | "read:feature"
  | "read:migration"
  | "read:pocket_collection"
  | "read:position"
  | "read:real_estate_property"
  | "read:session"
  | "read:status"
  | "read:status:all"
  | "read:usage"
  | "read:user"
  | "read:user:others"
  | "read:user:self"
  | "update:assessed_value"
  | "update:certificate"
  | "update:certificate:others"
  | "update:character"
  | "update:feature"
  | "update:password_reset"
  | "update:pocket_collection"
  | "update:position"
  | "update:real_estate_property"
  | "update:role"
  | "update:user"
  | "update:user:features"
  | "update:user:others"
  | "update:user:role"
  | "update:user:status";

// Features de quem visita o site sem entrar.
export const ANONYMOUS_USER_FEATURES: Feature[] = [
  "create:session",
  "create:user",
  "read:activation_token",
  "create:password_reset",
  "update:password_reset",
];

// Sem elas a conta não entra no site. Além de virem do perfil de acesso
// "Usuário", ficam avulsas em toda conta ativada: trocar ou retirar o perfil não
// pode impedir o login.
export const ESSENTIAL_FEATURES: Feature[] = [
  "create:session",
  "read:session",
  "update:user",
];

// Perfis de acesso do sistema, criados pela migration `create-default-roles`. Só
// mudam por migration, como o catálogo de features: a administração não os altera
// nem exclui.
// "Administrador geral": todas as features visíveis. Sempre precisa existir uma
// conta ativa com ele (models/user.ts).
export const ADMIN_ROLE_ID = "9a1f4e36-52c8-4d0b-8e17-c03b7a5d2f64";
// "Usuário": dado na ativação da conta.
export const DEFAULT_ROLE_ID = "5e0d5c1a-7b0e-4c57-9a43-2f6b8d1c9e70";
export const SYSTEM_ROLE_IDS = [ADMIN_ROLE_ID, DEFAULT_ROLE_ID];

// Features do perfil de acesso "Usuário". Ao incluir uma feature aqui,
// inclua-a também no perfil com uma nova migration.
export const ACTIVE_USER_FEATURES: Feature[] = [
  ...ESSENTIAL_FEATURES,
  "read:pocket_collection",
  "update:pocket_collection",
  "create:character",
  "read:character",
  "update:character",
  "delete:character",
];

// Nível do perfil de acesso: diz em quem a conta pode mexer (docs/authentication.md). Só o
// Administrador geral tem o 100, e a conta sem perfil de acesso vale o mesmo que o Usuário.
export const ADMIN_LEVEL = 100;
export const DEFAULT_LEVEL = 1;
