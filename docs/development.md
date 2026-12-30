# Guia de desenvolvimento

Este guia descreve como preparar, executar, testar e manter o utilities-node. Para uma visão geral, consulte o [README](../README.md).

## Ambiente local

### Requisitos e versões

- **Node.js:** 26, definido em `.nvmrc` e exigido pelo campo `engines` do `package.json`. O workflow de testes e os workflows de lint leem a versão diretamente do `package.json`.
- **PostgreSQL:** imagem `postgres:19.0-alpine3.25`, container `postgres-dev`, porta `5432`.
- **Mailcatcher:** container `mailcatcher-dev`, SMTP na porta `1025` e interface web na porta `1080`.
- **Docker Compose**, Git e npm.
- **ggshield** instalado e autenticado e **Gitleaks** disponível no `PATH`, necessários para os hooks locais.

O arquivo `.npmrc` habilita `legacy-peer-deps=true`.

### Instalação e inicialização

```bash
git clone https://github.com/jhonatancassante/utilities-node.git
cd utilities-node
nvm use
npm install
cp .env.example .env.development
npm run dev
```

O `npm run dev` executa `infra/scripts/dev.ts`, que inicia `dev:raw` e encerra os serviços quando o processo termina. O fluxo `dev:raw`:

1. Executa `npm run services:up`.
2. Aguarda o PostgreSQL responder por meio de `services:wait:database`.
3. Aplica as migrations pendentes com `migrations:up`.
4. Inicia `next dev` em `http://localhost:3000`.

Ao pressionar `Ctrl+C`, o script encerra o processo e executa `npm run services:stop`. A interface do Mailcatcher fica em <http://localhost:1080>.

### Variáveis de ambiente

O arquivo `.env.development` não é versionado (está no `.gitignore`). Crie-o copiando o `.env.example`, que traz credenciais descartáveis para o ambiente local. Não armazene segredos reais no `.env.example`.

| Variável                                                                                                   | Finalidade                                                                                                                        |
| ---------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_USER`, `POSTGRES_DB`, `POSTGRES_PASSWORD`                      | Configuração do PostgreSQL local e do container                                                                                   |
| `DATABASE_URL`                                                                                             | No ambiente local, URL montada com as variáveis acima e usada pelo node-pg-migrate; em preview e produção, a conexão da aplicação |
| `PASSWORD_PEPPER`                                                                                          | Segredo usado no HMAC das senhas e dos códigos de acesso                                                                          |
| `EMAIL_SMTP_HOST`, `EMAIL_SMTP_PORT`                                                                       | Host e porta SMTP                                                                                                                 |
| `EMAIL_SMTP_USER`, `EMAIL_SMTP_PASSWORD`                                                                   | Credenciais SMTP; no Mailcatcher local podem ficar vazias                                                                         |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_PROFILE_PHOTOS_FOLDER` | Fotos de perfil; as quatro são necessárias para enviar foto                                                                       |
| `NEXT_PUBLIC_MARKITDOWN_API_URL`, `MARKITDOWN_SIGNING_SECRET`, `MARKITDOWN_MONTHLY_QUOTA_MB`               | Conversor para Markdown: endereço do serviço, segredo dos tíquetes (32+ caracteres) e cota mensal (padrão 800 MB)                 |

Em `development` e `test`, `infra/database.ts` usa as variáveis `POSTGRES_*`. Nos demais ambientes usa `DATABASE_URL`, adicionando `sslmode=verify-full`. A aplicação exige `PASSWORD_PEPPER` para hash e comparação das senhas.

O Nodemailer utiliza as quatro variáveis `EMAIL_SMTP_*`. O Mailcatcher local não exige autenticação. Em produção, configure as credenciais do provedor SMTP e use transporte seguro.

A origem dos links enviados por e-mail é determinada em `infra/webserver.ts`: localhost em desenvolvimento/teste, `https://${VERCEL_URL}` em preview e `https://jhonatancassante.com.br` nos demais ambientes.

## Interface e ferramentas

Durante o desenvolvimento, a interface fica disponível em `http://localhost:3000`:

- `/`: página inicial, com apresentação, números de uso e atalhos para ferramentas e aplicações.
- `/tools`: catálogo de ferramentas registradas em `configs/tools.ts`.
- `/tools/qr-code`: Gerador de QR Code.
- `/tools/pdf-splitter`: Divisor de PDF.
- `/tools/pdf-merger`: Unificador de PDF.
- `/tools/csv-to-json`: Conversor de CSV para JSON.
- `/tools/json-to-csv`: Conversor de JSON para CSV.
- `/tools/txt-to-csv`: Conversor de TXT para CSV.
- `/tools/markitdown`: Conversor de Arquivos para Markdown (restrito à feature `create:markdown_conversion`; exige o serviço em `services/markitdown/` e `MARKITDOWN_SIGNING_SECRET`).
- `/tools/cpf-tester`: Testador de CPF.
- `/tools/ar-generator`: Gerador de AR (ARs e etiquetas).
- `/tools/certificates`: Certidão de Valor Venal; exige `read:certificate`.
- `/entertainment`: catálogo com a Coleção do Pokémon TCG Pocket (`/entertainment/pokemon-pocket`), o Criador de Personagens (`/entertainment/character-sheet`) e o Criador de Aventuras de Magic (`/entertainment/mtg-adventure-creator`).
- `/signup`, `/login`, `/login/recover`, `/profile` e `/profile/confirm-email/{token_id}`: cadastro, login com código, recuperação de senha, perfil e troca de e-mail.
- `/status`: painel de monitoramento do banco de dados e dos serviços de fora do site, com botão para voltar à página anterior.
- `/admin`: painel administrativo, visível para usuários com ao menos uma feature privilegiada.
- `/admin/users`: pesquisa, edição de dados, perfil de acesso, features avulsas, remoção da foto, suspensão e banimento/desbanimento de usuários; exige `read:user:others` (cada ação exige a própria feature). Banir e remover a foto pedem confirmação antes.
- `/admin/roles`: perfis de acesso e as features de cada um; exige `create:role`, `update:role` ou `delete:role`.
- `/admin/migrations`: migrations pendentes; exige `read:migration` (aplicar exige `create:migration`).
- `/admin/positions`: cargos da prefeitura; exige `read:position`.
- `/admin/assessed-values` e `/admin/real-estate-properties`: valores venais e imóveis (com importação e revisão em `/admin/real-estate-properties/import-review`); cada uma exige a feature `read` correspondente.
- `/admin/audit`: área de auditoria administrativa; exige `read:audit`.
- `/admin/audit/banned`: histórico de banimentos e desbanimentos.
- `/admin/audit/migrations`: histórico de migrations aplicadas.
- `/admin/usage`: uso das ferramentas e aplicações por período, ferramenta e dia; exige `read:usage`.
- `/official-gazette/edition-0012026`: página de leitura e download da edição 001/2026 do Diário Oficial.

As páginas de ferramentas seguem a estrutura `app/tools/<slug>/page.tsx`, com componentes e lógica isolados em `features/<slug>/`. Para adicionar uma ferramenta, atualizar seu status ou conhecer os componentes compartilhados, consulte o [guia Adicionando uma nova ferramenta](adding-tools.md).

O Gerador de QR Code executa a validação da URL e a renderização no navegador. A captura para PNG usa `html2canvas-pro`, importado dinamicamente para não incluir a dependência no carregamento inicial.

O Unificador de PDF combina dois ou mais arquivos com `pdf-lib`, ordena os nomes com comparação numérica natural e oferece a inclusão de uma página em branco ao final de cada arquivo com quantidade ímpar de páginas. O processamento também ocorre no navegador.

O Divisor de PDF processa os arquivos no navegador com `pdf-lib` (extração das páginas) e `jszip` (ZIP quando há mais de um arquivo), ambos importados dinamicamente.

Os conversores de CSV e JSON processam os arquivos no navegador com Papa Parse. O Conversor de JSON para CSV aceita listas de objetos, listas de valores simples, objetos únicos e objetos que contenham uma única propriedade array. A seleção de colunas, o delimitador e a codificação do arquivo de saída são controlados na interface.

O Conversor de TXT para CSV interpreta relatórios de largura fixa: identifica o cabeçalho na primeira ou segunda linha, usa as posições das colunas para separar os registros e detecta UTF-8 ou Windows-1252. A interface permite escolher o separador do CSV, incluir BOM UTF-8, remover a hora de datas e trocar a vírgula decimal por ponto. A prévia mostra até 15 linhas e sinaliza registros possivelmente desalinhados.

O Gerador de AR e Etiquetas consulta CEP pelo ViaCEP e listas de UFs e municípios pela API do IBGE. Os dados são organizados na interface e convertidos em PDF no navegador, com ARs e etiquetas de endereçamento. Como o resultado é destinado à impressão, confira alinhamento e dimensões em escala real. A página do Diário Oficial exibe o PDF estático por meio do leitor do navegador e disponibiliza o download; ela usa `noindex, nofollow`.

## Scripts npm

| Script                              | Função                                                                                 |
| ----------------------------------- | -------------------------------------------------------------------------------------- |
| `npm run dev`                       | Inicia o ambiente completo e encerra os serviços ao sair                               |
| `npm run dev:raw`                   | Sobe serviços, aguarda banco, aplica migrations e inicia Next.js                       |
| `npm test`                          | Sobe serviços e Next.js, executa Jest e, se tudo passar, para os serviços (`posttest`) |
| `npm run test:watch`                | Jest em modo contínuo; requer servidor e banco já ativos                               |
| `npm run test:coverage`             | Executa Jest com cobertura e gera relatórios em `coverage/`                            |
| `npm run services:up`               | Inicia PostgreSQL e Mailcatcher                                                        |
| `npm run services:stop`             | Para os containers sem removê-los                                                      |
| `npm run services:down`             | Para e remove os containers                                                            |
| `npm run services:wait:database`    | Aguarda o PostgreSQL aceitar conexões                                                  |
| `npm run migrations:create -- nome` | Cria uma migration                                                                     |
| `npm run migrations:up`             | Aplica migrations pendentes                                                            |
| `npm run migrations:up:dry`         | Simula migrations sem alterar o banco                                                  |
| `npm run build`                     | Gera build de produção                                                                 |
| `npm run lint:prettier:check`       | Verifica formatação                                                                    |
| `npm run lint:prettier:fix`         | Formata arquivos                                                                       |
| `npm run lint:eslint:check`         | Executa ESLint sem avisos permitidos                                                   |
| `npm run lint:types:check`          | Confere os tipos do TypeScript no projeto inteiro                                      |
| `npm run secrets:scan`              | Varre arquivos com ggshield                                                            |
| `npm run secrets:history`           | Varre o histórico do repositório com ggshield                                          |
| `npm run commit`                    | Abre o assistente Commitizen                                                           |
| `npm run deps:update`               | Lista as dependências com versão nova e atualiza as escolhidas                         |

## Migrations

Os arquivos ficam em `infra/migrations`, são executados por `node-pg-migrate` e seguem uma ordem definida pelo timestamp no nome.

```bash
npm run migrations:create -- nome-da-migration
npm run migrations:up:dry
npm run migrations:up
```

Migrations existentes na branch principal:

| Arquivo                                                          | Alteração                                                                                        |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `1792077675178_create-users.js`                                  | Cria a tabela `users`                                                                            |
| `1792179953104_altera-nomes-de-colunas-createdAt-e-updatedAt.js` | Renomeia colunas de data para `snake_case`                                                       |
| `1792247067512_create-sessions.js`                               | Cria a tabela `sessions`                                                                         |
| `1792760460131_adiciona-features-na-tabela-users.js`             | Adiciona `users.features`                                                                        |
| `1792781687009_cria-tabela-user-activation-tokens.js`            | Cria `user_activation_tokens`                                                                    |
| `1795146553100_create-features.js`                               | Cria a tabela `features` (catálogo de permissões) com as features iniciais                       |
| `1795146608457_add-feature-read-user-others.js`                  | Cria `read:user:others`                                                                          |
| `1795263904008_rename-feature-is-removable.js`                   | Renomeia `features.is_removable` para `is_self_removable`                                        |
| `1795266838572_add-banned-column-to-users-table.js`              | Adiciona `users.banned_at`                                                                       |
| `1795270290404_add-audit-feature-and-organize-feature-groups.js` | Cria `read:audit` e reorganiza grupos/permissões                                                 |
| `1795270639425_create-user-ban-audit-events.js`                  | Cria `user_ban_events` e importa os banimentos existentes                                        |
| `1795288054014_add-profile-photo-columns.js`                     | Adiciona `users.profile_photo_url` e `profile_photo_public_id`                                   |
| `1795399846676_add-user-administration-features.js`              | Cria `update:user:features` e `update:user:status`                                               |
| `1795447185223_add-user-timeout.js`                              | Adiciona `users.timeout_until` (suspensão temporária)                                            |
| `1795630710671_create-assessed-values.js`                        | Cria `assessed_values` (valores venais)                                                          |
| `1795630710672_add-deleted-at-to-users.js`                       | Adiciona `users.deleted_at`                                                                      |
| `1795631746217_add-assessed-values-features.js`                  | Cria as features de valores venais                                                               |
| `1795640376042_create-real-estate-properties.js`                 | Cria `real_estate_properties` (imóveis)                                                          |
| `1795643885531_add-real-estate-properties-features.js`           | Cria as features de imóveis                                                                      |
| `1795645000123_add-real-estate-properties-annual-uniqueness.js`  | Índices únicos de `physical_property_id` (cadastro atual e por ano)                              |
| `1795653360123_create-certificates.js`                           | Cria `certificates` (certidões)                                                                  |
| `1795653360456_add-certificates-features.js`                     | Cria as features de certidões                                                                    |
| `1795653360789_create-positions.js`                              | Cria `positions` (cargos)                                                                        |
| `1795653360999_add-name-and-position-to-users.js`                | Adiciona `users.name` e `users.position`                                                         |
| `1795697512808_replace-certificate-property-reference.js`        | Troca a referência do imóvel nas certidões por `physical_property_id`                            |
| `1795697552521_change-land-sector-to-varchar.js`                 | Altera `land_sector` para texto                                                                  |
| `1795697583773_normalize-real-estate-property-ctm.js`            | Normaliza o CTM dos imóveis                                                                      |
| `1795697615424_make-certificate-observations-optional.js`        | Torna `certificates.observations` opcional                                                       |
| `1795705500123_create-real-estate-property-imports.js`           | Cria `real_estate_property_imports` e `real_estate_property_import_chunks` (importação em lotes) |
| `1795775536751_add-issuer-snapshot-to-certificates.js`           | Guarda o emissor (`issuer_name`, `issuer_position`) na certidão                                  |
| `1795784041012_add-position-administration-features.js`          | Cria as features de cargos                                                                       |
| `1795899016774_create-user-password-reset-tokens.js`             | Cria `user_password_reset_tokens` e as features de recuperação de senha                          |
| `1795915889223_create-pocket-collection-tables.js`               | Cria `pocket_sets`, `pocket_cards` e `user_pocket_cards`                                         |
| `1795915889224_add-pocket-collection-features.js`                | Cria `read:pocket_collection` e `update:pocket_collection`                                       |
| `1796081423517_create-usage-daily-counts.js`                     | Cria `usage_daily_counts` (contadores diários de uso, sem dados pessoais)                        |
| `1796090512846_add-usage-feature.js`                             | Cria `read:usage`                                                                                |
| `1796811733418_create-characters.js`                             | Cria `characters` (fichas salvas na conta)                                                       |
| `1796811741706_add-character-features.js`                        | Cria as features de personagens                                                                  |
| `1796811752359_grant-default-features-to-active-users.js`        | Concede as features de personagens e do Pokémon TCG Pocket a quem já estava ativo                |
| `1797541203454_create-markitdown-monthly-usage.js`               | Cria `markitdown_monthly_usage` (consumo mensal do conversor)                                    |
| `1797541203455_add-markdown-conversion-feature.js`               | Cria `create:markdown_conversion` (não é concedida sozinha)                                      |
| `1797552000123_create-character-daily-counts.js`                 | Cria `character_daily_counts` e conta as fichas já salvas                                        |
| `1798254257778_add-unique-indexes.js`                            | Impede e-mail, nome de usuário e exercício de valores venais repetidos                           |
| `1798254257779_hash-session-tokens.js`                           | Guarda só o resumo (SHA-256) dos tokens de sessão                                                |
| `1798254257780_create-user-email-change-tokens.js`               | Cria `user_email_change_tokens` (confirmação da troca de e-mail)                                 |
| `1798254257781_create-rate-limits.js`                            | Cria `rate_limits` (limite de tentativas)                                                        |
| `1798254257782_add-is-updated-to-certificates.js`                | Adiciona `certificates.is_updated`                                                               |
| `1798283582780_refresh-pocket-catalog.js`                        | Faz o catálogo do Pokémon TCG Pocket ser buscado de novo na próxima visita                       |
| `1798286327829_create-login-codes.js`                            | Cria `login_codes` (código de acesso enviado por e-mail no login)                                |
| `1798372800000_create-roles.js`                                  | Cria `roles` (perfis de acesso)                                                                  |
| `1798372800001_add-role-id-to-users.js`                          | Adiciona o perfil de acesso da conta a `users`                                                   |
| `1798372800002_add-role-features.js`                             | Cadastra as 4 features de perfis de acesso                                                       |
| `1798372800003_add-is-visible-to-features.js`                    | Adiciona `is_visible` e oculta as features que a administração não dá                            |
| `1798372800004_create-default-roles.js`                          | Cria os perfis Administrador geral, dado a quem já era administrador completo, e Usuário         |
| `1798372800005_remove-feature-management.js`                     | Retira as 4 features da tela de features e a coluna `is_protected`                               |
| `1798385074678_add-foreign-keys.js`                              | Cria as chaves estrangeiras e os índices que faltavam e limpa o que ficou sem dono               |
| `1798400360000_add-unique-name-to-positions.js`                  | Impede dois cargos ativos com o mesmo nome; dos repetidos, fica o mais antigo                    |
| `1798542149216_add-level-to-roles.js`                            | Adiciona aos perfis de acesso o nível e a edição de contas do mesmo nível                        |
| `1798602717990_grant-default-role-to-active-users.ts`            | Dá o perfil Usuário às contas ativadas que estavam sem perfil e tira das avulsas o que ele já dá |
| `1798663987803_add-dots-to-property-registrations.ts`            | Põe os pontos na inscrição física dos imóveis gravados só com os números                         |
| `1798670365292_fix-property-numbers.ts`                          | Conserta os números de casa gravados divididos por 100 (1.23 volta a ser 123)                    |

A migration `add-unique-indexes` falha, sem alterar nada, se já houver valores repetidos. Antes de aplicá-la em produção, confira se estas consultas não devolvem linhas; se devolverem, corrija ou exclua os registros repetidos:

```sql
SELECT
  LOWER(username),
  COUNT(*)
FROM
  users
GROUP BY
  LOWER(username)
HAVING
  COUNT(*) > 1
;

SELECT
  LOWER(email),
  COUNT(*)
FROM
  users
GROUP BY
  LOWER(email)
HAVING
  COUNT(*) > 1
;

SELECT
  year,
  COUNT(*)
FROM
  assessed_values
WHERE
  deleted_at IS NULL
GROUP BY
  year
HAVING
  COUNT(*) > 1
;
```

A migration `add-foreign-keys` apaga de vez o que aponta para um usuário, uma coleção ou uma carta que não existe mais; em certidões e banimentos só esvazia o vínculo. Antes de aplicá-la em produção, guarde um backup e veja quantas linhas sairiam. O esperado é zero nas três consultas:

```sql
SELECT
  COUNT(*)
FROM
  characters
WHERE
  NOT EXISTS (
    SELECT
      1
    FROM
      users
    WHERE
      users.id = characters.user_id
  );

-- Marcações sem usuário, sem carta ou de uma carta sem coleção.
SELECT
  COUNT(*)
FROM
  user_pocket_cards
WHERE
  NOT EXISTS (
    SELECT
      1
    FROM
      pocket_cards
      INNER JOIN pocket_sets ON pocket_sets.id = pocket_cards.set_id
    WHERE
      pocket_cards.id = user_pocket_cards.card_id
  )
  OR NOT EXISTS (
    SELECT
      1
    FROM
      users
    WHERE
      users.id = user_pocket_cards.user_id
  );

SELECT
  COUNT(*)
FROM
  users
WHERE
  role_id IS NOT NULL
  AND NOT EXISTS (
    SELECT
      1
    FROM
      roles
    WHERE
      roles.id = users.role_id
  );
```

Aplique em um horário de pouco uso: ela trava várias tabelas ao mesmo tempo, e o banco pode cancelar uma operação feita naquele instante. Se a cancelada for a própria migration, nada é alterado; basta rodar de novo.

A migration `add-level-to-roles` deixa no nível 1 os perfis criados pela tela. **Aplique-a antes de publicar o código que usa os níveis:** sem as colunas dela, esse código não consegue ler as contas, e ninguém entra no site.

O histórico das execuções fica em `pgmigrations`. Toda migration termina com `export const down = false;`: para desfazer algo, crie uma migration nova, em vez de um `down`.

Regras:

- **Nunca altere uma migration já aplicada**, nem para formatar. Crie uma migration nova.
- Nunca renomeie o arquivo de uma migration já aplicada: o `node-pg-migrate` compara os nomes com a tabela `pgmigrations` e passa a recusar o histórico. Os nomes em português acima ficam como estão.
- Migrations novas nascem em `.ts`, com nome em inglês, no formato `create-...`, `add-...-to-...`, `rename-...` ou `drop-...`; tabelas e colunas em inglês e `snake_case`.
- Consultas que usam `LOWER(coluna)` não aproveitam o índice normal da coluna; crie um índice por expressão, como o `users_lower_email_key`.
- Em produção, migrations não são executadas automaticamente no deploy. Após publicar uma alteração de esquema, execute `POST /api/v1/migrations` com uma sessão que possua `create:migration`.
- `next.config.ts` inclui `infra/migrations` e `package.json` no pacote da função serverless da rota. Não remova essa configuração sem validar o funcionamento na Vercel.

## Testes

```bash
npm test
```

O script sobe os containers, inicia `next dev` e executa Jest com `--runInBand --verbose`. Os testes compartilham o mesmo banco, por isso são executados em sequência. Quando todos os testes passam, o `posttest` para os serviços; se algum falhar, use `npm run services:stop`. Para executar com cobertura, use `npm run test:coverage`; são gerados relatórios de texto, LCOV e resumo JSON em `coverage/`, ignorado pelo Git. O percentual cobre os módulos instrumentados de `features/**/lib`, `infra`, `lib` e `models`; as rotas de `app/api` são exercitadas pelos testes de integração, mas não entram no cálculo porque o Next.js executa em processo separado.

Para modo contínuo, deixe `npm run dev` ativo em outro terminal e execute `npm run test:watch`.

Como nomear, organizar e escrever cada teste está em [Padrões do projeto](standards.md#8-testes). `tests/orchestrator.ts` reúne os utilitários compartilhados, `tests/fixtures/` os dados de apoio, e `tests/close-database-pool.ts` fecha o pool ao fim de cada arquivo.

Da rota `GET /api/v1/entertainment/mtg-adventure`, a integração testa só o limite de tentativas, porque o sorteio depende da Scryfall; ele é coberto em `tests/unit/features/mtg-adventure-creator/lib/`.

### Orchestrator

`tests/orchestrator.ts` fornece:

- `API_URL`: origem da API versionada, derivada de `infra/webserver.ts`.
- `waitForAllServices()`: aguarda o endpoint de status e a interface do Mailcatcher responderem.
- `clearDatabase()`: apaga e recria o schema `public`.
- `runPendingMigrations()`: aplica migrations pendentes.
- `createUser(userObject)`: cria usuário de teste pelo model.
- `activateUser(user)`: ativa o usuário de teste, com o perfil de acesso Usuário.
- `giveRoleToUser(user, role)` e `removeRoleFromUser(user)`: dão e retiram o perfil de acesso direto no banco.
- `createSession(user)`: cria sessão de teste.
- `deleteAllEmail()` e `getLastEmail()`: limpam e recuperam mensagens do Mailcatcher.
- `getSessionCookieObject(response)`: interpreta o cookie `session_id`.
- `extractLoginCode(text)`: extrai o código de acesso do e-mail de login.
- `extractUUID(emailText)`: extrai UUID do texto do e-mail.
- `addFeaturesToUser(user, features)`: adiciona permissões para cenários privilegiados.
- `createUserWithFeatures(features, { level, can_edit_same_level, ...userInputValues })`: cria um usuário ativado com as features informadas e devolve `{ user, session }`. Sem `level`, a conta tem o perfil de acesso Usuário, de nível 1, e não altera outras contas: informe-o em quem vai alterar.
- `createAdministrator()`: cria uma conta com o perfil de acesso Administrador geral e devolve `{ user, session }`.
- `banUser(user)` e `suspendUser(user, timeoutUntil)`: banem e suspendem a conta, por um Administrador geral criado na hora.
- `createRole(features, { name, level, can_edit_same_level })`: cria um perfil de acesso de teste, direto no banco e de nível 1 se não for informado.
- `runDuringBan(userId, action)`: executa a ação enquanto a conta é banida, para testar operações simultâneas.
- `createPocketCatalog()`: semeia no banco uma coleção de teste (`T1`, com 3 cartas) para os testes do Pokémon TCG Pocket, já que o servidor do Next.js não pode ter o `fetch` simulado.

**Cuidado:** `clearDatabase()` executa `DROP SCHEMA public CASCADE` e recria o schema. O `.env.test` usa o **mesmo banco local** do `.env.example`: rodar os testes apaga os dados de desenvolvimento. Nunca aponte esse ambiente para um banco com dados que devam ser preservados.

O teste de status depende dos valores da imagem PostgreSQL: `max_connections=100` e no máximo 10 conexões abertas (5 do servidor e 5 do processo de testes; `tests/close-database-pool.ts` fecha o pool ao fim de cada arquivo).

## Hooks locais

O Husky instala os hooks durante `npm install` (script `prepare`).

| Hook         | Execução                                     |
| ------------ | -------------------------------------------- |
| `pre-commit` | ggshield secret scan, lint-staged e Gitleaks |
| `commit-msg` | Commitlint valida a mensagem                 |

O lint-staged executa Prettier e ESLint quando há arquivos JavaScript/TypeScript/CSS/Markdown no commit e só Prettier quando há arquivos JSON. `package.json` e `package-lock.json` não o disparam.

Para escrever commits, use:

```bash
git add .
npm run commit
```

O projeto segue [Conventional Commits](https://www.conventionalcommits.org/pt-br/), com o verbo no presente e os nomes de código entre crases: ``docs: atualiza `development.md` ``. Veja [A mensagem do commit](standards.md#a-mensagem-do-commit).

## Verificação de segredos

ggshield e Gitleaks são complementares:

- ggshield roda no hook local e também pode ser executado com `npm run secrets:scan` ou `npm run secrets:history`.
- Gitleaks roda no hook local com `.gitleaks.toml` e no workflow de Pull Request.

O `.gitleaks.toml` contém exclusões para artefatos e arquivos locais conhecidos, inclusive `.env.development`. Não use allowlist para ocultar um segredo real: remova a credencial e faça sua rotação.

## Integração contínua

Os workflows em `.github/workflows/` são:

| Workflow        | Arquivo         | Responsabilidade                                                |
| --------------- | --------------- | --------------------------------------------------------------- |
| Linting         | `linting.yaml`  | Prettier, ESLint, TypeScript e Commitlint                       |
| Automated Tests | `tests.yaml`    | Jest no Node.js 26, `next build` e pytest do serviço MarkItDown |
| Gitleaks        | `gitleaks.yaml` | Varredura de segredos no histórico                              |

As actions são fixadas pelo SHA do commit. As atualizações delas e das dependências npm, pip e Docker são manuais; para as do npm, veja [Atualização de dependências](#atualização-de-dependências).

Antes de abrir um Pull Request, execute localmente:

```bash
npm run lint:prettier:check
npm run lint:eslint:check
npm run lint:types:check
npm test
npm run build
```

## Atualização de dependências

```bash
npm run deps:update
```

O script abre a lista do [npm-check-updates](https://github.com/raineorshine/npm-check-updates) para escolher o que atualizar e, no fim, pergunta se deve rodar o `npm install`. As versões ficam exatas, sem `^`. Depois:

1. Atualize `next` e `eslint-config-next` juntos, na mesma versão.
2. Separe em outro commit as que mudam o primeiro número da versão, para achar mais fácil o que quebrou.
3. Rode `npm audit`, o lint, a conferência de tipos, os testes e o `npm run build`.
4. Envie `package.json` e `package-lock.json` no mesmo commit.

Não use `npm audit fix --force`: ele pode trocar ferramentas por versões antigas.

O que está travado de propósito, e quando rever:

| Onde                             | Por quê                                                                                                                           | Quando rever                                                                                                                       |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `typescript` e `.ncurc.cjs`      | São duas versões, veja abaixo. O `.ncurc.cjs` esconde a 6 da lista de atualizações, para ela não ser trocada pela 7.              | Quando `npm view typescript-eslint peerDependencies.typescript` aceitar a 7                                                        |
| `overrides` no `package.json`    | Força versões corrigidas de `glob` e `minimatch` (do Jest) e de `katex` (do `@eslint/markdown`), que tinham alertas de segurança. | Ao atualizar o Jest ou o `@eslint/markdown`: remova, rode `npm install` e confira o `npm audit`                                    |
| `allowScripts` no `package.json` | Bloqueia os scripts de instalação de `@parcel/watcher` e `unrs-resolver`, que já vêm com o binário pronto.                        | Quando o `npm install` avisar de outro pacote: libere com `npm install-scripts approve` ou bloqueie com `npm install-scripts deny` |

### Duas versões do TypeScript

O TypeScript 7 é muito mais rápido, mas ainda não oferece a biblioteca que outras ferramentas usam para ler o código. Por isso o projeto instala as duas, do jeito que [a equipe do TypeScript indica](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/):

| No `package.json`    | Versão | Quem usa                                                        |
| -------------------- | ------ | --------------------------------------------------------------- |
| `@typescript/native` | 7      | O comando `tsc`, em `npm run lint:types:check`                  |
| `typescript`         | 6      | O ESLint, o `next build` e o editor, que precisam da biblioteca |

Quando o `typescript-eslint` e o Next.js aceitarem a 7, remova o `@typescript/native`, ponha `typescript` na versão mais nova e apague o `.ncurc.cjs`.

Os arquivos `.ts` que rodam fora do Next.js (migrations novas e scripts de `infra/scripts`) são executados direto pelo Node.js, que apaga os tipos. É o que explica a regra de não usar `enum` ([Tipos](standards.md#10-tipos-do-typescript)).

Para mudar a versão do Node, altere `.nvmrc` e `engines` juntos e confira se a Vercel já a oferece.

O `AGENTS.md` é gerado pelo `next dev`, com orientações para assistentes de IA. Se ele mudar depois de atualizar o Next, envie a mudança junto.

## Solução de problemas

| Sintoma                                           | Verificação                                                                             |
| ------------------------------------------------- | --------------------------------------------------------------------------------------- |
| PostgreSQL não inicia                             | Docker em execução e porta 5432 disponível                                              |
| Mailcatcher não inicia ou testes ficam aguardando | Container `mailcatcher-dev` ativo e portas 1025/1080 disponíveis                        |
| `npm test` falha no início                        | Porta 3000 disponível; encerre outro servidor Next.js                                   |
| Teste de status falha na contagem                 | Nenhuma conexão extra aberta no banco de teste                                          |
| Resposta 500 ou 503                               | 500: verifique `PASSWORD_PEPPER`; 503: banco e `EMAIL_SMTP_*`. Veja os logs do servidor |
| Cadastro falha ao enviar e-mail                   | Verifique variáveis `EMAIL_SMTP_*` e disponibilidade do SMTP/Mailcatcher                |
| Migration não aparece em produção                 | Verifique `outputFileTracingIncludes` no `next.config.ts`                               |
| Nova tabela não existe após deploy                | Execute `POST /api/v1/migrations` com `create:migration`                                |
| Hook falha no ggshield                            | Instale e autentique ggshield com `ggshield auth login`                                 |
| Hook informa Gitleaks ausente                     | Instale Gitleaks e confira `gitleaks version`                                           |
| Commit é rejeitado                                | Use `npm run commit` e confira o padrão Conventional Commits                            |
| Node em versão diferente                          | Execute `nvm use`                                                                       |
