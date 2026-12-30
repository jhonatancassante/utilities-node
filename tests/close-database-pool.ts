import { afterAll } from "@jest/globals";

// Cada arquivo de teste tem o próprio pool. Fechá-lo ao final evita que as
// conexões ociosas entrem na contagem do teste de `GET /api/v1/status`.
afterAll(async () => {
  await globalThis.databasePool?.end?.();
});
