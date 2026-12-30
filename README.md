# utilities-node

Nova implementação dos meus utilitários de trabalho, originalmente desenvolvidos com HTML, CSS e JavaScript, agora utilizando Node.js, autenticação e práticas modernas de desenvolvimento.

**Aplicação publicada:** <https://jhonatancassante.com.br>

> **Status do projeto: em construção.** A aplicação possui uma página inicial com painel de uso, um catálogo de ferramentas em `/tools`, uma página de status e uma API com cadastro e ativação de usuários, autenticação por sessões, autorização baseada em _features_, consulta e execução de migrations. Todas as ferramentas registradas no catálogo estão disponíveis: Gerador de QR Code, Divisor e Unificador de PDF, conversores de CSV para JSON, JSON para CSV e TXT para CSV, Conversor de Arquivos para Markdown, Testador de CPF, Gerador de AR e Certidão de Valor Venal. Outros utilitários serão implementados gradualmente.

## Sumário

- [utilities-node](#utilities-node)
  - [Sumário](#sumário)
  - [Visão geral](#visão-geral)
  - [Tecnologias](#tecnologias)
  - [Pré-requisitos](#pré-requisitos)
  - [Primeiros passos](#primeiros-passos)
  - [Testes](#testes)
  - [Scripts disponíveis](#scripts-disponíveis)
  - [Estrutura de pastas](#estrutura-de-pastas)
  - [Variáveis de ambiente](#variáveis-de-ambiente)
  - [API](#api)
  - [Administração e segurança](#administração-e-segurança)
  - [Como contribuir](#como-contribuir)
  - [Deploy](#deploy)
  - [Documentação completa](#documentação-completa)
  - [Licença](#licença)

## Visão geral

O que existe hoje:

- Página inicial em `app/page.tsx`, com tema claro e escuro, atalhos para ferramentas e aplicações e um painel de uso com números agregados (certidões por mês, ferramentas mais usadas, usuários, fichas de personagem e cartas do Pokémon TCG Pocket). A tela antiga "Em construção" está guardada em `components/UnderConstruction`.
- Catálogo de ferramentas em `/tools`, com registro centralizado em `configs/tools.ts` e indicação dos recursos disponíveis e planejados.
- Gerador de QR Code em `/tools/qr-code`, com personalização de cores e download em PNG. A geração e a captura da imagem são realizadas no navegador.
- Divisor de PDF em `/tools/pdf-splitter`, que extrai um intervalo de páginas de um ou mais PDFs (resultado em PDF ou ZIP). O processamento é realizado no navegador.
- Unificador de PDF em `/tools/pdf-merger`, que combina dois ou mais PDFs em um único documento, com ordenação natural dos nomes e opção de inserir páginas em branco para manter a paridade de cada arquivo. O processamento é realizado no navegador.
- Conversor de CSV para JSON em `/tools/csv-to-json`, com seleção da linha de cabeçalho, escolha de codificação e delimitador e seleção das colunas que entram no resultado. O processamento é realizado no navegador.
- Conversor de JSON para CSV em `/tools/json-to-csv`, com normalização de objetos e listas, seleção de colunas, delimitador e codificação do arquivo de saída. O processamento é realizado no navegador.
- Conversor de TXT para CSV em `/tools/txt-to-csv`, que interpreta relatórios de largura fixa, detecta o cabeçalho e permite configurar separador, BOM UTF-8, exibição de datas e separador decimal. O processamento é realizado no navegador.
- Conversor de Arquivos para Markdown em `/tools/markitdown`, que envia o arquivo a um serviço Python próprio (`services/markitdown/`, baseado no MarkItDown da Microsoft; aceita texto, documentos e planilhas, sem OCR, áudio ou vídeo) e devolve o Markdown para copiar ou baixar. Diferente das demais ferramentas, a conversão acontece em servidor; é restrito a usuários com a feature `create:markdown_conversion`, aceita arquivos de até 100 MB e tem cota mensal compartilhada (renova todo dia 1º); precisa de `NEXT_PUBLIC_MARKITDOWN_API_URL` e `MARKITDOWN_SIGNING_SECRET` (veja `services/markitdown/README.md`).
- Testador de CPF em `/tools/cpf-tester`, que valida o número informado, calcula os dígitos verificadores da base e encontra combinações válidas ao substituir um dígito por vez. O processamento é realizado no navegador, sem envio dos dados ao servidor.
- Gerador de AR e Etiquetas em `/tools/ar-generator`, que cadastra destinatários e remetente, consulta CEP e localidades, e gera ARs e etiquetas em PDF A4 com código de barras Code 128. O processamento do PDF é realizado no navegador; a conferência visual e a impressão em escala real continuam sendo verificações práticas recomendadas.
- Certidão de Valor Venal em `/tools/certificates` (exige `read:certificate`): cálculo do valor venal por imóvel e ano, emissão, edição, exclusão e geração do PDF no navegador.
- Criador de personagens de Tormenta20 em `/entertainment/character-sheet`: criação passo a passo, evolução de níveis, exportação e importação em JSON, PDF resumido e completo, e personagens salvos na conta (até 10). Consulte o [guia do criador de personagens](docs/character-creator.md), inclusive a situação de licença.
- Entretenimento em `/entertainment`: Criador de Aventuras de Magic (`/entertainment/mtg-adventure-creator`, com cartas da Scryfall) e Coleção do Pokémon TCG Pocket (`/entertainment/pokemon-pocket`, exige login e `read:pocket_collection`), com catálogo lido do PocketDecks. Também há o Criador de Personagens de Tormenta20 (`/entertainment/character-sheet`), descrito no [guia próprio](docs/character-creator.md).
- Cadastro, ativação, login em dois fatores (código por e-mail), recuperação de senha (`/login/recover`) e perfil (`/profile`, com foto).
- Painel administrativo em `/admin`: usuários (dados, perfil de acesso, features avulsas, banimento e suspensão), perfis de acesso com níveis (conjuntos de features dados de uma vez), migrations, auditoria, valores venais, imóveis (com importação em lotes), cargos, uso do site e atalho para o status do sistema.
- Página `/official-gazette/edition-0012026`, com visualização no navegador e opção para baixar a edição 001/2026 do Diário Oficial. A página utiliza `noindex, nofollow`.
- Página `/status`, com painel de monitoramento do banco de dados, atualizado a cada 5 segundos, e dos serviços de fora do site (e-mail, fotos, cartas, CEP, localidades e MarkItDown).
- `GET /api/v1/status`: consulta a saúde do banco. A versão do PostgreSQL só é incluída para usuários com a feature `read:status:all`.
- `GET /api/v1/status/services`: verifica os serviços que o servidor usa. O tempo de resposta e o motivo da falha também exigem `read:status:all`.
- `GET` e `POST /api/v1/migrations`: lista e aplica migrations, mediante as features `read:migration` e `create:migration`.
- `POST /api/v1/users`: cadastra usuários e envia um e-mail com link de ativação.
- `POST`, `GET` e `PATCH /api/v1/password-resets`: pedido de recuperação, validação do link e troca de senha.
- Endpoints de administração (`/admin/*`), certidões (`/certificates`) e entretenimento (`/entertainment/*`), descritos no [guia da API](docs/api/README.md).
- `PATCH /api/v1/activations/{token_id}`: ativa o cadastro por meio de um token válido, de uso único e com validade de 15 minutos.
- `GET` e `PATCH /api/v1/users/{username}`: consulta dados públicos e atualiza usuários conforme as permissões.
- `POST` e `DELETE /api/v1/sessions`: inicia o login (envia o código por e-mail) e encerra sessões.
- `POST /api/v1/login-codes/{login_code_id}`: confirma o código e cria a sessão.
- `GET /api/v1/user`: consulta os dados do usuário autenticado e renova a sessão.
- Ambiente local com PostgreSQL e Mailcatcher em Docker, testes de integração, lint, hooks de commit, verificação de segredos e GitHub Actions.

O sistema de autorização é baseado em _features_, dadas uma a uma ou em conjunto, por um perfil de acesso. O nível do perfil diz em quem a pessoa pode mexer: ninguém altera uma conta de nível igual ou maior, nem dá uma feature que não tem. O cadastro começa com permissões limitadas; após a ativação, o usuário recebe as permissões padrão de uma conta ativa. Recursos administrativos, como migrations, exigem permissões adicionais. O catálogo de features fica no banco (`features`) e muda só por migration. Consulte [Autenticação e autorização](docs/authentication.md).

## Tecnologias

| Área           | Ferramentas                                          |
| -------------- | ---------------------------------------------------- |
| Framework      | Next.js 16 (App Router) e React 19                   |
| Linguagem      | TypeScript 7, e a 6 para o ESLint e o Next.js        |
| Runtime        | Node.js 26                                           |
| Interface      | React, Tailwind CSS 4, shadcn/ui, CSS Modules e SWR  |
| Banco de dados | PostgreSQL 19 e cliente `pg`, sem ORM                |
| Migrations     | `node-pg-migrate`                                    |
| Senhas         | HMAC-SHA256 com pepper e `bcryptjs`                  |
| API            | Route Handlers do Next.js e `cookie`                 |
| E-mail         | Nodemailer e Mailcatcher no desenvolvimento          |
| Testes         | Jest 30, Faker e testes de integração                |
| Qualidade      | ESLint, Prettier, `tsc` e EditorConfig               |
| Commits        | Conventional Commits, Commitizen, Commitlint e Husky |
| Segurança      | GitGuardian ggshield e Gitleaks                      |
| CI/CD          | GitHub Actions e Vercel                              |

## Pré-requisitos

- **Node.js 26.** A versão principal está em `.nvmrc` e o requisito `engines` do `package.json`; com [nvm](https://github.com/nvm-sh/nvm), execute `nvm use`.
- **Docker** com Docker Compose.
- **Git**.
- **ggshield** instalado e autenticado (`ggshield auth login`). O hook de pre-commit executa `ggshield secret scan pre-commit`.
- **Gitleaks** instalado e disponível no `PATH`. O hook de pre-commit executa `gitleaks protect --staged`.

Veja as instruções oficiais de instalação do [ggshield](https://github.com/GitGuardian/ggshield#installation) e do [Gitleaks](https://github.com/gitleaks/gitleaks#installing).

## Primeiros passos

```bash
git clone https://github.com/jhonatancassante/utilities-node.git
cd utilities-node

nvm use
npm install
cp .env.example .env.development
npm run dev
```

O comando `npm run dev` inicia o fluxo completo:

1. Sobe PostgreSQL e Mailcatcher pelo Docker Compose.
2. Aguarda o PostgreSQL aceitar conexões.
3. Aplica as migrations pendentes.
4. Inicia o Next.js em <http://localhost:3000>.

O painel do Mailcatcher fica em <http://localhost:1080>. Para encerrar o ambiente, pressione `Ctrl+C`; o script de desenvolvimento interrompe os containers.

O arquivo `.env.development` não é versionado: crie-o a partir do `.env.example`, que já traz os valores descartáveis do ambiente local. **Nunca coloque credenciais reais no `.env.example`.**

## Testes

```bash
npm test
```

O comando sobe os serviços, inicia o Next.js e executa o Jest em sequência (`--runInBand`). Quando todos os testes passam, o `posttest` interrompe os containers. Se algum falhar, eles continuam ativos: use `npm run services:stop`.

Para executar os testes continuamente, mantenha o ambiente ativo com `npm run dev` em um terminal e rode `npm run test:watch` em outro.

**Atenção:** os testes apagam e recriam o schema `public` do banco configurado em `.env.test`, que é o **mesmo banco local** do `.env.example`: rodar `npm test` ou `npm run test:watch` apaga os dados de desenvolvimento. O `.env.development` também precisa existir, porque os containers e o `next dev` usam esse arquivo. Nunca aponte as variáveis de teste para um banco com dados que devam ser preservados.

## Scripts disponíveis

| Script                                | Descrição                                                                  |
| ------------------------------------- | -------------------------------------------------------------------------- |
| `npm run dev`                         | Inicia o ambiente completo e encerra os serviços ao sair                   |
| `npm run dev:raw`                     | Sobe serviços, aguarda o banco, aplica migrations e inicia o Next.js       |
| `npm test`                            | Sobe serviços e servidor, executa Jest e, se tudo passar, para os serviços |
| `npm run test:watch`                  | Jest em modo contínuo; exige banco e servidor em execução                  |
| `npm run test:coverage`               | Executa Jest com cobertura e gera relatórios em `coverage/`                |
| `npm run services:up`                 | Sobe PostgreSQL e Mailcatcher                                              |
| `npm run services:stop`               | Para os containers, mantendo-os criados                                    |
| `npm run services:down`               | Para e remove os containers                                                |
| `npm run services:wait:database`      | Aguarda o PostgreSQL aceitar conexões                                      |
| `npm run migrations:create -- <nome>` | Cria uma migration em `infra/migrations`                                   |
| `npm run migrations:up`               | Aplica migrations pendentes no banco local                                 |
| `npm run migrations:up:dry`           | Simula a aplicação das migrations                                          |
| `npm run build`                       | Gera o build de produção                                                   |
| `npm run lint:prettier:check`         | Verifica a formatação                                                      |
| `npm run lint:prettier:fix`           | Corrige a formatação                                                       |
| `npm run lint:eslint:check`           | Executa o ESLint sem aceitar avisos                                        |
| `npm run lint:types:check`            | Confere os tipos do TypeScript                                             |
| `npm run secrets:scan`                | Procura segredos nos arquivos do projeto                                   |
| `npm run secrets:history`             | Procura segredos no histórico Git                                          |
| `npm run commit`                      | Abre o assistente Commitizen                                               |
| `npm run deps:update`                 | Lista as dependências com versão nova e atualiza as escolhidas             |

## Estrutura de pastas

```text
.
├── .devcontainer/        # Ambiente do GitHub Codespaces
├── .github/workflows/    # Workflows de lint, testes (Jest, build e pytest) e Gitleaks
├── .husky/               # Hooks pre-commit e commit-msg
├── components/           # Componentes compartilhados da interface
├── configs/              # Metadados do site e registros de ferramentas, entretenimento e seções do admin
├── docs/                 # Documentação técnica, guias e especificação OpenAPI
├── features/             # Componentes e lógica isolada de cada ferramenta
├── hooks/                # Hooks React compartilhados (ex.: useUser)
├── infra/
│   ├── compose.yaml      # PostgreSQL e Mailcatcher
│   ├── controller.ts     # Middlewares, autorização e tratamento de erros
│   ├── database.ts       # Pool de conexões, consultas e transações PostgreSQL
│   ├── email.ts          # Envio de e-mails com Nodemailer
│   ├── errors.ts         # Classes de erro
│   ├── migrations/       # Histórico de alterações do banco
│   ├── scripts/          # Inicialização e gerenciamento dos serviços
│   └── webserver.ts      # Origem dos links enviados por e-mail
├── lib/
│   ├── client/           # Código do navegador (cliente HTTP, sessão, ativação, download de arquivos)
│   ├── server/           # Utilitários do servidor (helpers de registros, paginação, sessão, atualização de usuário, tíquete do MarkItDown, cache, Cloudinary)
│   └── shared/           # Código usado no navegador e no servidor (validação de usuário, valores venais, pesquisa sem acentos, decimais)
├── models/               # Regras de negócio e acesso aos dados
├── app/
│   ├── api/v1/           # Endpoints versionados da API
│   ├── status/           # Painel de status
│   ├── tools/            # Catálogo e páginas individuais das ferramentas
│   ├── admin/            # Painel administrativo
│   ├── entertainment/    # Aplicações de entretenimento
│   └── ...               # Demais páginas da interface
├── public/               # Arquivos estáticos (imagens, PDF do Diário Oficial)
├── services/markitdown/  # Serviço Python (FastAPI) do Conversor de Arquivos para Markdown
├── styles/               # Estilos globais e compartilhados
└── tests/
    ├── integration/      # Testes da API, infraestrutura e fluxos
    ├── unit/             # Só o que a integração não alcança: navegador, cálculos e falhas
    └── orchestrator.ts   # Utilitários para os testes
```

## Variáveis de ambiente

| Variável                                                                              | Uso                                                                                        |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_USER`, `POSTGRES_DB`, `POSTGRES_PASSWORD` | Conexão local e configuração do container PostgreSQL                                       |
| `DATABASE_URL`                                                                        | Conexão PostgreSQL em preview e produção                                                   |
| `PASSWORD_PEPPER`                                                                     | Segredo usado nos hashes das senhas e dos códigos de acesso                                |
| `EMAIL_SMTP_HOST`, `EMAIL_SMTP_PORT`                                                  | Host e porta SMTP                                                                          |
| `EMAIL_SMTP_USER`, `EMAIL_SMTP_PASSWORD`                                              | Credenciais SMTP; podem ficar vazias no Mailcatcher local                                  |
| `CLOUDINARY_CLOUD_NAME`                                                               | Identificação do ambiente Cloudinary                                                       |
| `CLOUDINARY_API_KEY`                                                                  | Chave de API usada exclusivamente no servidor                                              |
| `CLOUDINARY_API_SECRET`                                                               | Segredo de API usado exclusivamente no servidor                                            |
| `CLOUDINARY_PROFILE_PHOTOS_FOLDER`                                                    | Pasta das fotos de perfil no Cloudinary (ex.: `user_photos`); obrigatória para enviar foto |
| `NEXT_PUBLIC_MARKITDOWN_API_URL`                                                      | Endereço do serviço de conversão para Markdown                                             |
| `MARKITDOWN_SIGNING_SECRET`                                                           | Segredo (32+ caracteres) dos tíquetes de envio; o mesmo valor no serviço                   |
| `MARKITDOWN_MONTHLY_QUOTA_MB`                                                         | Cota mensal do conversor em MB (padrão 800)                                                |

Em `development` e `test`, o banco usa as variáveis `POSTGRES_*`. Nos demais ambientes, usa `DATABASE_URL` com `sslmode=verify-full`. A aplicação exige `PASSWORD_PEPPER` para criar ou comparar senhas.

No ambiente local, o Mailcatcher recebe SMTP na porta `1025` e apresenta as mensagens em <http://localhost:1080>. Em produção, configure as variáveis SMTP com os dados do provedor de e-mail. O transporte usa conexão segura quando `NODE_ENV=production`.

A origem dos links enviados por e-mail (ativação, recuperação de senha e troca de e-mail) é definida em `infra/webserver.ts`: localmente é `http://localhost:3000`, em preview usa `VERCEL_URL` e em produção usa o domínio configurado no código.

As fotos de perfil são opcionais e usam o Cloudinary. Configure as quatro variáveis `CLOUDINARY_*` no `.env.development` e também no ambiente de produção. Nunca utilize o prefixo `NEXT_PUBLIC_` nessas credenciais. São aceitos JPEG, PNG e WebP estáticos, com até 2 MB e dimensões entre 128×128 e 2048×2048 pixels. Antes do envio, a interface permite mover e ampliar a imagem em um recorte quadrado. A aplicação valida o conteúdo do arquivo no servidor, usa o SDK oficial do Cloudinary e identifica cada foto por `{CLOUDINARY_PROFILE_PHOTOS_FOLDER}/{user_id}`. A substituição sobrescreve o ativo do próprio usuário e invalida o cache de entrega; fotos antigas com identificadores aleatórios são removidas após a persistência da nova referência no banco.

## API

Todos os endpoints usam o prefixo `/api/v1`.

| Método                           | Caminho                                                                                | Descrição                                                                                                               |
| -------------------------------- | -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `GET`                            | `/status`                                                                              | Consulta o status do banco                                                                                              |
| `GET`                            | `/status/services`                                                                     | Verifica os serviços de fora que o servidor usa                                                                         |
| `GET`, `POST`                    | `/migrations`                                                                          | Lista e aplica migrations; exige features administrativas                                                               |
| `POST`                           | `/users`                                                                               | Cadastra usuário e envia e-mail de ativação                                                                             |
| `GET`, `PATCH`                   | `/users/{username}`                                                                    | Consulta dados públicos e atualiza conforme autorização                                                                 |
| `PATCH`                          | `/activations/{token_id}`                                                              | Ativa um cadastro com token válido                                                                                      |
| `PATCH`                          | `/email-changes/{token_id}`                                                            | Confirma a troca de e-mail pelo link enviado ao novo endereço                                                           |
| `POST`, `DELETE`                 | `/sessions`                                                                            | Inicia o login (valida a senha e envia o código) e encerra a sessão                                                     |
| `POST`                           | `/login-codes/{login_code_id}`                                                         | Confirma o código de acesso e cria a sessão                                                                             |
| `GET`                            | `/user`                                                                                | Retorna o usuário autenticado e renova a sessão                                                                         |
| `GET`                            | `/admin/users`                                                                         | Lista e pesquisa contas; exige `read:user:others`                                                                       |
| `GET`, `PATCH`                   | `/admin/users/{username}`                                                              | Consulta (`read:user:others`) e altera (`update:user:others`, `update:user:features` e/ou `update:user:role`) uma conta |
| `GET`                            | `/admin/users/positions`                                                               | Nomes dos cargos para o editor de usuários; exige `update:user:others`                                                  |
| `POST`, `DELETE`                 | `/admin/users/{username}/timeout`                                                      | Suspende e libera (`update:user:status`)                                                                                |
| `GET`                            | `/admin/usage`                                                                         | Detalhamento de uso; exige `read:usage`                                                                                 |
| `GET`                            | `/admin/audit/banned`                                                                  | Consulta banimentos; exige `read:audit`                                                                                 |
| `GET`                            | `/admin/audit/migrations`                                                              | Consulta migrations aplicadas; exige `read:audit`                                                                       |
| `POST`, `DELETE`                 | `/admin/users/{username}/ban`                                                          | Bane e desbane contas; exige `update:user:status`                                                                       |
| `DELETE`                         | `/admin/users/{username}/photo`                                                        | Remove a foto de perfil; exige `update:user:others`                                                                     |
| `POST`, `GET`, `PATCH`           | `/password-resets`, `/password-resets/{token_id}`                                      | Recuperação de senha                                                                                                    |
| `GET`, `POST`, `PATCH`, `DELETE` | `/admin/roles`, `/admin/roles/{id}`                                                    | Perfis de acesso; cada método exige a feature correspondente                                                            |
| `GET`, `POST`, `PATCH`, `DELETE` | `/admin/positions`, `/admin/assessed-values`, `/admin/real-estate-properties`          | Administração de cadastros; cada método exige a feature correspondente                                                  |
| `GET`, `POST`, `PATCH`, `DELETE` | `/certificates`, `/certificates/{id}`, `/certificates/calculate`, `/certificates/bulk` | Certidões de valor venal                                                                                                |
| `GET`, `PATCH`                   | `/entertainment/pokemon-pocket/*`                                                      | Coleção do Pokémon TCG Pocket                                                                                           |
| `GET`, `POST`, `PATCH`, `DELETE` | `/characters`, `/characters/{id}`                                                      | Personagens salvos de Tormenta20 (só do dono; até 10 por conta)                                                         |
| `GET`                            | `/entertainment/mtg-adventure`                                                         | Cartas do Criador de Aventuras de Magic                                                                                 |
| `GET`, `POST`                    | `/markitdown/quota`, `/markitdown/tickets`                                             | Cota mensal e tíquete do conversor para Markdown; exigem `create:markdown_conversion`                                   |
| `GET`, `POST`                    | `/usage/summary`, `/usage/events`, `/usage/characters`                                 | Números públicos de uso e registro anônimo                                                                              |

A API usa autorização por _features_, não uma regra única de “estar logado”. Algumas operações são públicas, outras exigem sessão válida e outras exigem permissões específicas. Consulte o [guia da API](docs/api/README.md) e a [especificação OpenAPI](docs/api/openapi.yaml).

## Administração e segurança

O painel administrativo permite gerenciar usuários, atribuir permissões, gerenciar perfis de acesso, cargos, valores venais e imóveis, consultar o uso do site, consultar e aplicar migrations pendentes e banir, suspender ou desbanir contas. A auditoria reúne o histórico de banimentos e desbanimentos e as migrations aplicadas, consultáveis por usuários com `read:audit`. O histórico de migrations é lido da tabela `pgmigrations`. O banimento bloqueia novos logins, invalida sessões existentes e registra uma trilha persistente. A proteção contra auto banimento é aplicada no servidor.

A cobertura automatizada pode ser gerada com `npm run test:coverage`. O relatório inclui instruções, ramificações, funções e linhas dos módulos instrumentados. As rotas da API continuam sendo exercitadas pelos testes de integração, mas não entram no percentual de cobertura do Jest porque são executadas pelo processo separado do Next.js.

## Como contribuir

1. Crie uma branch a partir de `main`, com nome em inglês (`feat/add-notes`).
2. Faça as alterações e execute os testes e verificações de qualidade do projeto.
3. Use `npm run commit` para gerar uma mensagem no padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/), com o verbo no presente e os nomes de código entre crases ([exemplos](docs/standards.md#a-mensagem-do-commit)).
4. Abra um Pull Request, com título e descrição em português.

O Husky executa verificações de segredos, lint-staged e Commitlint nos hooks locais. No Pull Request, o GitHub Actions executa Prettier, ESLint, TypeScript, Commitlint, Jest, `next build`, os testes do serviço MarkItDown (pytest) e Gitleaks. Mais detalhes em [Guia de desenvolvimento](docs/development.md).

## Deploy

A aplicação é publicada na Vercel em <https://jhonatancassante.com.br>. Configure no ambiente da Vercel:

- `DATABASE_URL`: conexão PostgreSQL (Neon), com SSL.
- `PASSWORD_PEPPER`: segredo persistente usado nos hashes.
- `EMAIL_SMTP_HOST`, `EMAIL_SMTP_PORT`, `EMAIL_SMTP_USER` e `EMAIL_SMTP_PASSWORD`: dados do provedor SMTP.
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` e `CLOUDINARY_PROFILE_PHOTOS_FOLDER`: fotos de perfil.
- `NEXT_PUBLIC_MARKITDOWN_API_URL`, `MARKITDOWN_SIGNING_SECRET` e, se quiser mudar a cota, `MARKITDOWN_MONTHLY_QUOTA_MB`: conversor para Markdown (veja `services/markitdown/README.md`).

Migrations novas **não são aplicadas automaticamente** no deploy. Após publicar uma alteração que inclua migration, execute `POST /api/v1/migrations` com uma sessão que possua a feature `create:migration`.

O `next.config.ts` inclui `infra/migrations` e `package.json` no pacote da função serverless que atende a rota de migrations. Essa configuração é necessária porque o `node-pg-migrate` lê os arquivos em tempo de execução.

## Documentação completa

- [Índice da documentação](docs/README.md)
- [Guia de desenvolvimento](docs/development.md)
- [Padrões do projeto](docs/standards.md)
- [Arquitetura](docs/architecture.md)
- [Autenticação, sessões e autorização](docs/authentication.md)
- [Guia da API](docs/api/README.md)
- [Especificação OpenAPI](docs/api/openapi.yaml)
- [Adicionando ferramentas](docs/adding-tools.md)
- [Adicionando entretenimento](docs/adding-entertainment.md)
- [Criador de personagens de Tormenta20](docs/character-creator.md)

## Licença

Distribuído sob a licença MIT. Consulte [LICENSE](LICENSE).
