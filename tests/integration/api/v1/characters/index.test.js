import { makeCharacterContent } from "@/tests/fixtures/character.js";
import database from "@/infra/database.js";
import user from "@/models/user.js";
import orchestrator from "@/tests/orchestrator";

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

function post(cookie, body) {
  return fetch(url(), {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify(body),
  });
}

describe("/api/v1/characters", () => {
  describe("Usuário anônimo", () => {
    test.each(["GET", "POST"])("%s é recusado", async (method) => {
      const response = await fetch(url(), {
        method,
        headers: { "Content-Type": "application/json" },
        ...(method === "POST"
          ? { body: JSON.stringify({ content: makeCharacterContent() }) }
          : {}),
      });

      expect(response.status).toBe(403);
    });
  });

  describe("Usuário ativado (features padrão)", () => {
    test("A conta ativada já tem as features de personagens e do Pokémon TCG Pocket", async () => {
      const { user: logged } = await createLoggedUser();
      const stored = await user.findOneById(logged.id);

      expect(stored.features).toEqual(
        expect.arrayContaining([
          "create:character",
          "read:character",
          "update:character",
          "delete:character",
          "read:pocket_collection",
          "update:pocket_collection",
        ]),
      );
    });

    test("Salva um personagem e lista sem o JSON completo", async () => {
      const { user: logged, cookie } = await createLoggedUser();

      const created = await post(cookie, {
        content: makeCharacterContent({ name: "  Aelindra  " }),
      });
      expect(created.status).toBe(201);
      const body = await created.json();

      expect(body).toMatchObject({
        name: "Aelindra",
        schema_version: 1,
        summary: { name: "  Aelindra  ", level: 1 },
      });
      expect(body.content.format).toBe("tormenta20-character");
      expect(body).not.toHaveProperty("user_id");
      expect(body).not.toHaveProperty("deleted_at");

      const row = await database.query({
        text: "SELECT user_id, deleted_at FROM characters WHERE id = $1;",
        values: [body.id],
      });
      expect(row.rows[0]).toEqual({ user_id: logged.id, deleted_at: null });

      const list = await fetch(url(), { headers: { Cookie: cookie } });
      expect(list.status).toBe(200);
      const listBody = await list.json();
      expect(listBody.limit).toBe(10);
      expect(listBody.characters).toHaveLength(1);
      expect(listBody.characters[0]).not.toHaveProperty("content");
      expect(listBody.characters[0].id).toBe(body.id);
    });

    test("Ignora `sources` e `summary` enviados pelo cliente", async () => {
      const { cookie } = await createLoggedUser();
      const content = makeCharacterContent({ name: "Real" });
      content.summary = { name: "Falso", level: 99 };
      content.sources = [{ id: "livro-falso", name: "Falso" }];
      content.campoQualquer = "x";

      const response = await post(cookie, { content });
      expect(response.status).toBe(201);
      const body = await response.json();

      expect(body.content.summary.name).toBe("Real");
      expect(body.content.summary.level).toBe(1);
      expect(body.content.sources.map(({ id }) => id)).toEqual(["livro-base"]);
      expect(body.content).not.toHaveProperty("campoQualquer");
    });

    test("Rejeita ficha com versão desconhecida ou id inexistente", async () => {
      const { cookie } = await createLoggedUser();

      const newer = makeCharacterContent();
      newer.schemaVersion = 99;
      const unknownRace = makeCharacterContent({
        draft: { raceId: "raca-que-nao-existe" },
      });

      for (const content of [newer, unknownRace]) {
        const response = await post(cookie, { content });
        expect(response.status).toBe(400);
        expect((await response.json()).name).toBe("ValidationError");
      }
    });

    test.each([
      [{}],
      [{ content: "texto" }],
      [{ content: [] }],
      [{ content: { format: "outro" } }],
    ])("Rejeita corpo sem uma ficha válida (%j)", async (body) => {
      const { cookie } = await createLoggedUser();
      const response = await post(cookie, body);

      expect(response.status).toBe(400);
    });

    test("Rejeita ficha acima do tamanho máximo", async () => {
      const { cookie } = await createLoggedUser();
      const huge = makeCharacterContent({
        draft: { imageUrl: `data:image/png;base64,${"A".repeat(1_100_000)}` },
      });
      const response = await post(cookie, { content: huge });

      expect(response.status).toBe(400);
      expect((await response.json()).message).toBe(
        "A ficha é grande demais para ser salva.",
      );
    });

    test("Limite de 10 personagens por conta, inclusive com requisições simultâneas", async () => {
      const { cookie } = await createLoggedUser();
      const other = await createLoggedUser();

      const responses = await Promise.all(
        Array.from({ length: 13 }, (_, index) =>
          post(cookie, {
            content: makeCharacterContent({ name: `P${index}` }),
          }),
        ),
      );
      const statuses = responses.map((response) => response.status);

      expect(statuses.filter((status) => status === 201)).toHaveLength(10);
      expect(statuses.filter((status) => status === 409)).toHaveLength(3);

      const blocked = responses.find((response) => response.status === 409);
      expect((await blocked.json()).message).toBe(
        "Você já salvou 10 personagens, que é o limite por conta.",
      );

      // O limite é por conta: outra conta continua podendo salvar.
      const otherResponse = await post(other.cookie, {
        content: makeCharacterContent(),
      });
      expect(otherResponse.status).toBe(201);

      // Excluir um personagem libera uma vaga.
      const list = await (
        await fetch(url(), { headers: { Cookie: cookie } })
      ).json();
      const deleted = await fetch(`${url()}/${list.characters[0].id}`, {
        method: "DELETE",
        headers: { Cookie: cookie },
      });
      expect(deleted.status).toBe(200);

      const again = await post(cookie, { content: makeCharacterContent() });
      expect(again.status).toBe(201);
    });

    test("A lista traz só os personagens da própria conta", async () => {
      const first = await createLoggedUser();
      const second = await createLoggedUser();

      await post(first.cookie, {
        content: makeCharacterContent({ name: "Da primeira" }),
      });
      await post(second.cookie, {
        content: makeCharacterContent({ name: "Da segunda" }),
      });

      const list = await (
        await fetch(url(), { headers: { Cookie: second.cookie } })
      ).json();

      expect(list.characters.map(({ name }) => name)).toEqual(["Da segunda"]);
    });
  });

  describe("Usuário sem as features de personagens", () => {
    test("Não lista nem salva", async () => {
      const { user: logged, cookie } = await createLoggedUser();
      await user.setFeatures(logged.id, [
        "create:session",
        "read:session",
        "update:user",
      ]);

      const list = await fetch(url(), { headers: { Cookie: cookie } });
      expect(list.status).toBe(403);

      const created = await post(cookie, { content: makeCharacterContent() });
      expect(created.status).toBe(403);
    });
  });
});
