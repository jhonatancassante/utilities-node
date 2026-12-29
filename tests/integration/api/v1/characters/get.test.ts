import { makeCharacterContent } from "@/tests/fixtures/character.ts";
import user from "@/models/user.ts";
import orchestrator from "@/tests/orchestrator.ts";
import type { CharacterItem } from "@/lib/client/api.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

const url = () => `${orchestrator.API_URL}/characters`;

async function createLoggedUser() {
  const createdUser = await orchestrator.createUser();
  await orchestrator.activateUser(createdUser);
  const sessionObject = await orchestrator.createSession(createdUser);
  return { user: createdUser, cookie: `session_id=${sessionObject.token}` };
}

async function saveCharacter(cookie: string, name: string) {
  const response = await fetch(url(), {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify({ content: makeCharacterContent({ name }) }),
  });
  return await response.json();
}

describe("GET /api/v1/characters", () => {
  describe("Usuário anônimo", () => {
    test("Listando os personagens", async () => {
      const response = await fetch(url());

      expect(response.status).toBe(403);
      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: 'Verifique se o seu usuário possui a feature "read:character".',
        status_code: 403,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Listando sem o JSON completo e com o limite da conta", async () => {
      const { cookie } = await createLoggedUser();
      const saved = await saveCharacter(cookie, "Aelindra");

      const response = await fetch(url(), { headers: { Cookie: cookie } });
      expect(response.status).toBe(200);
      const body = await response.json();

      const { content, ...savedWithoutContent } = saved;

      expect(content.summary).toEqual(saved.summary);
      expect(body).toEqual({ characters: [savedWithoutContent], limit: 10 });
    });

    test("Com personagens de outra conta, traz só os próprios", async () => {
      const first = await createLoggedUser();
      const second = await createLoggedUser();
      await saveCharacter(first.cookie, "Da primeira");
      await saveCharacter(second.cookie, "Da segunda");

      const response = await fetch(url(), {
        headers: { Cookie: second.cookie },
      });
      expect(response.status).toBe(200);

      const body = await response.json();

      expect(body.characters.map(({ name }: CharacterItem) => name)).toEqual([
        "Da segunda",
      ]);
    });

    test("Sem a feature correspondente", async () => {
      const { user: logged, cookie } = await createLoggedUser();
      await orchestrator.removeRoleFromUser(logged);
      await user.setFeatures(logged.id, [
        "create:session",
        "read:session",
        "update:user",
      ]);

      const response = await fetch(url(), { headers: { Cookie: cookie } });

      expect(response.status).toBe(403);
      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: 'Verifique se o seu usuário possui a feature "read:character".',
        status_code: 403,
      });
    });
  });
});
