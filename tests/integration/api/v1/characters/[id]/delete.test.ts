import { makeCharacterContent } from "@/tests/fixtures/character.ts";
import database from "@/infra/database.ts";
import user from "@/models/user.ts";
import orchestrator from "@/tests/orchestrator.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

const base = () => `${orchestrator.API_URL}/characters`;
const MISSING_ID = "00000000-0000-4000-8000-000000000000";

async function createLoggedUser() {
  const createdUser = await orchestrator.createUser();
  await orchestrator.activateUser(createdUser);
  const sessionObject = await orchestrator.createSession(createdUser);
  return { user: createdUser, cookie: `session_id=${sessionObject.token}` };
}

async function saveCharacter(cookie: string, name = "Aelindra") {
  const response = await fetch(base(), {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify({ content: makeCharacterContent({ name }) }),
  });
  return await response.json();
}

function del(id: string, cookie: string | null) {
  return fetch(`${base()}/${id}`, {
    method: "DELETE",
    headers: cookie ? { Cookie: cookie } : {},
  });
}

describe("DELETE /api/v1/characters/[id]", () => {
  describe("Usuário anônimo", () => {
    test("Excluindo um personagem", async () => {
      const owner = await createLoggedUser();
      const saved = await saveCharacter(owner.cookie);

      const response = await del(saved.id, null);

      expect(response.status).toBe(403);
      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "delete:character".',
        status_code: 403,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Com o próprio personagem, sumindo da consulta e da lista", async () => {
      const owner = await createLoggedUser();
      const saved = await saveCharacter(owner.cookie);

      const response = await del(saved.id, owner.cookie);
      expect(response.status).toBe(200);

      const body = await response.json();
      expect(body).toEqual({ ...saved, updated_at: body.updated_at });
      expect(body.updated_at > saved.updated_at).toBe(true);

      const row = await database.query({
        text: `
          SELECT
            deleted_at
          FROM
            characters
          WHERE
            id = $1
        ;`,
        values: [saved.id],
      });
      expect(row.rowCount).toBe(1);
      expect(row.rows[0]!.deleted_at).not.toBeNull();

      const found = await fetch(`${base()}/${saved.id}`, {
        headers: { Cookie: owner.cookie },
      });
      expect(found.status).toBe(404);

      const list = await (
        await fetch(base(), { headers: { Cookie: owner.cookie } })
      ).json();
      expect(list.characters).toEqual([]);
    });

    test("Com um personagem já excluído", async () => {
      const owner = await createLoggedUser();
      const saved = await saveCharacter(owner.cookie);
      await del(saved.id, owner.cookie);

      const response = await del(saved.id, owner.cookie);
      expect(response.status).toBe(404);
      expect(await response.json()).toEqual({
        name: "NotFoundError",
        message: "O personagem informado não foi encontrado.",
        action: "Verifique o identificador do personagem e tente novamente.",
        status_code: 404,
      });
    });

    test.each([MISSING_ID, "nao-e-uuid"])(
      "Com o identificador inexistente ou inválido %s",
      async (id) => {
        const owner = await createLoggedUser();

        const response = await del(id, owner.cookie);
        expect(response.status).toBe(404);
        expect(await response.json()).toEqual({
          name: "NotFoundError",
          message: "O personagem informado não foi encontrado.",
          action: "Verifique o identificador do personagem e tente novamente.",
          status_code: 404,
        });
      },
    );

    test("Com o personagem de outra conta", async () => {
      const owner = await createLoggedUser();
      const intruder = await createLoggedUser();
      const saved = await saveCharacter(owner.cookie, "Do dono");

      const response = await del(saved.id, intruder.cookie);

      expect(response.status).toBe(404);
      expect(await response.json()).toEqual({
        name: "NotFoundError",
        message: "O personagem informado não foi encontrado.",
        action: "Verifique o identificador do personagem e tente novamente.",
        status_code: 404,
      });

      const row = await database.query({
        text: `
          SELECT
            name,
            deleted_at
          FROM
            characters
          WHERE
            id = $1
        ;`,
        values: [saved.id],
      });
      expect(row.rows[0]).toEqual({ name: "Do dono", deleted_at: null });
    });

    test("Sem a feature correspondente, mesmo sendo o dono", async () => {
      const owner = await createLoggedUser();
      const saved = await saveCharacter(owner.cookie);
      await orchestrator.removeRoleFromUser(owner.user);
      await user.setFeatures(owner.user.id, [
        "create:session",
        "read:session",
        "update:user",
      ]);

      const response = await del(saved.id, owner.cookie);

      expect(response.status).toBe(403);
      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "delete:character".',
        status_code: 403,
      });
    });
  });
});
