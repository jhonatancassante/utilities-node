# Padrões do projeto

As regras que todo código deste projeto segue. Se algo novo não segue, é o código novo que muda.

**Como usar este documento**

- **Vai criar uma ferramenta ou aplicação?** Siga primeiro [Adicionando ferramentas](adding-tools.md) ou [Adicionando entretenimento](adding-entertainment.md), e volte aqui para entender o motivo de cada regra.
- **Vai mudar algo que já existe?** Leia a seção do que você vai mexer. Cada uma traz a regra, o motivo, um exemplo para copiar e as exceções.
- **Terminou?** Rode os comandos do fim da [seção 17](#commits-e-pull-requests).

Alguns exemplos usam um cadastro inventado de notas (`notes`), só para mostrar a forma.

| Seção                                                                                 | Responde à pergunta                                      |
| ------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| [1. Toda página e toda API é uma pasta](#1-toda-página-e-toda-api-é-uma-pasta)        | Onde crio o arquivo?                                     |
| [2. Rotas da API](#2-rotas-da-api)                                                    | Como escrevo a rota, que nomes uso e que status devolvo? |
| [3. Filtro de saída](#3-toda-resposta-da-api-passa-pelo-filtro)                       | Como devolvo os dados sem vazar nada?                    |
| [4. Models](#4-models)                                                                | Onde fica a regra de negócio?                            |
| [5. Consultas ao banco](#5-consultas-ao-banco-runquery)                               | Como faço um `SELECT`, `INSERT`, `UPDATE` ou `DELETE`?   |
| [6. Formato do SQL](#6-formato-do-sql)                                                | Como escrevo o texto da consulta?                        |
| [7. Tabelas, relações e migrations](#7-tabelas-relações-e-migrations)                 | Como crio uma tabela e a ligo a outra?                   |
| [8. Testes](#8-testes)                                                                | Como testo o que fiz?                                    |
| [9. Imports](#9-imports)                                                              | Como importo um arquivo?                                 |
| [10. Tipos do TypeScript](#10-tipos-do-typescript)                                    | Como digo o formato de um dado?                          |
| [11. Tempo e datas](#11-tempo-e-datas)                                                | Como escrevo prazos e datas?                             |
| [12. Segredos](#12-segredos)                                                          | Onde ponho senhas e chaves?                              |
| [13. Dependências](#13-dependências)                                                  | Como instalo um pacote?                                  |
| [14. Permissões](#14-permissões)                                                      | Como libero algo só para algumas pessoas?                |
| [15. Erros](#15-erros)                                                                | Como aviso que algo deu errado?                          |
| [16. Telas e textos](#16-telas-e-textos)                                              | O que toda tela precisa ter?                             |
| [17. Commits, Pull Requests e documentação](#17-commits-pull-requests-e-documentação) | Como escrevo a mensagem do commit?                       |
| [18. Idioma](#18-idioma)                                                              | Escrevo em português ou em inglês?                       |

O caminho de uma requisição, para situar as seções:

```text
navegador → rota (2) → model (4) → run...Query (5) → banco (7)
navegador ← filterOutput (3) ← rota ← model ← run...Query
```

## 1. Toda página e toda API é uma pasta

O caminho do endereço vira pasta em `app/`, e o arquivo dentro dela tem o nome que o Next.js exige: `page.tsx` para página e `route.ts` para API.

| Endereço                   | Certo                                  | Errado                           |
| -------------------------- | -------------------------------------- | -------------------------------- |
| `/tools/qr-code`           | `app/tools/qr-code/page.tsx`           | `app/tools/qr-code.tsx`          |
| `/api/v1/users`            | `app/api/v1/users/route.ts`            | `app/api/v1/users.ts`            |
| `/api/v1/users/{username}` | `app/api/v1/users/[username]/route.ts` | `app/api/v1/users/[username].ts` |

- **Página com estado, clique ou formulário:** o `page.tsx` guarda o `metadata` (título e descrição) e a tela fica em `client.tsx`, ao lado, começando com `"use client"`.
- **API:** exporte sempre todos os métodos, mesmo os que a rota não aceita. É o que faz o `405` sair no formato padrão:

```ts
export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController({ GET: getHandler });
```

Os arquivos `.ts` e `.tsx` de `app/` são só `page.tsx`, `client.tsx`, `route.ts`, `layout.tsx` e `not-found.tsx`. `tests/unit/app.test.ts` falha se aparecer outro nome ou se faltar um método. O resto vai para `components/`, `features/`, `lib/` ou `models/`. Cada componente é `components/<Nome>/index.tsx`, e o que é só de uma ferramenta fica em `features/<slug>/`.

## 2. Rotas da API

A rota só cuida de HTTP: lê a requisição, chama o model e responde. Regra de negócio e consulta ao banco ficam em `models/`.

### Um exemplo completo

```ts
import controller, {
  type ControllerRequest,
  type ControllerResponse,
} from "@/infra/controller.ts";
import authorization from "@/models/authorization.ts";
import note from "@/models/note.ts";
import type { User } from "@/models/user.ts";

export const { GET, POST, PUT, PATCH, DELETE, OPTIONS } =
  controller.createController(
    {
      POST: [controller.canRequest("create:note"), postHandler],
    },
    { middlewares: [controller.injectAnonymousOrUser] },
  );

async function postHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToPost = request.context.user as User;
  const newNote = await note.create(request.body);

  const secureOutputValues = authorization.filterOutput(
    userTryingToPost,
    "read:note",
    newNote,
  );

  return response.status(201).json(secureOutputValues);
}
```

Na ordem em que acontece:

1. `injectAnonymousOrUser` descobre quem está chamando e guarda em `request.context.user`. Sem login, é o usuário anônimo.
2. `canRequest` barra com `403` quem não tem a feature. **Ele vem sempre antes do handler**, no mesmo array. Só fica sem ele o que qualquer visitante pode fazer (`GET /status`) ou o que tem uma checagem própria, como o `authorizePatch` de `app/api/v1/admin/users/[username]/route.ts`, que exige features diferentes conforme os campos enviados.
3. O handler chama o model, que faz o trabalho.
4. O resultado passa pelo filtro ([seção 3](#3-toda-resposta-da-api-passa-pelo-filtro)) e sai com o status certo.

### Os nomes seguem o método HTTP

A função que atende o método é `<método>Handler`, e a pessoa que está chamando é `userTryingTo<Método>`:

| Método   | Para quê            | Função          | Quem chama           |
| -------- | ------------------- | --------------- | -------------------- |
| `GET`    | Consultar           | `getHandler`    | `userTryingToGet`    |
| `POST`   | Criar ou executar   | `postHandler`   | `userTryingToPost`   |
| `PATCH`  | Alterar parte       | `patchHandler`  | `userTryingToPatch`  |
| `DELETE` | Excluir ou encerrar | `deleteHandler` | `userTryingToDelete` |

```ts
// Errado: o nome segue a ação, e cada pessoa escolheria um verbo diferente.
const userTryingToCreate = request.context.user;
const userTryingToUpdate = request.context.user;
const userTryingToList = request.context.user;

// Certo: o nome segue o método, e só existe uma resposta possível.
const userTryingToPost = request.context.user as User;
const userTryingToPatch = request.context.user as User;
const userTryingToGet = request.context.user as User;
```

- Vale também quando o `POST` ou o `DELETE` só muda um estado. Banir uma conta é `POST /admin/users/{username}/ban`, então é `userTryingToPost`.
- Dois métodos da mesma rota fazem quase a mesma coisa? Extraia só a parte igual para uma função e passe `userTryingToPost` e `userTryingToDelete` como parâmetro, como em `app/api/v1/admin/users/[username]/ban/route.ts`.
- O único nome fora da tabela é `userTryingToRequest`, dentro do `canRequest`, que serve a todos os métodos.

`tests/unit/app.test.ts` falha se o nome não combinar com o método.

### Qual status devolver

| Status | Quando                         | Exemplo                                               |
| ------ | ------------------------------ | ----------------------------------------------------- |
| `201`  | Criou um registro              | `POST /users`, `POST /admin/roles`                    |
| `200`  | Todo o resto que deu certo     | `GET`, `PATCH`, `DELETE`, banir, suspender            |
| `4xx`  | A pessoa precisa corrigir algo | Lançado por uma classe de erro, [seção 15](#15-erros) |

- **`PATCH` e `DELETE` devolvem o registro alterado ou excluído**, já filtrado. Nunca respondem `204` nem corpo vazio: quem chamou fica sabendo como o registro ficou sem precisar de outra consulta.
- O status vem escrito na resposta: `response.status(200).json(...)`, mesmo quando é `200`.

As exceções, cada uma com seu motivo:

| Rota                    | Status         | Motivo                                                                                      |
| ----------------------- | -------------- | ------------------------------------------------------------------------------------------- |
| `POST /sessions`        | `202`          | A senha está certa, mas a sessão só nasce depois do código enviado por e-mail               |
| `POST /migrations`      | `201` ou `200` | `201` se aplicou alguma migration; `200` se não havia nenhuma                               |
| `POST /password-resets` | `200`          | A resposta é igual exista ou não a conta, para ninguém descobrir quais e-mails têm cadastro |

## 3. Toda resposta da API passa pelo filtro

Nenhuma rota devolve o que veio do banco direto. A saída passa por `authorization.filterOutput`, mesmo quando hoje devolve todos os campos. Assim, um campo sensível criado depois no banco não sai na resposta por engano:

```ts
async function getHandler(
  request: ControllerRequest,
  response: ControllerResponse,
) {
  const userTryingToGet = request.context.user as User;
  const userFound = await user.findOneById(userTryingToGet.id);

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:user:self",
    userFound,
  );

  return response.status(200).json(secureOutputValues);
}
```

- **O nome é fixo:** o resultado do filtro se chama `secureOutputValues`, e o primeiro parâmetro é o `userTryingTo<Método>` da [seção 2](#os-nomes-seguem-o-método-http). `tests/unit/app.test.ts` falha se uma rota fugir disso.
- **Onde ficam os campos:** em `models/authorization.ts`, como uma lista em `OUTPUT_FIELDS` ou, quando há regra de dono ou objeto aninhado, um `if` em `filterOutput`.
- **O nome da saída** segue o formato das features (`ação:recurso`), mas só escolhe os campos. Quem libera a rota é o `controller.canRequest`.
- **Listagem paginada:** passe o retorno inteiro do model. O filtro trata `records` e os demais campos da página.
- Um nome sem regra devolve `undefined`, e a resposta sai vazia.

## 4. Models

O model guarda as regras de negócio e fala com o banco. Ele não sabe nada de HTTP: não recebe `request`, não devolve status.

**O arquivo termina com um objeto que tem o nome do arquivo**, e esse objeto é o `export default`:

```ts
// models/password-reset.ts
async function create(userId: string) {
  // ...
}

async function findOneValidById(id: unknown) {
  // ...
}

const passwordReset = { create, findOneValidById };

export default passwordReset;
```

Assim, quem usa sabe de onde veio cada função: `passwordReset.create(...)`, `user.create(...)`.

| Arquivo                    | Objeto          |
| -------------------------- | --------------- |
| `models/user.ts`           | `user`          |
| `models/role.ts`           | `role`          |
| `models/password-reset.ts` | `passwordReset` |

- Função que só o próprio arquivo usa não entra no objeto.
- **Nomes das funções:** `create`, `update` e `delete` escrevem; `findOneBy<Campo>` busca um registro; `findAll` e `list` buscam vários.
- **`findOneBy...` nunca devolve `null`.** Se não achou, lança `NotFoundError`. Quem chama pode usar o resultado direto, sem um `if`:

```ts
// Errado: cada rota precisa lembrar de conferir, e um dia alguém esquece.
const userFound = await user.findOneByUsername(username);
if (!userFound) {
  return response.status(404).json({ message: "Não encontrado" });
}

// Certo: se não existir, o model lança o erro e o controller responde 404.
const userFound = await user.findOneByUsername(username);
```

- **Um cadastro simples não precisa de consulta própria.** `insertRecord`, `findRecordById`, `updateRecord`, `softDeleteRecord` (`lib/server/record-helpers.ts`) e `findPage` (`lib/server/find-page.ts`) já fazem tudo do jeito certo. Escreva uma consulta quando precisar de algo que eles não fazem.

## 5. Consultas ao banco: `run...Query`

**Toda consulta fica dentro de uma função `run<Comando>Query`, declarada no fim da função que a usa.** O nome diz o comando do SQL:

| Comando  | Função           |
| -------- | ---------------- |
| `SELECT` | `runSelectQuery` |
| `INSERT` | `runInsertQuery` |
| `UPDATE` | `runUpdateQuery` |
| `DELETE` | `runDeleteQuery` |

```ts
async function create(userId: string) {
  const expiresAt = new Date(Date.now() + EXPIRATION_IN_MILLISECONDS);

  const newToken = await runInsertQuery(userId, expiresAt);

  return newToken;

  async function runInsertQuery(userId: string, expiresAt: Date) {
    const results = await database.query<ActivationToken>({
      text: `
        INSERT INTO
          user_activation_tokens (user_id, expires_at)
        VALUES
          ($1, $2)
        RETURNING
          *
      ;`,
      values: [userId, expiresAt],
    });

    return results.rows[0];
  }
}
```

**Por que assim?** As primeiras linhas contam a história: calcula o prazo, grava, devolve. Quem só quer entender o que a função faz para no `return`. Quem precisa do SQL sabe que ele está logo abaixo. O JavaScript permite chamar uma função declarada depois do `return`, porque lê as declarações `function` antes de executar o resto.

```ts
// Errado: a regra e o SQL se misturam, e é preciso ler tudo para entender.
async function create(userId: string) {
  const expiresAt = new Date(Date.now() + EXPIRATION_IN_MILLISECONDS);
  const results = await database.query({
    text: "INSERT INTO user_activation_tokens (user_id, expires_at) VALUES ($1, $2) RETURNING *;",
    values: [userId, expiresAt],
  });
  return results.rows[0];
}
```

### As regras, uma a uma

1. **Vale sempre**, mesmo para uma consulta de uma linha usada uma vez só.
2. **Os valores chegam por parâmetro**, e a função devolve os dados prontos (`results.rows[0]` para um registro, `results.rows` para vários), nunca o `results` inteiro. O tipo da linha vai na consulta: `database.query<Role>(...)` ([seção 10](#10-tipos-do-typescript)).
3. **O valor que vem de fora vai em `values`**, com `$1`, `$2`. Nunca dentro do texto: é isso que impede alguém de mandar um pedaço de SQL no lugar do nome (SQL injection).

```ts
// Errado e perigoso.
text: `SELECT * FROM users WHERE username = '${username}';`;

// Certo: o texto traz WHERE username = $1, e o valor vai separado.
values: [username];
```

4. **Se não achar é um erro, ele é lançado dentro da `run...Query`**, logo depois da consulta:

```ts
async function findOneValidById(tokenId: string) {
  const tokenFound = await runSelectQuery(tokenId);

  return tokenFound;

  async function runSelectQuery(tokenId: string) {
    const results = await database.query<ActivationToken>({
      text: `
        SELECT
          *
        FROM
          user_activation_tokens
        WHERE
          id = $1
          AND expires_at > NOW()
          AND used_at IS NULL
        LIMIT
          1
      ;`,
      values: [tokenId],
    });

    if (results.rowCount === 0) {
      throw new NotFoundError({
        message:
          "O token de ativação utilizado não foi encontrado no sistema ou expirou.",
        action: "Faça um novo cadastro.",
      });
    }

    return results.rows[0];
  }
}
```

5. **Duas consultas do mesmo comando na mesma função?** Ponha o alvo no meio do nome: `runSelectPropertyQuery` e `runSelectIssuerQuery` (em `certificate.create`), `runSelectTotalQuery` e `runSelectRecordsQuery` (em `findPage`).
6. **Várias gravações que só valem juntas ficam em uma transação.** Se uma falhar, o banco desfaz todas. As `run…Query` recebem `client` como **primeiro parâmetro** e consultam por ele, não por `database`. Só uma função que também funciona fora de transação deixa o `client` por último, com valor padrão (`client = database`), como `insertRecord`:

```ts
async function save(tokenId: string, userId: string, newEmail: string) {
  const expiresAt = new Date(Date.now() + EXPIRATION_IN_MILLISECONDS);

  await database.transaction(async (client) => {
    await runDeleteQuery(client, userId);
    await runInsertQuery(client, tokenId, userId, newEmail, expiresAt);
  });

  async function runDeleteQuery(client: DatabaseClient, userId: string) {
    await client.query({
      text: `
        DELETE FROM
          user_email_change_tokens
        WHERE
          user_id = $1
      ;`,
      values: [userId],
    });
  }

  async function runInsertQuery(
    client: DatabaseClient,
    tokenId: string,
    userId: string,
    newEmail: string,
    expiresAt: Date,
  ) {
    await client.query({
      text: `
        INSERT INTO
          user_email_change_tokens (id, user_id, new_email, expires_at)
        VALUES
          ($1, $2, $3, $4)
      ;`,
      values: [tokenId, userId, newEmail, expiresAt],
    });
  }
}
```

> Transação que mexe na conta e em algo dela (links, sessões) trava a conta **primeiro** (`SELECT ... FOR UPDATE OF users`). Se uma trava a conta e depois o link, e outra o link e depois a conta, uma espera a outra e o banco cancela uma das duas com erro.
>
> Usar `database.query` dentro de uma transação é um erro comum: a consulta sai por outra conexão, fica de fora do "tudo ou nada" e ainda pode travar esperando a própria transação terminar.

**Onde vale:** em `models/` e `lib/server/`. Rotas não consultam o banco. Nos testes, `database.query` pode ser usado direto para preparar ou conferir dados.

## 6. Formato do SQL

**Cada palavra-chave fica sozinha na linha, em maiúsculas, com o conteúdo embaixo, dois espaços para dentro. O `;` fecha a consulta.** A leitura é de cima para baixo: o que busco, de onde, com que condição.

```sql
SELECT
  id,
  username,
  email
FROM
  users
WHERE
  LOWER(username) = LOWER($1)
  AND deleted_at IS NULL
ORDER BY
  username
LIMIT
  1
;
```

```sql
-- Errado: tudo junto, em minúsculas e sem ;
select id, username, email from users where lower(username) = lower($1) and deleted_at is null limit 1
```

### Os quatro comandos

```sql
INSERT INTO
  sessions (token, user_id, expires_at)
VALUES
  ($1, $2, $3)
RETURNING
  *
;
```

```sql
UPDATE
  users
SET
  password = $2,
  updated_at = timezone('utc', now())
WHERE
  id = $1
RETURNING
  *
;
```

```sql
DELETE FROM
  login_codes
WHERE
  id = $1
RETURNING
  user_id
;
```

### As regras

| Item                     | Como fica                                                                                                                        |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| Palavras-chave sozinhas  | `SELECT`, `FROM`, `WHERE`, `INSERT INTO`, `VALUES`, `UPDATE`, `SET`, `DELETE FROM`, `RETURNING`, `ORDER BY`, `GROUP BY`, `LIMIT` |
| Outras palavras do SQL   | Em maiúsculas, na linha do conteúdo: `AND`, `OR`, `AS`, `IS NULL`, `INNER JOIN ... ON`, `ASC`, `DESC`                            |
| Colunas                  | Uma por linha no `SELECT`, no `SET` e no `RETURNING`; juntas no `INSERT INTO` e no `VALUES`                                      |
| Condições                | Uma por linha, com o `AND` ou `OR` **no começo** da linha                                                                        |
| Nomes de tabela e coluna | Em minúsculas, com `snake_case`                                                                                                  |
| Parênteses com consulta  | O conteúdo entra mais dois espaços                                                                                               |
| `;`                      | Sempre, sozinho na última linha                                                                                                  |

No JavaScript, o texto começa na linha de baixo da crase, e o `;` fica colado na crase que fecha:

```ts
text: `
  SELECT
    *
  FROM
    users
;`,
```

Com `JOIN`, condições agrupadas e uma consulta dentro da outra:

```sql
SELECT
  sessions.*,
  (
    SELECT
      COUNT(*)::int
    FROM
      user_ban_events
    WHERE
      user_ban_events.user_id = users.id
  ) AS ban_events
FROM
  sessions
  INNER JOIN users ON users.id = sessions.user_id
WHERE
  sessions.token = $1
  AND (
    users.timeout_until IS NULL
    OR users.timeout_until <= NOW()
  )
;
```

**Vale em todo lugar:** models, migrations (`pgm.sql`), testes e exemplos da documentação. O Prettier não formata SQL, então confira antes de enviar.

## 7. Tabelas, relações e migrations

### Toda tabela começa assim

Uma tabela que guarda registros tem sempre `id`, `created_at` e `updated_at`:

```ts
import type { MigrationBuilder } from "node-pg-migrate";

export const up = (pgm: MigrationBuilder) => {
  pgm.createTable("notes", {
    id: {
      type: "uuid",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },
    title: { type: "varchar(100)", notNull: true },
    deleted_at: { type: "timestamptz" },
    created_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("timezone('utc', now())"),
    },
    updated_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("timezone('utc', now())"),
    },
  });
};

export const down = false;
```

| Coluna       | Para quê                                                                                              |
| ------------ | ----------------------------------------------------------------------------------------------------- |
| `id`         | UUID gerado pelo banco. Um número em sequência contaria quantos registros existem e seria adivinhável |
| `created_at` | Quando foi criado. Nunca muda                                                                         |
| `updated_at` | Quando mudou pela última vez                                                                          |
| `deleted_at` | Quando foi excluído; vazio enquanto existe. Só nas tabelas em que se pode excluir                     |

- **Todo `UPDATE` grava `updated_at = timezone('utc', now())`.** O banco não faz isso sozinho.
- Tabelas no plural e em inglês (`users`, `roles`), colunas em `snake_case` (`user_id`). Datas em `timestamptz`.

As tabelas sem essas colunas, e o motivo:

| Tabela                                                                                    | Sem                               | Motivo                                                                                |
| ----------------------------------------------------------------------------------------- | --------------------------------- | ------------------------------------------------------------------------------------- |
| `user_ban_events`                                                                         | `updated_at`                      | É histórico: o que aconteceu não se altera                                            |
| `user_email_change_tokens`                                                                | `updated_at`                      | O link é usado uma vez e apagado                                                      |
| `login_codes`                                                                             | `created_at` e `updated_at`       | Um código por conta, trocado a cada login e válido por 10 minutos                     |
| `rate_limits`, `usage_daily_counts`, `character_daily_counts`, `markitdown_monthly_usage` | `id`, `created_at` e `updated_at` | São contadores: a linha é identificada pela chave, pelo dia ou pelo mês               |
| `real_estate_property_imports`                                                            | `updated_at`                      | É temporária: a importação termina ou vence, e a linha sai                            |
| `real_estate_property_import_chunks`                                                      | `id` e `updated_at`               | Cada lote é identificado pela importação e pelo número, e não muda depois de recebido |
| `user_pocket_cards`                                                                       | `id`, `created_at` e `updated_at` | Liga uma conta a uma carta; `collected_at` diz quando                                 |
| `pocket_sets`, `pocket_cards`                                                             | `id` em UUID                      | O código vem do PocketDecks e identifica a mesma carta lá e aqui                      |

Uma tabela nova só entra nesses casos se tiver o mesmo motivo. Na dúvida, use as três colunas.

### Toda relação tem chave estrangeira

**É obrigatório:** uma coluna que guarda o `id` de outra tabela leva `references`. Sem ela, o banco aceita uma nota de um usuário que não existe, e o erro só aparece muito depois, numa tela quebrada. Com ela, o banco recusa na hora.

```ts
// Errado: é só um uuid qualquer, o banco não confere nada.
user_id: { type: "uuid", notNull: true },

// Certo: o banco garante que o usuário existe.
user_id: {
  type: "uuid",
  notNull: true,
  references: "users",
  onDelete: "CASCADE",
},
```

São sempre três decisões:

1. **`references`:** o nome da tabela de origem.
2. **`onDelete`:** o que acontece com a linha se a de origem for apagada de verdade:

| Valor        | O que faz                          | Quando usar                                          | Exemplos                               |
| ------------ | ---------------------------------- | ---------------------------------------------------- | -------------------------------------- |
| `"CASCADE"`  | Apaga junto                        | A linha não tem sentido sem a origem                 | `sessions`, `login_codes`, tokens      |
| `"SET NULL"` | Mantém a linha, com a coluna vazia | É histórico e precisa sobrar (a coluna aceita vazio) | `user_ban_events`, `certificates`      |
| Sem nada     | Impede apagar a origem             | A origem só tem exclusão lógica e nunca é apagada    | `users.role_id`, `pocket_cards.set_id` |

> Para `users`, escolha sempre entre `CASCADE` e `SET NULL`: um cadastro nunca ativado é apagado de verdade quando alguém usa o mesmo e-mail de novo, e uma chave sem `onDelete` faria esse cadastro falhar.

3. **O índice:** o Postgres não cria índice para a chave estrangeira. Sem ele, "todas as notas deste usuário" lê a tabela inteira:

```ts
pgm.createIndex("notes", "user_id");
```

O índice só é dispensado quando a coluna já é a chave primária ou a primeira dela (`login_codes.user_id`, `user_pocket_cards.user_id`).

Para ligar uma tabela **que já existe**, crie uma migration nova:

```ts
import type { MigrationBuilder } from "node-pg-migrate";

export const up = (pgm: MigrationBuilder) => {
  pgm.addColumns("notes", {
    user_id: { type: "uuid", references: "users", onDelete: "SET NULL" },
  });
  pgm.createIndex("notes", "user_id");
};

export const down = false;
```

**Sem chave ficam só dois casos.** O primeiro é o de listas dentro de uma coluna, que o Postgres não permite: `users.features` e `roles.features` guardam nomes de features. Aí é o model que confere se cada nome existe (`models/feature.ts`). Para relações novas, prefira uma tabela com chave estrangeira. O segundo é `certificates.physical_property_id`: é o código do imóvel na prefeitura, que se repete a cada ano em `real_estate_properties`, e a certidão guarda uma cópia dos dados do imóvel no dia da emissão.

### A exclusão é lógica

"Excluir" grava `deleted_at`, e as consultas filtram `deleted_at IS NULL`. O registro some do site, mas dá para recuperar. Só o que é temporário sai de verdade: sessões e códigos vencidos, limites de tentativas e cadastros nunca ativados.

### Migrations

**Toda migration nasce do comando do `package.json`.** É obrigatório, sem exceção:

```bash
npm run migrations:create -- add-color-to-notes
```

O comando põe na frente do nome a data e a hora em que ele rodou, até o milissegundo (`1798401755258_add-color-to-notes.ts`). Esse número é o timestamp, e é ele que decide a ordem em que as migrations rodam.

- **Nunca crie o arquivo à mão, copie outra migration nem mude o número.** Depois do comando, só o conteúdo do arquivo muda. Errou o nome antes de aplicar? Apague o arquivo e rode o comando de novo.
- **Uma migration por comando.** Precisa de três? Rode três vezes, na ordem em que elas devem ser aplicadas.

| Nome                               | Por que está errado                                                       |
| ---------------------------------- | ------------------------------------------------------------------------- |
| `0001_create-notes.ts`             | Não é data: fica antes de todas as outras, até das que já foram aplicadas |
| `1798243200000_create-notes.ts`    | Milissegundos zerados: a data foi digitada, não veio do comando           |
| `1798401755259_create-comments.ts` | Cópia da anterior com mais 1: duas pessoas podem chegar ao mesmo número   |

Uma migration com número menor que o da última aplicada é recusada, e **nenhuma** pendente roda. Depois de publicada, não dá para consertar: o nome fica gravado no banco. Algumas antigas têm o número digitado à mão e ficam como estão. `tests/unit/infra/migrations.test.ts` confere os nomes das criadas depois delas.

- **Toda migration termina com `export const down = false;`.** Não existe desfazer: para reverter algo, crie uma migration nova que faça o contrário.
- **Migration já aplicada nunca se altera nem se renomeia**, nem para formatar: crie outra. As antigas, em `.js`, com nome em português ou SQL fora do formato, ficam como estão. As novas nascem em `.ts`.
- O SQL dentro de `pgm.sql` segue a [seção 6](#6-formato-do-sql).
- As demais regras estão em [Migrations](development.md#migrations).

## 8. Testes

Toda regra nova ou corrigida chega com o seu teste. Os testes espelham as pastas do código original.

### Integração primeiro

**Se dá para testar por uma rota ou com o banco, o teste é de integração.** Ele passa por tudo o que o usuário usa de verdade: rota, permissão, model, SQL e filtro. Um teste unitário do model com o banco simulado continua passando mesmo com o SQL quebrado, e falha quando só a forma de escrever o SQL muda.

Ter teste unitário não é errado. Ele só não repete o que a integração já cobre: entra, e fica, no que ela não alcança.

| Situação                                             | Exemplo                                                                            |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Roda só no navegador                                 | `lib/client/`, a lógica das ferramentas em `features/<slug>/lib/`                  |
| Conta, texto ou regra com muitas combinações         | Valor venal, validação de e-mail e senha, regras da ficha de personagem            |
| Falha ou configuração que o teste não provoca na API | Variável de ambiente ausente, erro inesperado, cache, serviço externo (Cloudinary) |
| Segunda barreira, que a rota não deixa acontecer     | O filtro de saída e as permissões em `models/authorization.ts`                     |
| Estrutura do projeto                                 | `tests/unit/app.test.ts`, `tests/unit/next.config.test.ts`, `tests/unit/configs/`  |

- **Não repita.** Se um teste de integração já falha quando a regra quebra, não escreva o unitário. Na dúvida, quebre a regra no código e rode a integração: se ela falhar, está coberto.
- **Achou um caso sem teste?** Acrescente-o no arquivo de integração da rota. Se nenhuma rota chega nele sozinha (duas operações ao mesmo tempo, uma segunda barreira), use `tests/integration/models/`, `infra/` ou `lib/server/`.
- **Não simule o banco** (`jest.spyOn(database, "query")`) para conferir o texto do SQL. Simule só o que está fora do projeto, como o envio de e-mail que precisa falhar.
- **Vai apagar um unitário repetido?** Faça antes o teste da quebra acima, para não perder uma proteção que só ele dava.

### Integração

Um arquivo por método (`get.test.ts`, `post.test.ts`, `patch.test.ts`, `delete.test.ts`), na pasta que espelha a rota: `app/api/v1/users/[username]/route.ts` é testado em `tests/integration/api/v1/users/[username]/patch.test.ts`.

| Nível               | O que diz            | Exemplo                                                             |
| ------------------- | -------------------- | ------------------------------------------------------------------- |
| Primeiro `describe` | O método e a rota    | `"PATCH /api/v1/users/[username]"`                                  |
| Segundo `describe`  | Quem está chamando   | `"Usuário anônimo"`, `"Usuário padrão"` ou `"Usuário privilegiado"` |
| `test`              | O que é feito e como | `"Alterando um usuário"`, `"Com nome de usuário inexistente"`       |

```ts
import orchestrator from "@/tests/orchestrator.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("PATCH /api/v1/users/[username]", () => {
  describe("Usuário anônimo", () => {
    test("Alterando um usuário", async () => {
      const createdUser = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/users/${createdUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username: "newUniqueUsername",
          }),
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: 'Verifique se o seu usuário possui a feature "update:user".',
        status_code: 403,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Com nome de usuário inexistente", async () => {
      const createdUser = await orchestrator.createUser();
      await orchestrator.activateUser(createdUser);
      const createdUserSessionObject =
        await orchestrator.createSession(createdUser);

      const response = await fetch(
        `${orchestrator.API_URL}/users/UsuarioInexistente`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${createdUserSessionObject.token}`,
          },
        },
      );
      expect(response.status).toBe(404);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "NotFoundError",
        message: "O nome de usuário informado não foi encontrado no sistema.",
        action:
          "Verifique se digitou o nome de usuário corretamente e tente novamente.",
        status_code: 404,
      });
    });
  });
});
```

- Confira o status e, nos erros, o corpo inteiro: `name`, `message`, `action` e `status_code`.
- Crie usuários, sessões e permissões pelo [orchestrator](development.md#orchestrator).
- **A exceção é `tests/integration/_use-cases/`:** cada arquivo é um fluxo completo, e cada `test` é um passo que depende do anterior (cadastrar, receber o e-mail, ativar, entrar).
- `tests/integration/models/`, `infra/` e `lib/server/` guardam o que depende do banco ou do servidor de e-mail e não é exercitado por uma rota só. Usam os nomes dos testes unitários.

### O que um teste de sucesso confere

Para cada método que funciona, pelo menos um teste confere tudo, **nesta ordem**:

1. **O status, antes de ler o corpo.** Se a rota falhar, o teste diz "esperava 201, veio 403" em vez de um erro confuso sobre o corpo.
2. **O corpo inteiro, com `toEqual`.** Um campo a mais, como uma senha, faz o teste falhar. `toMatchObject` deixaria passar.
3. **O `id` é um UUID v4**, quando o registro é criado. Quando ele já existia, compare com o `id` conhecido.
4. **As datas são válidas.** Em um `PATCH` ou `DELETE`, confira também se `updated_at` avançou.
5. **O que ficou no banco**, quando a rota grava. A resposta pode dizer que gravou sem ter gravado.

Ao criar:

```ts
import { version as uuidVersion } from "uuid";

test("Criando um perfil de acesso", async () => {
  const { session } = await orchestrator.createUserWithFeatures(
    ["create:role", "read:usage"],
    { level: 10 },
  );

  const response = await fetch(`${orchestrator.API_URL}/admin/roles`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: `session_id=${session.token}`,
    },
    body: JSON.stringify({
      name: "Suporte",
      description: "Atende os usuários.",
      features: ["read:usage"],
      level: 9,
    }),
  });
  // 1. Status
  expect(response.status).toBe(201);

  const responseBody = await response.json();

  // 2. Corpo inteiro: o que o banco gera é comparado com ele mesmo
  expect(responseBody).toEqual({
    id: responseBody.id,
    name: "Suporte",
    description: "Atende os usuários.",
    features: ["read:usage"],
    level: 9,
    can_edit_same_level: false,
    created_at: responseBody.created_at,
    updated_at: responseBody.updated_at,
  });

  // 3 e 4. O que o banco gerou tem o formato certo
  expect(uuidVersion(responseBody.id)).toBe(4);
  expect(Date.parse(responseBody.created_at)).not.toBeNaN();
  expect(Date.parse(responseBody.updated_at)).not.toBeNaN();

  // 5. Foi gravado
  const roleInDatabase = (await role.findAll()).find(
    (item) => item.id === responseBody.id,
  );
  expect(roleInDatabase!.name).toBe("Suporte");
});
```

Ao alterar ou excluir, `updated_at` precisa ter avançado:

```ts
expect(responseBody.updated_at > role.updated_at.toISOString()).toBe(true);
```

Os outros testes de sucesso do mesmo método conferem só o que os torna diferentes.

### Unitário

Só para o que a [integração não alcança](#integração-primeiro), sem banco e sem rede. `models/authorization.ts` é testado em `tests/unit/models/authorization.test.ts`.

| Nível               | O que diz                                        | Exemplo                                   |
| ------------------- | ------------------------------------------------ | ----------------------------------------- |
| Primeiro `describe` | O arquivo testado                                | `"models/authorization.ts"`               |
| Segundo `describe`  | A função (para classe ou dado, o nome do export) | `".can()"`, `"ValidationError"`           |
| `test`              | A situação                                       | `"Sem usuário"`, `"Usuário sem features"` |

```ts
import authorization from "@/models/authorization.ts";
import { InternalServerError } from "@/infra/errors.ts";

describe("models/authorization.ts", () => {
  describe(".can()", () => {
    test("Sem usuário", () => {
      expect(() =>
        // @ts-expect-error argumentos inválidos de propósito
        authorization.can(),
      ).toThrow(InternalServerError);
    });

    test("Usuário sem features", () => {
      const createdUser = {
        username: "UserWithoutFeatures",
      };

      expect(() =>
        // @ts-expect-error argumentos inválidos de propósito
        authorization.can(createdUser),
      ).toThrow(InternalServerError);
    });
  });
});
```

### O que testar

- Cálculo, filtro, permissão, validação e o que muda no banco. Não teste dado fixo: "uma conta banida não consegue entrar" é uma regra; "o paladino vem com Golpe Divino" é só uma cópia do catálogo.
- Não leia o código-fonte de um arquivo para testar o texto dele; para isso existem o ESLint e o build. As exceções são `tests/unit/app.test.ts` (seções 1 a 3), `tests/unit/styles/globals.test.ts` (contraste e uso das cores) e `tests/unit/configs/` (registro de uso das ferramentas e aplicações).

## 9. Imports

**Arquivo do projeto: alias `@/` mais o caminho completo, com a extensão verdadeira no final: `.ts`, ou `.tsx` se o arquivo tem tela.** O `@/` é a raiz do projeto, então o caminho é o mesmo em qualquer pasta e não quebra quando o arquivo muda de lugar.

**Dependência: do jeito que o pacote manda, sem extensão.** Só use a extensão se a documentação dele exigir.

| O que importa                             | Certo                               | Errado                                |
| ----------------------------------------- | ----------------------------------- | ------------------------------------- |
| Arquivo do projeto                        | `"@/models/user.ts"`                | `"@/models/user"`, `"models/user.ts"` |
| Arquivo de outra pasta                    | `"@/infra/database.ts"`             | `"../../infra/database.ts"`           |
| Arquivo da mesma pasta                    | `"./client.tsx"`                    | `"./client"`                          |
| Orchestrator, nos testes                  | `"@/tests/orchestrator.ts"`         | `"tests/orchestrator.ts"`             |
| Componente (é uma pasta, com `index.tsx`) | `"@/components/LinkCard"`           | `"@/components/LinkCard/index.tsx"`   |
| Peça do shadcn/ui                         | `"@/components/ui/button"`          | `"@/components/ui/button.tsx"`        |
| CSS e JSON                                | `"@/styles/globals.css"`            | Sem a extensão                        |
| Só o tipo                                 | `import type { User } from ...`     | `import { User } from ...`            |
| Dependência                               | `"swr"`, `"next/link"`, `"node:fs"` | `"next/link.js"`                      |

```ts
import crypto from "node:crypto";

import { version as uuidVersion } from "uuid";

import database from "@/infra/database.ts";
import user from "@/models/user.ts";
```

O caminho relativo (`./`) só vale para um arquivo da **mesma pasta**. Se precisar de `../`, use `@/`.

## 10. Tipos do TypeScript

O projeto é em TypeScript, no modo estrito. Um campo escrito errado, um valor que pode não existir ou um parâmetro esquecido aparecem no editor, antes de rodar. Só as migrations antigas ficam em `.js`, porque já rodaram em produção.

**O tipo mora no arquivo que é dono do dado.** Não existe pasta `types/`: quem precisa importa de lá, com `import type`:

```ts
// models/note.ts: o tipo de uma linha da tabela fica no model.
export type Note = RecordRow & {
  title: string;
  content: string | null;
};

// Em outro arquivo:
import type { Note } from "@/models/note.ts";
```

| O que é                       | Onde fica                    | Exemplo                              |
| ----------------------------- | ---------------------------- | ------------------------------------ |
| Linha de uma tabela           | O model                      | `Role`, em `models/role.ts`          |
| O que a API devolve às telas  | `lib/client/api.ts`          | `RoleItem`: nela, as datas são texto |
| Nomes de features             | `configs/features.ts`        | `Feature`                            |
| Propriedades de um componente | O próprio componente         | `DataTableProps`                     |
| Dado que uma tela só usa      | A própria tela, sem `export` | `NoteItem`                           |

- **O TypeScript descobre o resto.** Escreva o tipo dos parâmetros; o do retorno e o das variáveis, só quando ele não consegue sozinho.
- **Dado de fora chega como `unknown`** e só vira um tipo depois de conferido. O tipo some quando o código roda: quem barra um dado errado continua sendo a validação do model.
- **Sem `any`.** A única exceção é `request.body`, no `infra/controller.ts`, porque o corpo pode ser qualquer coisa; o model o recebe como `unknown`.
- **`as` só depois de uma checagem que já garantiu o tipo**, como `request.context.user as User` depois do `canRequest`. O `!` segue a mesma regra: `results.rows[0]!` depois de um `INSERT ... RETURNING` ou de conferir o `rowCount`.
- **`@ts-expect-error` só nos testes** que mandam um argumento errado de propósito, com o motivo ao lado.
- Não use `enum`, `namespace` nem `private` no construtor: o Node.js executa os arquivos `.ts` apagando os tipos, e essas formas geram código. No lugar, use uma união (`"asc" | "desc"`).

```ts
// Errado: o tipo afirma algo que ninguém conferiu.
const { title } = request.body as Note;

// Certo: o model confere e devolve um erro claro.
const newNote = await note.create(request.body);
```

Para conferir o projeto inteiro:

```bash
npm run lint:types:check
```

O projeto tem as duas versões do TypeScript, e o motivo está em [Atualização de dependências](development.md#atualização-de-dependências).

## 11. Tempo e datas

**O nome da constante diz a unidade, a conta mostra de onde saiu o número e o comentário diz o total:**

```ts
// Certo
const EXPIRATION_IN_MILLISECONDS = 15 * 60 * 1000; // 15 minutos

// Errado: 900000 o quê? E quanto dá isso?
const EXPIRATION = 900000;
```

- Termine o nome com `_IN_MILLISECONDS` ou `_IN_SECONDS`; em parâmetros, `windowInSeconds`. O JavaScript conta em milissegundos, e cookies e o banco contam em segundos: misturar os dois faz uma sessão de 30 dias durar 43 minutos.
- A conta vai da unidade maior para a menor: `30 * 24 * 60 * 60 * 1000` são 30 dias × 24 horas × 60 minutos × 60 segundos × 1000 milissegundos.
- Datas são guardadas e enviadas em UTC. A conversão para o horário da pessoa acontece só na tela.

## 12. Segredos

- Nenhum segredo real no repositório, nem em exemplo, comentário ou histórico. Os reais ficam no `.env.development`, que o Git ignora, e nas variáveis da Vercel.
- Uma variável nova entra no `.env.example`, sem valor real.
- **Segredos de exemplo** (senhas, tokens, chaves), nos testes ou na documentação, ficam quebrados com `+`, para o GitGuardian e o Gitleaks não os confundirem com um de verdade:

```ts
const secret = "isso-" + "e-um-segredo" + "d3" + "_" + "3xempl0" + "@_";
```

- Vazou um segredo real? Apagar o texto não resolve: troque a credencial no serviço.

## 13. Dependências

- **Versões travadas, sem `^` nem `~`:** `"next": "16.5.3"`, nunca `"next": "^16.5.3"`. Ao instalar, use `--save-exact`:

```bash
npm install --save-exact package-name
```

- Antes de instalar, veja se o Node.js, o navegador, o Next.js ou algo de `lib/` já resolve.
- `package.json` e `package-lock.json` vão no mesmo commit.
- Para atualizar, use `npm run deps:update` e siga [Atualização de dependências](development.md#atualização-de-dependências).
- As actions do GitHub são fixadas pelo SHA do commit, com a versão em comentário.

## 14. Permissões

- Uma feature tem o formato `ação:recurso`, no singular: `create:note`, `read:note`, `update:note`, `delete:note`.
- A rota é protegida por `controller.canRequest`. **Esconder o botão na tela não protege nada.**
- O catálogo de features fica no banco e só muda por migration. O nome novo entra também no tipo `Feature`, em `configs/features.ts`. Features que ninguém precisa dar ou tirar ficam ocultas (`is_visible: false`).
- Quem edita precisa ver: uma seção do painel lista em `requiredFeatures` tudo o que dá acesso a ela, sem exigir uma `read:*` separada só para abrir a tela.
- O site nunca fica sem um Administrador geral ativo. [Como funciona](authentication.md#perfis-do-sistema).
- **A feature diz o que a pessoa faz; o nível do perfil de acesso diz em quem.** Toda operação de uma conta sobre outra chama `authorization.assertCanUpdateUser`, dentro da transação e com as duas contas relidas por `lockActorAndTarget`. Toda operação que dá features chama `authorization.assertCanGrantFeatures`. [As regras](authentication.md#níveis).
- Em função de model que altera outra conta, `actorUserId` é obrigatório: sem saber quem pede, não há como conferir o nível.

## 15. Erros

- Lance as classes de `infra/errors.ts`; o controller responde no formato padrão, sem `try/catch` na rota.
- `message` diz o que aconteceu e `action` diz o que a pessoa pode fazer, sem detalhe técnico.
- A lista de classes e status está em [Tratamento de erros](architecture.md#tratamento-de-erros).

## 16. Telas e textos

- Reaproveite `components/ui/` e `components/` antes de criar.
- **O visual é todo em classes do Tailwind CSS**, dentro do componente. O único arquivo de CSS é `styles/globals.css`. `tests/unit/styles/globals.test.ts` confere as classes e as cores.
- As cores vêm das variáveis de `styles/globals.css`, para funcionar no tema claro e no escuro: `bg-card`, e não a cor escrita na tela. `--accent` é o fundo suave de destaque; a cor da marca é `--primary`.
- **O que apaga ou bloqueia pede confirmação**, com `ConfirmDialog`. O texto diz o que vai acontecer, e o botão diz a ação ("Banir", "Excluir nota"), não "OK".
- Funciona no celular, só com o teclado e com leitor de tela: todo campo tem rótulo, e botão só com ícone tem `aria-label` e a dica do `Hint`.
- Textos diretos. Na tela, use "suspensão", não "timeout". **Cargo** é a função da pessoa, que sai na certidão (`positions`); o conjunto de permissões é o **perfil de acesso** (`roles`).
- Comentário no código só para o motivo que o código não mostra.

### As peças do shadcn/ui

`components/ui/` tem as peças do [shadcn/ui](https://ui.shadcn.com/docs/components), na versão [Base UI](https://base-ui.com) e no estilo Vega, já com as cores do site. Elas são código do projeto, não uma dependência: pode alterar.

**A peça oficial vem primeiro.** Antes de criar um componente, procure na lista do shadcn/ui. Um componente próprio só vale para o que falta lá ou para juntar peças que sempre andam juntas, como o `ConfirmDialog`. Quem quiser mudar a aparência muda em `components/ui/`, para valer no site inteiro.

- Uma peça por pasta, em minúsculas: `components/ui/button/index.tsx`, importada como `"@/components/ui/button"`.
- **Precisa de outra?** Rode `npx shadcn@latest add <nome>` e confira o `git diff` antes de aceitar, inclusive o de `styles/globals.css`. Depois, mova `components/ui/<nome>.tsx` para `components/ui/<nome>/index.tsx`, traduza os textos (`Close` é `Fechar`) e troque as cores que não existem aqui.
- **Botão:** a ação principal é o padrão, `outline` é a secundária e `destructive` é a que apaga. Largura e posição vão no `className`; cor, não.
- **Avisos:** `showSuccess` e `showError`, de `lib/client/feedback.ts`. O que precisa ficar na tela usa `components/ErrorAlert` (erro) ou `ui/alert`.

| Preciso de                 | Uso                                                                                                     |
| -------------------------- | ------------------------------------------------------------------------------------------------------- |
| Formulário                 | `Form`, `FormTextField` e `PasswordField`; para o resto, `Controller` do React Hook Form com `ui/field` |
| Lista curta fora de `Form` | `SelectField`; os campos de texto e de número da ficha ficam na pasta dela                              |
| Escolher uma opção         | `ui/select`; com pesquisa, `ui/combobox`; poucas e sempre à vista, `ui/radio-group`                     |
| Ligar e desligar           | `ui/switch`; marcar vários, `ui/checkbox`                                                               |
| Janela                     | `ui/dialog`; painel lateral, `ui/sheet`; pergunta, `ConfirmDialog`                                      |
| Separar conteúdo           | `ui/tabs`; recolher, `ui/accordion` ou `ui/collapsible`                                                 |
| Tabela                     | `DataTable`; lista de cartões, `ui/item`; nas duas, `RowLink` abre e `DeleteSelected` exclui            |
| Página de cadastro longa   | `AdminShell` com `hasCards`, um `FormCard` por assunto e `FormActions` para os botões                   |
| Lista vazia e carregamento | `ui/empty`, `ui/skeleton` e, em botão, `BusyButton`                                                     |

### Ícones

São do [lucide](https://lucide.dev/icons), importados pelo nome: `import { Pencil } from "lucide-react"` e `<Pencil />`. Eles já ficam escondidos do leitor de tela; por isso, botão só com ícone precisa de `aria-label`. As marcas das redes sociais, que o lucide não tem, estão em `components/SocialIcon`.

## 17. Commits, Pull Requests e documentação

### A mensagem do commit

O formato é `tipo: descrição`, no padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/):

```text
feat: adiciona coluna `features` a tabela `users`
```

1. **O tipo** diz a natureza da mudança: `feat` (novidade), `fix` (conserto), `docs`, `style`, `refactor`, `test` ou `chore`.
2. **O verbo vem primeiro, no presente**, dizendo o que o commit faz: "adiciona", "corrige", "remove", "atualiza". Pense em "este commit **adiciona** a coluna".
3. **Nome que existe no código vai entre crases:** arquivo, função, variável, tabela, coluna, rota, feature ou pacote. Assim, "a tabela `users`" não se confunde com "os usuários".
4. **Em português, começando com letra minúscula e sem ponto final.**

| Errado                                | Certo                                                   | Por quê                       |
| ------------------------------------- | ------------------------------------------------------- | ----------------------------- |
| `feat: adicionada coluna features`    | ``feat: adiciona coluna `features` a tabela `users` ``  | Verbo no presente, com crases |
| `fix: correção do login`              | ``fix: corrige `session.create` para contas suspensas`` | Começa pelo verbo             |
| `feat: adicionar o cadastro de notas` | `feat: adiciona o cadastro de notas`                    | "Adiciona", não "adicionar"   |
| `docs: Atualiza README.`              | ``docs: atualiza `README.md` ``                         | Minúscula, sem ponto          |
| `chore: update next`                  | ``chore: atualiza `next` para a versão 16.5.3``         | Em português                  |
| `ajustes`                             | `fix: corrige o total da página de acessos`             | Tem tipo e diz o que mudou    |

Mensagem sem nenhum nome de código não precisa de crase: `feat: cria a página sobre`.

> **No terminal, use aspas simples quando houver crase.** Entre aspas duplas, o PowerShell e o Bash tratam a crase como um comando e estragam a mensagem:

```bash
git commit -m 'feat: adiciona coluna `features` a tabela `users`'
```

O Commitlint recusa o tipo inexistente, a letra maiúscula e o ponto final. O verbo no presente e as crases dependem de quem escreve e de quem revisa.

### Commits e Pull Requests

- **Um commit por mudança.** Se a mensagem precisa de "e", talvez sejam dois.
- **Um Pull Request por assunto, com vários commits**, em vez de vários Pull Requests de um commit só. O título segue o formato do commit, e a descrição explica o conjunto.
- A documentação muda no mesmo Pull Request: a [API](api/README.md), o [openapi.yaml](api/openapi.yaml) e o guia do assunto.
- Antes de enviar, rode:

```bash
npm run lint:prettier:check
npm run lint:eslint:check
npm run lint:types:check
npm test
npm run build
```

## 18. Idioma

**O que as pessoas leem fica em português; o que o código usa fica em inglês.**

| Em português                                              | Em inglês                                                                |
| --------------------------------------------------------- | ------------------------------------------------------------------------ |
| Textos do site, e-mails e mensagens de erro               | Rotas de página e de API: `/signup`, `/api/v1/users`                     |
| Mensagens de commit: `feat: adiciona o cadastro de notas` | Branches: `feat/add-notes`                                               |
| Título e descrição de Pull Request                        | Nomes de pastas e arquivos, inclusive os de `docs/`                      |
| Documentação e comentários                                | Migrations: `create-notes`                                               |
| Nomes dos testes (`describe` e `test`)                    | Tabelas, colunas e campos do JSON: `created_at`                          |
|                                                           | Variáveis, funções, componentes, classes de CSS, `id` do HTML e features |

- O tipo do commit (`feat`, `fix`, `docs`) é do padrão Conventional Commits e continua em inglês.
- O nome da página que aparece para a pessoa é em português, em `lib/client/breadcrumb.ts`: a rota `/signup` aparece como "Criar conta".
- Nomes próprios ficam como são: os livros de Tormenta20 (`deuses-de-arton`) e os valores já gravados em fichas salvas.
- Mudou o endereço de uma página? O antigo entra em `RENAMED_PATHS`, no `next.config.ts`, para links e favoritos continuarem funcionando.
- Os nomes das verificações do GitHub (`Jest Ubuntu`, `Commitlint`) não mudam: a proteção da `main` depende deles.
