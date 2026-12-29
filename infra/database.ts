import { attachDatabasePool } from "@vercel/functions";
import {
  Client,
  Pool,
  type ClientConfig,
  type DatabaseError,
  type PoolClient,
  type QueryConfig,
  type QueryResult,
  type QueryResultRow,
} from "pg";

import {
  ApplicationError,
  ConfigurationError,
  ServiceError,
  ValidationError,
} from "./errors.ts";

declare global {
  var databasePool: Pool | undefined;
}

// Quem executa consultas: o próprio `database` ou o `client` de uma transação.
export type DatabaseClient = {
  query<Row extends QueryResultRow>(
    queryObject: string | QueryConfig,
  ): Promise<QueryResult<Row>>;
};

function getConfig(): ClientConfig {
  const isDevelopment =
    process.env.NODE_ENV === "development" || process.env.NODE_ENV === "test";

  //local (desenvolvimento)
  if (isDevelopment) {
    return {
      host: process.env.POSTGRES_HOST,
      port: Number(process.env.POSTGRES_PORT),
      user: process.env.POSTGRES_USER,
      database: process.env.POSTGRES_DB,
      password: process.env.POSTGRES_PASSWORD,
    };
  }

  //Vercel (produção e preview)
  if (!process.env.DATABASE_URL) {
    throw new ConfigurationError({
      message: `DATABASE_URL não definida (ambiente: ${process.env.NODE_ENV}).`,
      action: "Defina a variável de ambiente DATABASE_URL no servidor.",
    });
  }

  const url = new URL(process.env.DATABASE_URL);
  url.searchParams.set("sslmode", "verify-full");
  return { connectionString: url.toString() };
}

// Uma conexão por consulta esgotava o Postgres sob carga. Fica em `globalThis`
// para o recarregamento do `next dev` não criar um pool a cada mudança.
function getPool() {
  if (!globalThis.databasePool) {
    const pool = new Pool({
      ...getConfig(),
      max: 5,
      idleTimeoutMillis: 5000,
      allowExitOnIdle: true,
    });
    // Sem este ouvinte, uma conexão ociosa derrubada pelo servidor encerraria o
    // processo; o pool já a descarta sozinho.
    pool.on("error", (error) =>
      console.error("Conexão ociosa com o banco perdida:", error),
    );
    // Na Vercel, fecha as conexões ociosas antes de a função ser suspensa.
    attachDatabasePool(pool);
    globalThis.databasePool = pool;
  }

  return globalThis.databasePool;
}

// O Postgres não guarda o caractere nulo em textos (22021) nem em JSON (22P05): é
// um dado inválido enviado por quem chamou, e não uma falha do serviço.
function toDatabaseError(error: unknown, message: string) {
  const { code } = error as DatabaseError;

  return code === "22021" || code === "22P05"
    ? new ValidationError({
        message: "Os dados enviados contêm caracteres inválidos.",
        action: "Remova os caracteres especiais e tente novamente.",
        cause: error,
      })
    : new ServiceError({ message, cause: error });
}

async function query<Row extends QueryResultRow>(
  queryObject: string | QueryConfig,
) {
  try {
    return await getPool().query<Row>(queryObject);
  } catch (error) {
    throw toDatabaseError(
      error,
      "Erro na conexão com o banco de dados ou na query.",
    );
  }
}

async function transaction<Result>(
  callback: (client: PoolClient) => Promise<Result>,
) {
  let client: PoolClient | undefined;
  let rollbackError: Error | undefined;
  try {
    client = await getPool().connect();
    await client.query("BEGIN");
    const result = await callback(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client?.query("ROLLBACK").catch((failure) => {
      rollbackError = failure;
    });

    if (error instanceof ApplicationError) {
      throw error;
    }

    throw toDatabaseError(
      error,
      "Erro na conexão com o banco de dados ou na transação.",
    );
  } finally {
    // Com `rollbackError` o pool descarta a conexão em vez de reutilizá-la.
    client?.release(rollbackError);
  }
}

async function getNewClient() {
  const client = new Client(getConfig());
  await client.connect();
  return client;
}

const database = {
  query,
  transaction,
  getNewClient,
};

export default database;
