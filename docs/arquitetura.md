# Arquitetura

Visão da organização atual do **utilities-node**. O projeto utiliza Next.js com Pages Router, PostgreSQL e separação entre interface, funcionalidades das ferramentas, endpoints HTTP, infraestrutura e regras de negócio.

## Visão geral

```text
Cliente HTTP
    │
    ▼
pages/api/v1/...       Endpoints: recebem a requisição e montam a resposta
    │
    ▼
infra/controller.js    Middlewares, contexto de usuário, autorização e erros
    │
    ▼
models/                Regras de negócio, autenticação, autorização e persistência
    │
    ▼
infra/database.js      Cliente pg e consultas parametrizadas
    │
    ▼
PostgreSQL             Docker local / banco remoto via DATABASE_URL
```

Fora do backend, `lib/client/` reúne o que só roda no navegador (cliente HTTP, sessão, ativação e download de arquivos), `lib/shared/` guarda o que é usado nos dois lados (a validação de usuário, importada por `models/user.js` e pelas páginas) e `hooks/use-user.js` é a fonte única do usuário autenticado nas telas (chave `/api/v1/user` do SWR, com `refreshUser`, `setUser` e `clearUser`).

Os endpoints usam `next-connect` por meio de `infra/controller.js`. Cada rota declara os métodos aceitos, middlewares compartilhados e handlers. As regras de negócio ficam nos models; a infraestrutura concentra conexão, e-mail, erros e configuração do servidor.

## Estrutura relevante

| Caminho                                                                                | Responsabilidade                                                                     |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `pages/api/v1/status`                                                                  | Saúde do banco e informações de status                                               |
| `pages/api/v1/migrations`                                                              | Consulta e aplicação de migrations                                                   |
| `pages/api/v1/users`                                                                   | Cadastro de usuários                                                                 |
| `pages/api/v1/users/[username]`                                                        | Consulta pública e atualização autorizada                                            |
| `pages/api/v1/admin/users`                                                             | Pesquisa administrativa de usuários por nome ou e-mail                               |
| `pages/api/v1/admin/users/[username]`                                                  | Consulta e atualização de dados/features de outras contas                            |
| `pages/api/v1/admin/users/[username]/ban`                                              | Banimento e desbanimento de contas                                                   |
| `pages/api/v1/admin/audit/banned`                                                      | Consulta da trilha de auditoria de banimentos e desbanimentos                        |
| `pages/api/v1/activations/[token_id]`                                                  | Ativação de contas                                                                   |
| `pages/api/v1/password-resets`                                                         | Pedido de recuperação, validação do link e troca de senha                            |
| `pages/api/v1/admin/features`                                                          | Catálogo de features (consulta, criação, edição e exclusão)                          |
| `pages/api/v1/admin/positions`                                                         | Cargos                                                                               |
| `pages/api/v1/admin/assessed-values`                                                   | Valores venais por ano                                                               |
| `pages/api/v1/admin/real-estate-properties`                                            | Imóveis, inclusive importação em lotes                                               |
| `pages/api/v1/certificates`                                                            | Certidões de valor venal, cálculo e exclusão em lote                                 |
| `pages/api/v1/entertainment`                                                           | Pokémon TCG Pocket (coleção) e Criador de Aventuras de Magic                         |
| `pages/api/v1/sessions`                                                                | Início do login (senha) e encerramento de sessões                                    |
| `pages/api/v1/login-codes`                                                             | Confirmação do código de acesso e criação da sessão                                  |
| `pages/api/v1/user`                                                                    | Consulta do usuário autenticado e renovação da sessão                                |
| `models/user.js`                                                                       | Cadastro, consulta, atualização, gerenciamento de features e banimento               |
| `models/audit.js`                                                                      | Consulta dos eventos persistidos de banimento e desbanimento                         |
| `models/password.js`                                                                   | HMAC-SHA256 com pepper e bcrypt                                                      |
| `models/authentication.js`                                                             | Validação das credenciais                                                            |
| `models/authorization.js`                                                              | Verificação de permissões, acesso administrativo e filtragem de saída                |
| `models/feature.js`                                                                    | Catálogo de features (tabela `features`) e seus metadados, incluindo privilégios     |
| `models/password-reset.js`                                                             | Tokens e e-mail de recuperação de senha                                              |
| `models/pocket-collection.js`                                                          | Catálogo do Pokémon TCG Pocket (PocketDecks) e cartas obtidas por usuário            |
| `models/certificate.js`, `real-estate-property.js`, `assessed-value.js`, `position.js` | Certidões, imóveis, valores venais e cargos                                          |
| `lib/server/`                                                                          | Utilitários do servidor (`record-helpers.js`, `find-page.js`, `cloudinary.js`)       |
| `configs/admin.js`                                                                     | Registro declarativo das seções e features exigidas pelo painel administrativo       |
| `models/session.js`                                                                    | Criação, validação, renovação e expiração de sessões                                 |
| `models/activation.js`                                                                 | Tokens de ativação, e-mail e ativação da conta                                       |
| `models/migrator.js`                                                                   | Execução e listagem de migrations                                                    |
| `infra/controller.js`                                                                  | Middlewares de usuário anônimo/autenticado, verificação de features, cookies e erros |
| `infra/database.js`                                                                    | Conexão PostgreSQL e execução de consultas                                           |
| `infra/email.js`                                                                       | Transporte SMTP via Nodemailer                                                       |
| `infra/webserver.js`                                                                   | Origem usada nos links de ativação e de recuperação de senha                         |
| `infra/errors.js`                                                                      | Classes de erro e serialização JSON                                                  |
| `infra/migrations/`                                                                    | Histórico versionado do esquema do banco                                             |
| `infra/compose.yaml`                                                                   | PostgreSQL e Mailcatcher locais                                                      |
| `tests/`                                                                               | Testes de integração, unidade e fluxo completo de cadastro                           |

A API é versionada no caminho `/api/v1`.

## Convenções de organização

As pastas principais representam responsabilidades diferentes. Ao adicionar um módulo, escolha sua localização pela responsabilidade que ele exerce, não apenas pelo tipo de arquivo ou por quem o utiliza.

| Pasta      | Responsabilidade                                 | Deve conter                                                                                                                                                                                       | Evite colocar aqui                                                                                         |
| ---------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `configs/` | Configurações estáticas e catálogos declarativos | Valores, opções e metadados que orientam o comportamento da aplicação, como ferramentas, aplicações de entretenimento e seções administrativas                                                    | Regras de negócio, consultas ao banco, acesso à requisição ou decisões dependentes de um usuário           |
| `lib/`     | Funções auxiliares reutilizáveis                 | Utilitários que não pertencem a um domínio específico. `lib/client/` contém código exclusivo do navegador; `lib/shared/` contém código que pode ser utilizado tanto no cliente quanto no servidor | Regras centrais de domínio, persistência ou integrações de infraestrutura                                  |
| `models/`  | Regras de negócio e acesso aos dados do domínio  | Operações e validações de entidades, autenticação, autorização e coordenação das consultas persistentes                                                                                           | Detalhes de HTTP, componentes de interface, manipulação direta do DOM ou configuração de serviços externos |
| `infra/`   | Detalhes técnicos e integrações                  | Banco de dados, transporte de e-mail, configuração do servidor, classes de erro, middlewares e migrations                                                                                         | Decisões de negócio, como definir se um usuário pode administrar outra conta                               |

### Diretrizes de dependência

- As páginas e os componentes apresentam a interface e chamam os módulos responsáveis pelas operações; não devem duplicar regras de negócio.
- Os models concentram as regras do domínio e utilizam os módulos de infraestrutura quando precisam de recursos técnicos, como persistência.
- As configurações fornecem dados declarativos aos módulos que precisam deles. Por exemplo, `configs/admin.js` registra as seções do painel administrativo e `models/authorization.js` interpreta esses registros nas verificações de acesso. O catálogo de features, por ser editável pelo painel, fica no banco (tabela `features`, `models/feature.js`).
- Os utilitários de `lib/shared/` não devem depender de APIs exclusivas do navegador ou de serviços exclusivos do servidor. Código que depende do DOM, de `window` ou de `document` deve permanecer em `lib/client/` ou na funcionalidade de interface correspondente.
- Não crie uma nova pasta ou camada apenas para acomodar poucas funções. Extraia um módulo quando houver uma responsabilidade coesa, reutilização real ou crescimento que torne a manutenção difícil.
- Quando uma regra depender de identidade, permissões ou estado de uma entidade, ela pertence ao domínio correspondente — não a `configs/` nem a `infra/`.

## Contexto de requisição e autorização

As rotas que usam `injectAnonymousOrUser` recebem um usuário em `request.context.user`.

- Sem cookie `session_id`, o controller injeta o perfil anônimo com as features de `ANONYMOUS_USER_FEATURES` (`configs/features.js`).
- Com cookie, o controller procura uma sessão não expirada e carrega o usuário correspondente.
- Um token inválido ou expirado gera `UnauthorizedError` nas rotas que usam esse middleware. O middleware `injectUserOrAnonymousOnInvalidSession` (usado em `POST /api/v1/sessions`, `POST /api/v1/users`, `PATCH /api/v1/activations/{token_id}` e `GET /api/v1/status`) trata sessões inexistentes ou expiradas como visitante anônimo e remove o cookie antigo. `DELETE /api/v1/sessions` também usa esse middleware, mas o próprio handler ainda exige uma sessão válida para concluir o logout.
- `canRequest(feature)` verifica a feature necessária e gera `ForbiddenError` quando não há permissão.

O catálogo de permissões fica na tabela `features` (gerenciada por `models/feature.js` e pela tela `/admin/features`); `models/authorization.js` implementa a função `can(user, feature, resource)`. Para atualização de usuário, a autorização considera o recurso: o próprio usuário pode ser atualizado com `update:user`; outro usuário exige `update:user:others`.

A função `filterOutput(user, feature, resource)` controla os campos que podem ser enviados em cada resposta. A representação pública de usuário não inclui e-mail ou hash de senha; a representação privada do próprio usuário inclui e-mail, mas não senha. A representação de sessão não inclui o token: ele é enviado exclusivamente no cookie `session_id`, configurado como `HttpOnly`.

### Painel administrativo

A interface fica em `pages/admin/`. O menu do avatar exibe o acesso à administração quando `models/authorization.js` identifica ao menos uma feature privilegiada no usuário, conforme os metadados (`is_privileged`) da tabela `features`. As opções disponíveis são registradas declarativamente em `configs/admin.js`, cada uma com sua própria `requiredFeature`; `models/authorization.js` concentra as verificações de acesso e filtra as seções disponíveis. Adicionar uma nova seção exige incluir seu registro e sua página/endpoint correspondente.

A área de gerenciamento de usuários exige `update:user:others` tanto na interface quanto nos endpoints `pages/api/v1/admin/users`. A listagem é paginada e pesquisada no banco (`lib/server/find-page.js`), por nome, username ou e-mail, sem diferenciar acento ou maiúsculas. O editor permite alterar username, e-mail, senha e a lista completa de features. Também permite banir e desbanir outras contas, mas bloqueia o auto banimento. O catálogo de permissões vem da tabela `features` e é compartilhado entre o backend e a interface. A pesquisa pode apresentar a própria conta do administrador, que também pode alterar seus dados e suas permissões pelo painel.

A seção de auditoria fica em `/admin/audit`, com a consulta em `/admin/audit/banned`. O endpoint `GET /api/v1/admin/audit/banned` exige `read:audit`. O model `models/audit.js` consulta `user_ban_events`, que mantém snapshots do usuário e do responsável pela ação; os eventos não são apagados junto com a conta. A API filtra os campos retornados e envia `Cache-Control: no-store`.

### Metadados das features

Cada registro do catálogo possui metadados para controlar o comportamento administrativo:

- `is_self_removable`: impede que o próprio usuário remova a feature da própria conta; um administrador autorizado ainda pode removê-la de outra conta.
- `is_privileged`: identifica permissões que dão acesso à área administrativa.
- `is_protected`: impede alteração ou exclusão da definição da feature e participa da regra que impede a remoção da última cobertura administrativa protegida.

### Features conhecidas

O catálogo fica na tabela `features` e é criado pelas migrations. Cada feature tem `name`, `label`, `group_name` e os metadados acima. Grupos atuais:

| Grupo                | Features                                                                                                                                            |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Usuários             | `create:user`, `read:user`, `read:user:self`, `update:user`, `read:user:others`, `update:user:others`, `update:user:features`, `update:user:status` |
| Sessões e ativação   | `create:session`, `read:session`, `read:activation_token`                                                                                           |
| Recuperação de senha | `create:password_reset`, `update:password_reset`                                                                                                    |
| Sistema              | `read:status`, `read:status:all`, `read:audit`, `read:usage`                                                                                        |
| Banco de dados       | `create:migration`, `read:migration`                                                                                                                |
| Features             | `create:feature`, `read:feature`, `update:feature`, `delete:feature`                                                                                |
| Cargos               | `create:position`, `read:position`, `update:position`, `delete:position`                                                                            |
| Valores venais       | `create:assessed_value`, `read:assessed_value`, `update:assessed_value`, `delete:assessed_value`                                                    |
| Imóveis              | `create:real_estate_property`, `read:real_estate_property`, `update:real_estate_property`, `delete:real_estate_property`                            |
| Certidões            | `create:certificate`, `read:certificate`, `update:certificate`, `update:certificate:others`, `delete:certificate`                                   |
| Entretenimento       | `read:pocket_collection`, `update:pocket_collection`                                                                                                |

`read:audit` permite consultar a trilha de auditoria e é uma permissão privilegiada. A lista completa, com descrições e metadados, pode ser consultada em `/admin/features`.

O cadastro recebe `read:activation_token`; após ativação, recebe `create:session`, `read:session` e `update:user`. O visitante padrão também tem `create:password_reset` e `update:password_reset`. Features administrativas, de certidões e de entretenimento não são concedidas automaticamente.

**Observação de implementação:** `read:status` está no catálogo e nos testes, mas o endpoint `GET /status` não chama `canRequest`; portanto, a rota é pública. `read:status:all` é consultada pela filtragem de saída para decidir se a versão do PostgreSQL pode ser incluída.

## Interface

- `pages/_app.js` carrega estilos globais.
- `pages/_document.js` define o documento HTML e aplica o tema salvo antes da primeira pintura.
- `components/Layout` compõe cabeçalho, conteúdo e rodapé.
- `components/ThemeToggle` alterna tema claro/escuro.
- `components/AppHead` define título e descrição.
- `components/Header` reúne a navegação principal, o submenu de ferramentas e o seletor de tema; `components/Footer` apresenta os links externos e os créditos.
- `pages/status` apresenta o painel alimentado por SWR, com atualização a cada cinco segundos. Como a página é aberta da administração, de um link ou digitando o endereço, ela tem um botão "Voltar à página anterior" que usa o histórico do navegador (`goBack` em `lib/client/navigation.js`) e, em uma aba nova sem histórico, leva à página inicial.
- `pages/cadastro`, `pages/login`, `pages/login/recover` e `pages/perfil` cobrem cadastro, ativação, login, recuperação de senha e edição do perfil (inclusive foto, enviada ao Cloudinary por `lib/server/cloudinary.js`).
- `pages/admin/*` reúne as seções do painel (usuários, features, migrations, auditoria, valores venais, imóveis, cargos), registradas em `configs/admin.js`.
- `pages/entertainment/*` reúne as aplicações de entretenimento, registradas em `configs/entertainment.js` (ver [Adicionando entretenimento](adicionando-entretenimento.md)). A página `/entertainment` tem a mesma busca do catálogo de ferramentas, por título e descrição, sem diferenciar acento ou maiúsculas (`filterBySearch` em `lib/client/search.js`, compartilhada com `/tools` e com a lista de usuários da administração).
- Componentes de apoio da administração: `DataTable`, `Pagination`, `Modal`, `Breadcrumb`, `AccessFallback` (com o hook `useAccessGate`) e `PasswordField`.
- `pages/diario-oficial/edicao-0012026` apresenta a edição 001/2026 do Diário Oficial em um leitor PDF do navegador, com opção de download e metadados `noindex, nofollow`.

### Catálogo e ferramentas

O catálogo de ferramentas é exibido em `/tools`, implementado por `pages/tools/index.js`. A lista é mantida em `configs/tools.js`: cada item possui `slug`, título, descrição, ícone e status (`available` ou `soon`). O módulo deriva o caminho (`href`) e a disponibilidade (`isAvailable`), evitando manter essas informações em mais de um lugar. O cabeçalho e o catálogo consomem o mesmo registro.

As páginas individuais ficam em `pages/tools/<slug>/index.js` e utilizam `components/ToolPage` para compartilhar título, descrição, ícone e layout. A implementação específica fica em `features/<slug>/`, separando componentes React de funções auxiliares em `lib/`.

O Gerador de QR Code está em `features/qr-code/components/`; a validação e normalização de URLs ficam em `lib/url.js`, e a captura para PNG em `lib/download.js`. O QR Code é renderizado com `qrcode.react`; o download utiliza `html2canvas`, carregado dinamicamente porque depende do DOM. O processamento ocorre no navegador, sem envio do link a um endpoint da aplicação.

O Divisor de PDF está em `features/pdf-splitter/`: a interface fica em `components/PdfSplitter/` e as regras (validação do intervalo, seleção de arquivos, extração de páginas e geração do ZIP) em `lib/pdf.js`. Utiliza `pdf-lib` e `jszip`, carregados dinamicamente, e os arquivos não são enviados a nenhum endpoint. Arquivos com menos páginas que o intervalo pedido são extraídos até a última página, ou ignorados quando não chegam à página inicial, e aparecem em um aviso ao final do processamento.

O Unificador de PDF fica em `features/pdf-merger/`: `lib/pdf.js` valida e ordena os arquivos por nome com comparação numérica natural e os combina com `pdf-lib`, carregado sob demanda. Há uma opção para inserir uma página em branco após cada PDF com número ímpar de páginas, mantendo a paridade individual dos documentos. O processamento ocorre no navegador.

O Gerador de AR e Etiquetas fica em `features/ar-generator/`: a interface mantém os cadastros de destinatários e remetente, consulta CEP pelo ViaCEP e localidades pela API do IBGE, e usa `lib/pdf.js` para gerar ARs e etiquetas em PDF A4 com códigos de barras Code 128. A geração ocorre no navegador; a conferência de alinhamento e impressão em escala real deve ser feita manualmente.

Os conversores de arquivos também ficam isolados em `features/`. O Conversor de CSV para JSON utiliza `features/csv-to-json/`, com interpretação e geração do JSON em `lib/csv.js`. O Conversor de JSON para CSV utiliza `features/json-to-csv/`: `lib/json.js` normaliza objetos e listas em registros, coleta as colunas na ordem de primeira ocorrência, converte valores aninhados em texto e gera o CSV com Papa Parse. O Conversor de TXT para CSV utiliza `features/txt-to-csv/`: `lib/txt.js` detecta a codificação UTF-8 ou Windows-1252, identifica as posições das colunas pelo cabeçalho e converte os registros de largura fixa em CSV. As três ferramentas utilizam componentes compartilhados e processam os arquivos inteiramente no navegador. O Conversor de Arquivos para Markdown é a exceção: `features/markitdown/` contém a interface e o cliente HTTP, e a conversão é feita por um serviço Python independente em `services/markitdown/` (FastAPI com o MarkItDown, limitado a texto, documentos e planilhas, sem OCR, áudio ou vídeo), publicado à parte via Docker. A comunicação é direta do navegador ao serviço, protegida por CORS, por limites de tamanho e concorrência e por um tíquete assinado emitido pelo site apenas para usuários com a feature `create:markdown_conversion`, que também reserva a cota mensal de processamento. O Testador de CPF fica em `features/cpf-tester/`: `lib/cpf.js` concentra a formatação, o cálculo dos dígitos verificadores, a validação e a geração de variações por alteração de uma posição. A interface usa componentes compartilhados e executa todo o processamento localmente.

Componentes e utilitários compartilhados entre ferramentas: `components/FileDropzone` (envio por clique ou arrastar e soltar), `components/StatusMessage` (mensagens de andamento, sucesso e erro), `components/WarningList` (aviso amarelo com lista rolável), `components/HelpToggle` (caixa "Como funciona?") e `lib/client/files.js` (`getFormattedTimestamp` e `downloadBlob`).

Para incluir novas ferramentas, consulte o [guia Adicionando uma nova ferramenta](adicionando-ferramentas.md).

### Página inicial e painel de uso

A página inicial (`pages/index.js`) mostra a apresentação, o painel de uso (`components/UsagePanel`) e atalhos (`components/ShortcutCard`) para as ferramentas e aplicações que o visitante pode acessar. A tela "Em construção" que ocupava a home continua no repositório como `components/UnderConstruction`; para exibi-la de novo, basta `export { default } from "@/components/UnderConstruction";` em `pages/index.js`.

O painel não identifica ninguém:

- **Registro de uso.** `components/ToolPage` e as páginas de entretenimento chamam `hooks/use-usage-tracking.js`, que envia `{ kind, slug }` para `POST /api/v1/usage/events` (no máximo uma vez por ferramenta a cada sessão do navegador; nada é enviado com "Do Not Track"). `models/usage.js` valida o par contra os registros de `configs/` e soma 1 em `usage_daily_counts` (`day`, `kind`, `slug`, `total`), sem usuário, IP ou navegador e sem chaves estrangeiras. O histórico começa na data da migration. As fichas de personagem criadas (de quem tem conta e de visitantes) têm tabela própria, `character_daily_counts` (`day`, `total`), alimentada por `POST /api/v1/usage/characters` quando o assistente de criação é concluído; a migration começou o histórico com as fichas já salvas em `characters`.
- **Resumo.** `GET /api/v1/usage/summary` agrega certidões emitidas por mês (fuso `America/Sao_Paulo`, sem as excluídas), as mais usadas nos últimos 30 dias, usuários cadastrados e cartas do Pokémon TCG Pocket marcadas. Em produção o resultado fica 5 minutos em memória (`lib/server/ttl-cache.js`); em desenvolvimento e testes não há cache.
- **Exibição.** `lib/client/usage-panel.js` transforma o resumo em cartões e gráficos e descarta o que ainda não tem números, então a seção inteira some enquanto não houver dados.
- **Detalhamento no `/admin`.** A seção "Uso do site" (`pages/admin/usage`, feature `read:usage`, privilegiada) usa `GET /api/v1/admin/usage` para mostrar o total por ferramenta e por dia, com filtro de período (7, 30, 90 ou 365 dias) e de ferramenta. A mesma tela repete os números da página inicial com mais detalhe: certidões emitidas (no período, no mês e por mês nos últimos 12 meses), usuários cadastrados (e novos no período), cartas do Pokémon TCG Pocket marcadas e acessos por mês. A feature precisa ser atribuída a quem deve ver a tela, em `/admin/users`.
- **Novas ferramentas.** Ferramentas novas (via `ToolPage`) são contabilizadas automaticamente. Páginas com layout próprio (como as de certidões) precisam chamar `useUsageTracking("tool", "<slug>")` (sem isso, o teste `tests/unit/pages/tools-usage-tracking.test.js` falha); uma nova aplicação de entretenimento precisa chamar `useUsageTracking("entertainment", "<slug>")` na página.

## Banco de dados

`infra/database.js` exporta:

- `query(queryObject)`: abre um cliente PostgreSQL, executa a consulta e fecha a conexão no `finally`. Erros são encapsulados em `ServiceError`.
- `transaction(callback)`: abre um cliente, inicia uma transação com `BEGIN`, executa o callback, confirma com `COMMIT` ou desfaz com `ROLLBACK` em caso de erro e encerra a conexão. Erros que já possuem `statusCode` são repassados; falhas do banco são encapsuladas em `ServiceError`.
- `getNewClient()`: retorna um cliente conectado; quem chama deve executar `client.end()`. É utilizado pelo migrador.

Não há pool de conexões: cada chamada a `query` abre e fecha uma conexão. Consultas que recebem valores externos devem utilizar parâmetros (`$1`, `$2` etc.).

### Configuração

| Ambiente               | Origem                                                                                |
| ---------------------- | ------------------------------------------------------------------------------------- |
| `development` e `test` | `POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_USER`, `POSTGRES_DB`, `POSTGRES_PASSWORD` |
| Demais ambientes       | `DATABASE_URL`, com `sslmode=verify-full`                                             |

## Esquema e migrations

As migrations são executadas por `node-pg-migrate`, ficam em `infra/migrations` e têm seu histórico na tabela `pgmigrations`. O endpoint `GET /api/v1/migrations` usa `dryRun`; `POST` aplica as pendentes. No deploy da Vercel, a pasta de migrations e o `package.json` são incluídos no pacote serverless por `next.config.js`.

A lista completa de migrations está em [desenvolvimento.md](desenvolvimento.md#migrations).

| Tabela                                                                | Campos relevantes                                                                                                                                                     |
| --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `users`                                                               | `id`, `username`, `email`, `password`, `name`, `position`, `features`, `banned_at`, `timeout_until`, `profile_photo_url`, `deleted_at`, datas                         |
| `sessions`                                                            | `id`, `token`, `user_id`, `expires_at`, datas                                                                                                                         |
| `features`                                                            | `id`, `name`, `label`, `group_name`, `description`, `is_self_removable`, `is_privileged`, `is_protected`, `deleted_at`, datas                                         |
| `user_activation_tokens`                                              | `id`, `user_id`, `expires_at`, `used_at`, datas                                                                                                                       |
| `user_password_reset_tokens`                                          | `id`, `user_id`, `expires_at`, `used_at`, datas                                                                                                                       |
| `login_codes`                                                         | `user_id`, `id`, `code_hash`, `attempts`, `expires_at` (uma linha por usuário)                                                                                        |
| `user_ban_events`                                                     | Snapshots do usuário, responsável, ação (`ban`/`unban`) e datas do evento                                                                                             |
| `positions`                                                           | `id`, `name`, `deleted_at`, datas                                                                                                                                     |
| `assessed_values`                                                     | `id`, `year`, `decree`, valores por setor (`sector_1`…`sector_17`) e por tipo/padrão construtivo, limpeza, lixo e rural, `deleted_at`, datas                          |
| `real_estate_properties`                                              | `id`, `year`, `physical_property_id`, `physical_registration`, `ctm`, endereço, áreas, `construction_type`, `ideal_fraction`, `points`, `annual`, `deleted_at`, datas |
| `real_estate_property_imports` e `real_estate_property_import_chunks` | Importação em lotes: dono, totais, status, validade e os registros de cada lote                                                                                       |
| `certificates`                                                        | `id`, `user_id`, `protocol_number`, `protocol_year`, requerente, imóvel, valores, `issuer_name`, `issuer_position`, `validity_days`, `deleted_at`, datas              |
| `pocket_sets`, `pocket_cards`                                         | Catálogo do Pokémon TCG Pocket (coleções e cartas) lido do PocketDecks                                                                                                |
| `user_pocket_cards`                                                   | Cartas obtidas por usuário (`user_id`, `card_id`, `collected_at`)                                                                                                     |
| `pgmigrations`                                                        | Histórico gerenciado pelo `node-pg-migrate`                                                                                                                           |

Os identificadores são UUID (exceto os códigos de `pocket_sets` e `pocket_cards`, que vêm do PocketDecks). As tabelas do Pokémon TCG Pocket não usam chaves estrangeiras: a integridade é garantida em `models/pocket-collection.js`. Exclusões lógicas usam `deleted_at`. `username` tem até 30 caracteres, `email` até 254, `password` armazena hash de 60 caracteres, `sessions.token` tem 96 caracteres. As migrations atuais declaram `down = false`: não há rollback automático. Nunca altere uma migration já aplicada; crie outra.

## E-mail, ativação e recuperação de senha

`infra/email.js` cria um transporter Nodemailer a partir de `EMAIL_SMTP_HOST`, `EMAIL_SMTP_PORT`, `EMAIL_SMTP_USER` e `EMAIL_SMTP_PASSWORD`. Em produção, `secure` é habilitado. Falhas de envio são encapsuladas em `ServiceError`, com contexto do envio.

No desenvolvimento, o Docker Compose inicia Mailcatcher: SMTP na porta `1025` e interface web na porta `1080`. `models/activation.js` gera tokens de 15 minutos, envia o link de ativação e marca o token como usado após a ativação. `models/password-reset.js` usa o mesmo transporte para a recuperação de senha, com tokens de 30 minutos (ver [autenticacao.md](autenticacao.md#recuperação-de-senha)).

A origem do link é definida por `infra/webserver.js`: localhost em desenvolvimento/teste, URL de preview da Vercel em preview e domínio de produção definido no código.

## Tratamento de erros

O controller serializa erros com `name`, `message`, `action` e `status_code`.

| Classe                  | HTTP          | Tratamento                                             |
| ----------------------- | ------------- | ------------------------------------------------------ |
| `ValidationError`       | 400           | Devolvida ao cliente                                   |
| `UnauthorizedError`     | 401           | Devolvida ao cliente e limpa cookie de sessão          |
| `ForbiddenError`        | 403           | Devolvida ao cliente                                   |
| `NotFoundError`         | 404           | Devolvida ao cliente                                   |
| `MethodNotAllowedError` | 405           | Devolvida com cabeçalho `Allow`                        |
| `InternalServerError`   | 500           | Mensagem genérica                                      |
| `ServiceError`          | 503 na classe | Tratada pelo controller como erro interno genérico 500 |
| `ConfigurationError`    | 500           | Tratada como erro interno genérico                     |

Erros inesperados são registrados no servidor; detalhes internos não devem ser expostos ao cliente.
