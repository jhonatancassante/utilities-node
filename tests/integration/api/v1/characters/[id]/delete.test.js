import { makeCharacterContent } from "@/tests/fixtures/character.js";
import database from "@/infra/database.js";
import user from "@/models/user.js";
import orchestrator from "@/tests/orchestrator";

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

async function saveCharacter(cookie, name = "Aelindra") {
  const response = await fetch(base(), {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify({ content: makeCharacterContent({ name }) }),
  });
  return await response.json();
}

function del(id, cookie) {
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
    });
  });

  describe("Dono do personagem", () => {
    test("Exclui com exclusão lógica e some da consulta e da lista", async () => {
      const owner = await createLoggedUser();
      const saved = await saveCharacter(owner.cookie);

      const response = await del(saved.id, owner.cookie);
      expect(response.status).toBe(200);

      const row = await database.query({
        text: "SELECT deleted_at FROM characters WHERE id = $1;",
        values: [saved.id],
      });
      expect(row.rowCount).toBe(1);
      expect(row.rows[0].deleted_at).not.toBeNull();

      const found = await fetch(`${base()}/${saved.id}`, {
        headers: { Cookie: owner.cookie },
      });
      expect(found.status).toBe(404);

      const list = await (
        await fetch(base(), { headers: { Cookie: owner.cookie } })
      ).json();
      expect(list.characters).toEqual([]);
    });

    test("Excluir de novo ou um identificador inexistente responde 404", async () => {
      const owner = await createLoggedUser();
      const saved = await saveCharacter(owner.cookie);
      await del(saved.id, owner.cookie);

      expect((await del(saved.id, owner.cookie)).status).toBe(404);
      expect((await del(MISSING_ID, owner.cookie)).status).toBe(404);
      expect((await del("nao-e-uuid", owner.cookie)).status).toBe(404);
    });
  });

  describe("Acesso cruzado entre contas", () => {
    test("Outra conta não exclui e recebe 404", async () => {
      const owner = await createLoggedUser();
      const intruder = await createLoggedUser();
      const saved = await saveCharacter(owner.cookie, "Do dono");

      const response = await del(saved.id, intruder.cookie);

      expect(response.status).toBe(404);
      expect((await response.json()).message).toBe(
        "O personagem informado não foi encontrado.",
      );

      const row = await database.query({
        text: "SELECT name, deleted_at FROM characters WHERE id = $1;",
        values: [saved.id],
      });
      expect(row.rows[0]).toEqual({ name: "Do dono", deleted_at: null });
    });
  });

  describe("Usuário sem as features de personagens", () => {
    test("O próprio dono é recusado (403)", async () => {
      const owner = await createLoggedUser();
      const saved = await saveCharacter(owner.cookie);
      await user.setFeatures(owner.user.id, [
        "create:session",
        "read:session",
        "update:user",
      ]);

      const response = await del(saved.id, owner.cookie);

      expect(response.status).toBe(403);
    });
  });
});
