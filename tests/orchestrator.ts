import { setTimeout } from "node:timers/promises";

import retry from "async-retry";
import { fakerPT_BR as faker } from "@faker-js/faker";
import * as cookie from "cookie";

import {
  ADMIN_ROLE_ID,
  ESSENTIAL_FEATURES,
  type Feature,
} from "@/configs/features.ts";
import database from "@/infra/database.ts";
import type { Role } from "@/models/role.ts";
import { insertRecord } from "@/lib/server/record-helpers.ts";
import migrator from "@/models/migrator.ts";
import user, { type UserInput } from "@/models/user.ts";
import session from "@/models/session.ts";
import webserver from "@/infra/webserver.ts";
import activation from "@/models/activation.ts";

type WithId = { id: string };
type RoleOptions = Partial<
  Pick<Role, "name" | "level" | "can_edit_same_level">
>;

const API_URL = `${webserver.origin}/api/v1`;
const EMAIL_HTTP_URL = "http://localhost:1080";

async function waitForAllServices() {
  await waitForWebServer();
  await waitForEmailServer();

  async function waitForWebServer() {
    return retry(fetchStatusPage, {
      retries: 100,
      maxTimeout: 1000,
    });

    async function fetchStatusPage() {
      const response = await fetch(`${API_URL}/status`);

      if (response.status !== 200) {
        throw new Error(`Status page returned ${response.status}`);
      }
    }
  }

  async function waitForEmailServer() {
    return retry(fetchEmailPage, {
      retries: 100,
      maxTimeout: 1000,
    });

    async function fetchEmailPage() {
      const response = await fetch(EMAIL_HTTP_URL);

      if (response.status !== 200) {
        throw new Error(`Email page returned ${response.status}`);
      }
    }
  }
}

async function clearDatabase() {
  await database.query(`
    DROP SCHEMA IF EXISTS public CASCADE;
    CREATE SCHEMA public;
  `);
}

async function runPendingMigrations() {
  await migrator.runPendingMigrations();
}

async function createUser(userObject: UserInput = {}) {
  return await user.create({
    username:
      userObject.username ||
      `usuario_${faker.string.uuid().replaceAll("-", "").slice(0, 8)}`,
    email: userObject.email || `${faker.string.uuid()}@example.com`,
    password: userObject.password || "Senha_" + "Padrao_" + "V@l1d@" + "_1234",
  });
}

async function activateUser(user: WithId) {
  return await activation.activateUserByUserId(user.id);
}

async function createSession(user: WithId) {
  return await session.create(user.id);
}

async function deleteAllEmail() {
  await fetch(`${EMAIL_HTTP_URL}/messages`, {
    method: "DELETE",
  });
}

async function getLastEmail() {
  const emailListResponse = await fetch(`${EMAIL_HTTP_URL}/messages`);
  const emailListBody = await emailListResponse.json();
  const lastEmailItem = emailListBody.pop();

  if (!lastEmailItem) {
    return null;
  }

  const emailTextResponse = await fetch(
    `${EMAIL_HTTP_URL}/messages/${lastEmailItem.id}.plain`,
  );
  const emailTextBody = await emailTextResponse.text();

  lastEmailItem.text = emailTextBody;
  return lastEmailItem;
}

function getSessionCookieObject(response: Response) {
  const setCookies = response.headers.getSetCookie();

  return setCookies
    .map((setCookie) => cookie.parseSetCookie(setCookie))
    .find((parsed) => parsed.name === "session_id");
}

function extractUUID(emailText: string) {
  const match = emailText.match(
    /[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/i,
  );

  return match ? match[0] : null;
}

// O código é a única linha do e-mail formada só por dígitos.
function extractLoginCode(emailText: string) {
  return emailText.match(/^\d+(?=\r?$)/m)?.[0] ?? null;
}

async function addFeaturesToUser(userObject: WithId, features: Feature[]) {
  return await user.addFeatures(userObject.id, features);
}

async function createPocketCatalog() {
  await database.query({
    text: `
      INSERT INTO
        pocket_sets (
          id,
          name,
          card_total,
          release_date,
          boosters,
          cards_synced_at
        )
      VALUES
        (
          'T1',
          'Coleção de Teste',
          3,
          '2024-10-30',
          '[{"id":"T1-pikachu","name":"Pikachu"},{"id":"T1-mewtwo","name":"Mewtwo"}]',
          NOW()
        )
    ;`,
  });

  await database.query({
    text: `
      INSERT INTO
        pocket_cards (id, set_id, local_id, name, image, rarity, boosters)
      VALUES
        (
          'T1-001',
          'T1',
          '001',
          'Bulbasauro',
          'https://assets.example.com/T1/001',
          'Comum',
          '[{"id":"T1-pikachu","name":"Pikachu"}]'
        ),
        (
          'T1-002',
          'T1',
          '002',
          'Ivysaur',
          'https://assets.example.com/T1/002',
          'Incomum',
          '[{"id":"T1-pikachu","name":"Pikachu"},{"id":"T1-mewtwo","name":"Mewtwo"}]'
        ),
        (
          'T1-003',
          'T1',
          '003',
          'Venusaur ex',
          'https://assets.example.com/T1/003',
          'Dois Diamantes',
          '[]'
        )
    ;`,
  });
}

// Sem `level` a conta fica com o perfil de acesso Usuário, de nível 1, que não altera ninguém.
async function createUserWithFeatures(
  features: Feature[],
  {
    level,
    can_edit_same_level,
    ...userInputValues
  }: UserInput & Omit<RoleOptions, "name"> = {},
) {
  const createdUser = await createUser(userInputValues);
  await activateUser(createdUser);
  if (level) {
    await giveRoleToUser(
      createdUser,
      await createRole(ESSENTIAL_FEATURES, { level, can_edit_same_level }),
    );
  }
  await addFeaturesToUser(createdUser, features);
  const sessionObject = await createSession(createdUser);

  return { user: createdUser, session: sessionObject };
}

async function createAdministrator() {
  const administrator = await createUserWithFeatures([]);
  await giveRoleToUser(administrator.user, { id: ADMIN_ROLE_ID });

  return administrator;
}

async function banUser(userObject: { username: string }) {
  const { user: administrator } = await createAdministrator();
  return await user.setBanStatus(userObject.username, true, administrator.id);
}

async function suspendUser(
  userObject: { username: string },
  timeoutUntil: string,
) {
  const { user: administrator } = await createAdministrator();
  return await user.setTimeoutStatus(
    userObject.username,
    timeoutUntil,
    administrator.id,
  );
}

async function createRole(
  features: Feature[],
  { name, level = 1, can_edit_same_level = false }: RoleOptions = {},
) {
  return await insertRecord("roles", {
    name: name || `perfil_${faker.string.uuid().slice(0, 8)}`,
    description: "Perfil de acesso criado para o teste.",
    features,
    level,
    can_edit_same_level,
  });
}

async function giveRoleToUser(
  userObject: WithId,
  roleObject: { id: string | null },
) {
  await database.query({
    text: `
      UPDATE
        users
      SET
        role_id = $2
      WHERE
        id = $1
    ;`,
    values: [userObject.id, roleObject.id],
  });
}

async function removeRoleFromUser(userObject: WithId) {
  await giveRoleToUser(userObject, { id: null });
}

// Executa `action` enquanto a conta é banida: quem bane trava a conta e só depois
// cancela os links. Travar na ordem inversa faria o banco cancelar um dos dois.
async function runDuringBan<Result>(
  userId: string,
  action: () => Promise<Result>,
) {
  let result: Promise<[PromiseSettledResult<Result>]> | undefined;

  await database.transaction(async (client) => {
    await client.query({
      text: `
        SELECT
          id
        FROM
          users
        WHERE
          id = $1
        FOR UPDATE
      ;`,
      values: [userId],
    });
    result = Promise.allSettled([action()]);
    await setTimeout(200);
    await session.cancelPendingLinks(userId, client);
  });

  return (await result!)[0];
}

const orchestrator = {
  API_URL,
  waitForAllServices,
  clearDatabase,
  runPendingMigrations,
  createUser,
  activateUser,
  createSession,
  deleteAllEmail,
  getLastEmail,
  getSessionCookieObject,
  extractUUID,
  extractLoginCode,
  addFeaturesToUser,
  createPocketCatalog,
  createUserWithFeatures,
  createAdministrator,
  banUser,
  suspendUser,
  createRole,
  giveRoleToUser,
  removeRoleFromUser,
  runDuringBan,
};

export default orchestrator;
