// Features que o código usa pelo nome para o acesso básico ao site. Não podem
// ser renomeadas nem excluídas pela administração (models/feature.js): sem
// elas, ninguém mais entra.
export const ANONYMOUS_USER_FEATURES = [
  "create:session",
  "create:user",
  "read:activation_token",
  "create:password_reset",
  "update:password_reset",
];

// Features de toda conta ativada. A migration
// `grant-default-features-to-active-users` dá as mesmas features a quem já
// estava ativado; ao incluir uma feature aqui, faça o mesmo com uma nova.
export const ACTIVE_USER_FEATURES = [
  "create:session",
  "read:session",
  "update:user",
  "read:pocket_collection",
  "update:pocket_collection",
  "create:character",
  "read:character",
  "update:character",
  "delete:character",
];

export const REQUIRED_FEATURES = [
  ...new Set([...ANONYMOUS_USER_FEATURES, ...ACTIVE_USER_FEATURES]),
];
