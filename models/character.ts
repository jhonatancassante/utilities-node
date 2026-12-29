import database, { type DatabaseClient } from "@/infra/database.ts";
import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from "@/infra/errors.ts";
import {
  buildCharacterSnapshot,
  MAX_FILE_BYTES,
  validateSnapshot,
} from "@/features/character-sheet/lib/character-file.js";
import { assertRecordId } from "@/lib/server/record-helpers.ts";

// Todas as consultas de escrita são restritas ao dono (`user_id`), além da
// checagem de autorização feita na API.
export const MAX_CHARACTERS_PER_USER = 10;
export const MAX_CONTENT_BYTES = MAX_FILE_BYTES;

// O JSON exportado pela ficha (`buildCharacterSnapshot`).
type CharacterSnapshot = ReturnType<typeof buildCharacterSnapshot>;

// O que `validateSnapshot` já conferiu do JSON recebido.
type ValidatedSnapshot = {
  draft: CharacterSnapshot["draft"];
  progression: CharacterSnapshot["progression"];
  money?: { initialMoneyState?: object | null; originMoneyBonus?: unknown };
};

export type Character = {
  id: string;
  user_id: string;
  name: string;
  schema_version: number;
  content: CharacterSnapshot;
  deleted_at: Date | null;
  created_at: Date;
  updated_at: Date;
};

type CharacterListItem = Omit<Character, "content" | "deleted_at"> & {
  summary: CharacterSnapshot["summary"] | null;
};

const DEFAULT_NAME = "Personagem sem nome";
const NAME_MAX_LENGTH = 150;

const NOT_FOUND = {
  message: "O personagem informado não foi encontrado.",
  action: "Verifique o identificador do personagem e tente novamente.",
};

// Valida o conteúdo com as mesmas regras da importação e o reconstrói só com
// os campos conhecidos: `sources` e `summary` são recalculados aqui, nunca
// confiados ao cliente.
function prepareContent(content: unknown) {
  if (!content || typeof content !== "object" || Array.isArray(content)) {
    throw new ValidationError({
      message: 'O campo "content" deve ser o JSON da ficha.',
      action: "Envie o conteúdo exportado pelo site no campo content.",
    });
  }

  if (Buffer.byteLength(JSON.stringify(content)) > MAX_CONTENT_BYTES) {
    throw new ValidationError({
      message: "A ficha é grande demais para ser salva.",
      action: `O limite é de ${Math.floor(MAX_CONTENT_BYTES / 1024)} KB. Remova imagens ou itens e tente novamente.`,
    });
  }

  const result = validateSnapshot(content);

  if (!result.ok) {
    throw new ValidationError({
      message: `A ficha é inválida: ${result.errors.slice(0, 3).join(" ")}`,
      action: "Exporte a ficha novamente pelo site e tente salvar de novo.",
    });
  }

  const { draft, progression, money } = result.snapshot as ValidatedSnapshot;
  const snapshot = buildCharacterSnapshot({
    draft,
    progression,
    initialMoneyState: money?.initialMoneyState ?? null,
    originMoneyBonus: Number(money?.originMoneyBonus) || 0,
  });
  const name =
    String(draft.name || "")
      .trim()
      .slice(0, NAME_MAX_LENGTH) || DEFAULT_NAME;

  return { snapshot, name };
}

async function create(userId: string, content: unknown) {
  const { snapshot, name } = prepareContent(content);

  return await database.transaction(async (client) => {
    await runSelectUserQuery(client, userId);
    const total = await runSelectTotalQuery(client, userId);

    if (total >= MAX_CHARACTERS_PER_USER) {
      throw new ConflictError({
        message: `Você já salvou ${MAX_CHARACTERS_PER_USER} personagens, que é o limite por conta.`,
        action: "Exclua um personagem salvo para poder salvar outro.",
      });
    }

    const newCharacter = await runInsertQuery(client, userId, name, snapshot);

    return newCharacter;
  });

  // Trava a linha do usuário para que duas requisições simultâneas não passem
  // juntas do limite de personagens.
  async function runSelectUserQuery(client: DatabaseClient, userId: string) {
    const results = await client.query<{ id: string }>({
      text: `
        SELECT
          id
        FROM
          users
        WHERE
          id = $1
          AND deleted_at IS NULL
        FOR UPDATE
      ;`,
      values: [userId],
    });

    if (results.rowCount === 0) {
      throw new NotFoundError({
        message: "O usuário informado não foi encontrado.",
        action: "Faça login novamente e tente de novo.",
      });
    }

    return results.rows[0]!;
  }

  async function runSelectTotalQuery(client: DatabaseClient, userId: string) {
    const results = await client.query<{ total: number }>({
      text: `
        SELECT
          COUNT(*)::int AS total
        FROM
          characters
        WHERE
          user_id = $1
          AND deleted_at IS NULL
      ;`,
      values: [userId],
    });

    return results.rows[0]!.total;
  }

  async function runInsertQuery(
    client: DatabaseClient,
    userId: string,
    name: string,
    snapshot: CharacterSnapshot,
  ) {
    const results = await client.query<Character>({
      text: `
        INSERT INTO
          characters (user_id, name, schema_version, content)
        VALUES
          ($1, $2, $3, $4)
        RETURNING
          *
      ;`,
      values: [userId, name, snapshot.schemaVersion, JSON.stringify(snapshot)],
    });

    return results.rows[0]!;
  }
}

// Lista sem o JSON completo: só o que a tela de "Meus personagens" mostra.
async function listByUser(userId: string) {
  const charactersFound = await runSelectQuery(userId);

  return charactersFound;

  async function runSelectQuery(userId: string) {
    const results = await database.query<CharacterListItem>({
      text: `
        SELECT
          id,
          user_id,
          name,
          schema_version,
          content -> 'summary' AS summary,
          created_at,
          updated_at
        FROM
          characters
        WHERE
          user_id = $1
          AND deleted_at IS NULL
        ORDER BY
          updated_at DESC,
          id
      ;`,
      values: [userId],
    });

    return results.rows;
  }
}

async function findOneById(id: unknown) {
  assertRecordId(id, NOT_FOUND);

  const characterFound = await runSelectQuery(id);

  return characterFound;

  async function runSelectQuery(id: string) {
    const results = await database.query<Character>({
      text: `
        SELECT
          *
        FROM
          characters
        WHERE
          id = $1
          AND deleted_at IS NULL
        LIMIT
          1
      ;`,
      values: [id],
    });

    if (results.rowCount === 0) {
      throw new NotFoundError(NOT_FOUND);
    }

    return results.rows[0]!;
  }
}

async function update(id: unknown, userId: string, content: unknown) {
  assertRecordId(id, NOT_FOUND);
  const { snapshot, name } = prepareContent(content);

  const updatedCharacter = await runUpdateQuery(id, userId, name, snapshot);

  return updatedCharacter;

  async function runUpdateQuery(
    id: string,
    userId: string,
    name: string,
    snapshot: CharacterSnapshot,
  ) {
    const results = await database.query<Character>({
      text: `
        UPDATE
          characters
        SET
          name = $3,
          schema_version = $4,
          content = $5,
          updated_at = timezone('utc', now())
        WHERE
          id = $1
          AND user_id = $2
          AND deleted_at IS NULL
        RETURNING
          *
      ;`,
      values: [
        id,
        userId,
        name,
        snapshot.schemaVersion,
        JSON.stringify(snapshot),
      ],
    });

    if (results.rowCount === 0) {
      throw new NotFoundError(NOT_FOUND);
    }

    return results.rows[0]!;
  }
}

async function remove(id: unknown, userId: string) {
  assertRecordId(id, NOT_FOUND);

  const deletedCharacter = await runUpdateQuery(id, userId);

  return deletedCharacter;

  async function runUpdateQuery(id: string, userId: string) {
    const results = await database.query<Character>({
      text: `
        UPDATE
          characters
        SET
          deleted_at = timezone('utc', now()),
          updated_at = timezone('utc', now())
        WHERE
          id = $1
          AND user_id = $2
          AND deleted_at IS NULL
        RETURNING
          *
      ;`,
      values: [id, userId],
    });

    if (results.rowCount === 0) {
      throw new NotFoundError(NOT_FOUND);
    }

    return results.rows[0]!;
  }
}

const character = {
  MAX_CHARACTERS_PER_USER,
  create,
  listByUser,
  findOneById,
  update,
  delete: remove,
};

export default character;
