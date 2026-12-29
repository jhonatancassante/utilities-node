import database, { type DatabaseClient } from "@/infra/database.ts";
import { NotFoundError, ValidationError } from "@/infra/errors.ts";
import {
  fetchPocketSet,
  fetchPocketSets,
  type PocketCardSource,
  type PocketSetSource,
} from "@/features/pokemon-pocket/lib/pocketdecks.ts";

export type PocketSet = PocketSetSource & {
  cards_synced_at: Date | null;
  updated_at: Date;
};

export type PocketSetListItem = PocketSet & { collected_count: number };

export type PocketCard = PocketCardSource & {
  collected: boolean;
  collected_at: Date | null;
};

type ErrorText = { message: string; action: string };

const SETS_MAX_AGE_IN_MILLISECONDS = 24 * 60 * 60 * 1000; // 1 dia
const CARDS_MAX_AGE_IN_MILLISECONDS = 24 * 60 * 60 * 1000; // 1 dia
const CODE_PATTERN = /^[A-Za-z0-9-]{1,30}$/;

const SET_NOT_FOUND = {
  message: "A coleção informada não foi encontrada.",
  action: "Verifique o código da coleção e tente novamente.",
};
const CARD_NOT_FOUND = {
  message: "A carta informada não foi encontrada.",
  action: "Verifique o código da carta e tente novamente.",
};

function assertCode(
  value: unknown,
  notFoundError: ErrorText,
): asserts value is string {
  if (typeof value !== "string" || !CODE_PATTERN.test(value)) {
    throw new NotFoundError(notFoundError);
  }
}

function isOlderThan(date: Date | null, maxAge: number) {
  return !date || Date.now() - new Date(date).getTime() > maxAge;
}

// Com o PocketDecks fora do ar ou com outro formato, quem já tem dados salvos segue com eles.
async function refreshOrKeepStored(
  refresh: () => Promise<void>,
  hasStoredData: boolean,
) {
  try {
    await refresh();
  } catch (error) {
    if (!hasStoredData) {
      throw error;
    }

    console.error(error);
  }
}

async function refreshSets() {
  const sets = await fetchPocketSets();

  for (const set of sets) {
    await runInsertQuery(set);
  }

  async function runInsertQuery(set: PocketSetSource) {
    await database.query({
      text: `
        INSERT INTO
          pocket_sets (id, name, card_total, release_date, boosters)
        VALUES
          ($1, $2, $3, $4, $5)
        ON CONFLICT (id) DO UPDATE
        SET
          name = EXCLUDED.name,
          card_total = EXCLUDED.card_total,
          release_date = EXCLUDED.release_date,
          boosters = EXCLUDED.boosters,
          updated_at = timezone('utc', now())
      ;`,
      values: [
        set.id,
        set.name,
        set.card_total,
        set.release_date,
        JSON.stringify(set.boosters),
      ],
    });
  }
}

async function findAllSets(userId: string) {
  const setsFound = await runSelectQuery(userId);

  return setsFound;

  async function runSelectQuery(userId: string) {
    const results = await database.query<PocketSetListItem>({
      text: `
        SELECT
          pocket_sets.id,
          pocket_sets.name,
          pocket_sets.card_total,
          to_char(pocket_sets.release_date, 'YYYY-MM-DD') AS release_date,
          pocket_sets.boosters,
          pocket_sets.cards_synced_at,
          pocket_sets.updated_at,
          COUNT(user_pocket_cards.card_id)::int AS collected_count
        FROM
          pocket_sets
          LEFT JOIN pocket_cards ON pocket_cards.set_id = pocket_sets.id
          LEFT JOIN user_pocket_cards ON user_pocket_cards.card_id = pocket_cards.id
          AND user_pocket_cards.user_id = $1
        GROUP BY
          pocket_sets.id
        ORDER BY
          pocket_sets.id
      ;`,
      values: [userId],
    });

    return results.rows;
  }
}

// Lista as coleções já conhecidas e atualiza o catálogo no PocketDecks quando ele
// está vazio ou desatualizado.
async function listSets(userId: string) {
  const newest = await runSelectQuery();

  if (isOlderThan(newest, SETS_MAX_AGE_IN_MILLISECONDS)) {
    await refreshOrKeepStored(refreshSets, Boolean(newest));
  }

  return await findAllSets(userId);

  async function runSelectQuery() {
    const results = await database.query<{ newest: Date | null }>({
      text: `
        SELECT
          MAX(updated_at) AS newest
        FROM
          pocket_sets
      ;`,
    });

    return results.rows[0]!.newest;
  }
}

async function findSetById(setId: unknown) {
  assertCode(setId, SET_NOT_FOUND);

  const setFound = await runSelectQuery(setId);

  return setFound;

  async function runSelectQuery(setId: string) {
    const results = await database.query<PocketSet>({
      text: `
        SELECT
          id,
          name,
          card_total,
          to_char(release_date, 'YYYY-MM-DD') AS release_date,
          boosters,
          cards_synced_at,
          updated_at
        FROM
          pocket_sets
        WHERE
          id = $1
        LIMIT
          1
      ;`,
      values: [setId],
    });

    if (results.rowCount === 0) {
      throw new NotFoundError(SET_NOT_FOUND);
    }

    return results.rows[0]!;
  }
}

async function syncSetCards(setRow: PocketSet) {
  if (!isOlderThan(setRow.cards_synced_at, CARDS_MAX_AGE_IN_MILLISECONDS)) {
    return;
  }

  const cards = await fetchPocketSet(setRow);

  if (cards.length === 0) {
    return;
  }

  await database.transaction(async (client) => {
    await runInsertQuery(client, setRow.id, cards);
    await runDeleteQuery(client, setRow.id, cards);
    await runUpdateQuery(client, setRow.id);
  });

  async function runInsertQuery(
    client: DatabaseClient,
    setId: string,
    cards: PocketCardSource[],
  ) {
    await client.query({
      text: `
        INSERT INTO
          pocket_cards (
            id,
            set_id,
            local_id,
            name,
            image,
            rarity,
            boosters
          )
        SELECT
          card.id,
          $1,
          card.local_id,
          card.name,
          card.image,
          card.rarity,
          card.boosters
        FROM
          jsonb_to_recordset($2::jsonb) AS card (
            id varchar,
            local_id varchar,
            name varchar,
            image varchar,
            rarity varchar,
            boosters jsonb
          )
        ON CONFLICT (id) DO UPDATE
        SET
          set_id = EXCLUDED.set_id,
          local_id = EXCLUDED.local_id,
          name = EXCLUDED.name,
          image = EXCLUDED.image,
          rarity = EXCLUDED.rarity,
          boosters = EXCLUDED.boosters,
          updated_at = timezone('utc', now())
      ;`,
      values: [setId, JSON.stringify(cards)],
    });
  }

  // Cartas marcadas por alguém ficam, mesmo fora do catálogo: a origem pode
  // devolver uma lista incompleta.
  async function runDeleteQuery(
    client: DatabaseClient,
    setId: string,
    cards: PocketCardSource[],
  ) {
    await client.query({
      text: `
        DELETE FROM
          pocket_cards
        WHERE
          set_id = $1
          AND id <> ALL($2::varchar[])
          AND NOT EXISTS (
            SELECT
              1
            FROM
              user_pocket_cards
            WHERE
              user_pocket_cards.card_id = pocket_cards.id
          )
      ;`,
      values: [setId, cards.map((card) => card.id)],
    });
  }

  async function runUpdateQuery(client: DatabaseClient, setId: string) {
    await client.query({
      // Sem `updated_at`: é por ele que o catálogo sabe quando vencer.
      text: `
        UPDATE
          pocket_sets
        SET
          cards_synced_at = timezone('utc', now())
        WHERE
          id = $1
      ;`,
      values: [setId],
    });
  }
}

// Devolve as cartas da coleção com a marcação do usuário. Na primeira
// consulta (ou quando o catálogo envelhece) busca as cartas no PocketDecks,
// em uma única requisição por coleção.
async function findCardsBySet(setId: unknown, userId: string) {
  const setRow = await findSetById(setId);

  await refreshOrKeepStored(
    () => syncSetCards(setRow),
    Boolean(setRow.cards_synced_at),
  );

  const [updatedSet, cards] = await Promise.all([
    findSetById(setRow.id),
    runSelectQuery(setRow.id, userId),
  ]);

  return { set: updatedSet, cards };

  async function runSelectQuery(setId: string, userId: string) {
    const results = await database.query<PocketCard>({
      text: `
        SELECT
          pocket_cards.id,
          pocket_cards.set_id,
          pocket_cards.local_id,
          pocket_cards.name,
          pocket_cards.image,
          pocket_cards.rarity,
          pocket_cards.boosters,
          user_pocket_cards.collected_at,
          (user_pocket_cards.card_id IS NOT NULL) AS collected
        FROM
          pocket_cards
          LEFT JOIN user_pocket_cards ON user_pocket_cards.card_id = pocket_cards.id
          AND user_pocket_cards.user_id = $2
        WHERE
          pocket_cards.set_id = $1
        ORDER BY
          pocket_cards.local_id
      ;`,
      values: [setId, userId],
    });

    return results.rows;
  }
}

async function setCollected(
  userId: string,
  cardId: unknown,
  collected: unknown,
) {
  assertCode(cardId, CARD_NOT_FOUND);

  if (typeof collected !== "boolean") {
    throw new ValidationError({
      message: 'O campo "collected" deve ser verdadeiro ou falso.',
      action: "Informe true para marcar a carta ou false para desmarcar.",
    });
  }

  await runSelectQuery(cardId);

  if (!collected) {
    await runDeleteQuery(userId, cardId);

    return { id: cardId, collected: false, collected_at: null };
  }

  const { collected_at } = await runInsertQuery(userId, cardId).catch(
    (error) => {
      // A atualização do catálogo pode apagar a carta logo depois da conferência.
      if (error.cause?.code === "23503") {
        throw new NotFoundError(CARD_NOT_FOUND);
      }
      throw error;
    },
  );

  return { id: cardId, collected: true, collected_at };

  async function runSelectQuery(cardId: string) {
    const results = await database.query<{ id: string }>({
      text: `
        SELECT
          id
        FROM
          pocket_cards
        WHERE
          id = $1
        LIMIT
          1
      ;`,
      values: [cardId],
    });

    if (results.rowCount === 0) {
      throw new NotFoundError(CARD_NOT_FOUND);
    }
  }

  async function runDeleteQuery(userId: string, cardId: string) {
    await database.query({
      text: `
        DELETE FROM
          user_pocket_cards
        WHERE
          user_id = $1
          AND card_id = $2
      ;`,
      values: [userId, cardId],
    });
  }

  async function runInsertQuery(userId: string, cardId: string) {
    const results = await database.query<{ collected_at: Date }>({
      text: `
        INSERT INTO
          user_pocket_cards (user_id, card_id)
        SELECT
          users.id,
          $2
        FROM
          users
        WHERE
          users.id = $1
        ON CONFLICT (user_id, card_id) DO UPDATE
        SET
          collected_at = user_pocket_cards.collected_at
        RETURNING
          collected_at
      ;`,
      values: [userId, cardId],
    });

    if (results.rowCount === 0) {
      throw new NotFoundError({
        message: "O usuário informado não foi encontrado.",
        action: "Faça login novamente e tente de novo.",
      });
    }

    return results.rows[0]!;
  }
}

const pocketCollection = {
  listSets,
  findCardsBySet,
  setCollected,
};

export default pocketCollection;
