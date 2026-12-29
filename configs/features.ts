// Features de quem visita o site sem entrar.
export const ANONYMOUS_USER_FEATURES = [
  "create:session",
  "create:user",
  "read:activation_token",
  "create:password_reset",
  "update:password_reset",
];

// Sem elas a conta não entra no site. Além de virem do perfil de acesso
// "Usuário", ficam avulsas em toda conta ativada: trocar ou retirar o perfil não
// pode impedir o login.
export const ESSENTIAL_FEATURES = [
  "create:session",
  "read:session",
  "update:user",
];

// Perfis de acesso do sistema, criados pela migration `create-default-roles`. Só
// mudam por migration, como o catálogo de features: a administração não os altera
// nem exclui.
// "Administrador geral": todas as features visíveis. Sempre precisa existir uma
// conta ativa com ele (models/user.js).
export const ADMIN_ROLE_ID = "9a1f4e36-52c8-4d0b-8e17-c03b7a5d2f64";
// "Usuário": dado na ativação da conta.
export const DEFAULT_ROLE_ID = "5e0d5c1a-7b0e-4c57-9a43-2f6b8d1c9e70";
export const SYSTEM_ROLE_IDS = [ADMIN_ROLE_ID, DEFAULT_ROLE_ID];

// Features do perfil de acesso "Usuário". Ao incluir uma feature aqui,
// inclua-a também no perfil com uma nova migration.
export const ACTIVE_USER_FEATURES = [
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
