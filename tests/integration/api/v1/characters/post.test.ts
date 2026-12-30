import { version as uuidVersion } from "uuid";

import { makeCharacterContent } from "@/tests/fixtures/character.ts";
import database from "@/infra/database.ts";
import user from "@/models/user.ts";
import orchestrator from "@/tests/orchestrator.ts";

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

function post(cookie: string | null, body: unknown) {
  return fetch(url(), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: JSON.stringify(body),
  });
}

describe("POST /api/v1/characters", () => {
  describe("Usuário anônimo", () => {
    test("Salvando um personagem", async () => {
      const response = await post(null, { content: makeCharacterContent() });

      expect(response.status).toBe(403);
      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "create:character".',
        status_code: 403,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Com uma ficha válida", async () => {
      const { user: logged, cookie } = await createLoggedUser();

      const response = await post(cookie, {
        content: makeCharacterContent({ name: "  Aelindra  " }),
      });
      expect(response.status).toBe(201);
      const body = await response.json();

      expect(body).toEqual({
        id: body.id,
        name: "Aelindra",
        schema_version: 1,
        summary: body.content.summary,
        content: body.content,
        created_at: body.created_at,
        updated_at: body.updated_at,
      });
      expect(body.summary).toMatchObject({ name: "  Aelindra  ", level: 1 });
      expect(body.content.format).toBe("tormenta20-character");
      expect(uuidVersion(body.id)).toBe(4);
      expect(Date.parse(body.created_at)).not.toBeNaN();
      expect(Date.parse(body.updated_at)).not.toBeNaN();

      const row = await database.query({
        text: `
          SELECT
            user_id,
            name,
            deleted_at
          FROM
            characters
          WHERE
            id = $1
        ;`,
        values: [body.id],
      });
      expect(row.rows[0]).toEqual({
        user_id: logged.id,
        name: "Aelindra",
        deleted_at: null,
      });
    });

    test("Com caractere nulo na ficha", async () => {
      const { cookie } = await createLoggedUser();
      const content = makeCharacterContent({ name: "Aelindra" });
      content.draft.gender = "A\u0000";

      const response = await post(cookie, { content });

      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "Os dados enviados contêm caracteres inválidos.",
        action: "Remova os caracteres especiais e tente novamente.",
        status_code: 400,
      });
    });

    test("Com `sources` e `summary` adulterados, recalcula os dois", async () => {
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
      expect(body.content.sources.map(({ id }: { id: string }) => id)).toEqual([
        "livro-base",
      ]);
      expect(body.content).not.toHaveProperty("campoQualquer");
    });

    test.each([
      [
        "de uma versão desconhecida",
        { ...makeCharacterContent(), schemaVersion: 99 },
        "A ficha é inválida: Versão 99 do formato é mais nova que a suportada (1). Atualize o site.",
      ],
      [
        "com raça inexistente",
        makeCharacterContent({ draft: { raceId: "raca-que-nao-existe" } }),
        expect.stringContaining('"raca-que-nao-existe"'),
      ],
      [
        "de outro formato",
        { format: "outro" },
        "A ficha é inválida: O arquivo não é uma ficha de Tormenta20.",
      ],
    ])("Com uma ficha %s", async (_, content, problem) => {
      const { cookie } = await createLoggedUser();

      const response = await post(cookie, { content });
      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: problem,
        action: "Exporte a ficha novamente pelo site e tente salvar de novo.",
        status_code: 400,
      });
    });

    test.each([[{}], [{ content: "texto" }], [{ content: [] }]])(
      "Com o corpo sem o JSON da ficha (%j)",
      async (body) => {
        const { cookie } = await createLoggedUser();
        const response = await post(cookie, body);

        expect(response.status).toBe(400);
        expect(await response.json()).toEqual({
          name: "ValidationError",
          message: 'O campo "content" deve ser o JSON da ficha.',
          action: "Envie o conteúdo exportado pelo site no campo content.",
          status_code: 400,
        });
      },
    );

    test("Com uma ficha acima do tamanho máximo", async () => {
      const { cookie } = await createLoggedUser();
      const huge = makeCharacterContent({
        draft: { imageUrl: `data:image/png;base64,${"A".repeat(1_100_000)}` },
      });
      const response = await post(cookie, { content: huge });

      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "A ficha é grande demais para ser salva.",
        action:
          "O limite é de 1024 KB. Remova imagens ou itens e tente novamente.",
        status_code: 400,
      });
    });

    test("Com requisições simultâneas acima do limite de 10 personagens", async () => {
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
      expect(await blocked!.json()).toEqual({
        name: "ConflictError",
        message: "Você já salvou 10 personagens, que é o limite por conta.",
        action: "Exclua um personagem salvo para poder salvar outro.",
        status_code: 409,
      });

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

    test("Com mais de 30 tentativas na mesma hora, bloqueia só essa conta", async () => {
      const { cookie } = await createLoggedUser();
      const other = await createLoggedUser();

      for (let attempt = 0; attempt < 30; attempt += 1) {
        expect((await post(cookie, { content: null })).status).toBe(400);
      }

      expect((await post(cookie, { content: null })).status).toBe(429);
      expect((await post(other.cookie, { content: null })).status).toBe(400);
    });

    test("Sem a feature correspondente", async () => {
      const { user: logged, cookie } = await createLoggedUser();
      await orchestrator.removeRoleFromUser(logged);
      await user.setFeatures(logged.id, [
        "create:session",
        "read:session",
        "update:user",
      ]);

      const response = await post(cookie, { content: makeCharacterContent() });

      expect(response.status).toBe(403);
      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "create:character".',
        status_code: 403,
      });
    });
  });
});
