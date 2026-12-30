# Arquitetura

Visão da organização atual do **utilities-node**. O projeto utiliza Next.js com App Router, PostgreSQL e separação entre interface, funcionalidades das ferramentas, endpoints HTTP, infraestrutura e regras de negócio.

## Visão geral

```text
Cliente HTTP
    │
    ▼
app/api/v1/...         Endpoints: recebem a requisição e montam a resposta
    │
    ▼
infra/controller.ts    Middlewares, contexto de usuário, autorização e erros
    │
    ▼
models/                Regras de negócio, autenticação, autorização e persistência
    │
    ▼
infra/database.ts      Pool de conexões pg e consultas parametrizadas
    │
    ▼
PostgreSQL             Docker local / banco remoto via DATABASE_URL
```

Fora do backend, `lib/client/` reúne o que só roda no navegador (cliente HTTP, sessão, ativação e download de arquivos), `lib/server/` reúne os utilitários do servidor (registros, paginação, sessão, Cloudinary), `lib/shared/` guarda o que é usado nos dois lados (validação de usuário, pesquisa sem acentos e decimais) e `hooks/use-user.ts` é a fonte única do usuário autenticado nas telas (chave `/api/v1/user` do SWR, com `refreshUser`, `setUser` e `clearUser`).

Cada endpoint é um _Route Handler_ do Next.js montado por `controller.createController`, em `infra/controller.ts`. A rota declara os métodos aceitos, middlewares compartilhados e handlers. O controller lê a requisição do Next.js uma vez e entrega a eles `request.body`, `request.query` (parâmetros do endereço e da pasta), `request.cookies` e `request.context`, e a resposta sai por `response.status(...).json(...)`. O corpo aceita até 3 MB, por causa da foto de perfil. As regras de negócio ficam nos models; a infraestrutura concentra conexão, e-mail, erros e configuração do servidor.

## Estrutura relevante

| Caminho                                                                                | Responsabilidade                                                                                                                                             |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `app/api/v1/status`                                                                    | Saúde do banco e informações de status                                                                                                                       |
| `app/api/v1/migrations`                                                                | Consulta e aplicação de migrations                                                                                                                           |
| `app/api/v1/users`                                                                     | Cadastro de usuários                                                                                                                                         |
| `app/api/v1/users/[username]`                                                          | Consulta pública e atualização autorizada                                                                                                                    |
| `app/api/v1/admin/users`                                                               | Pesquisa administrativa de usuários por nome, nome de usuário ou e-mail                                                                                      |
| `app/api/v1/admin/users/[username]`                                                    | Consulta e atualização de dados, perfil de acesso e features avulsas de outras contas                                                                        |
| `app/api/v1/admin/users/[username]/ban`                                                | Banimento e desbanimento de contas                                                                                                                           |
| `app/api/v1/admin/users/[username]/timeout`                                            | Suspensão temporária e verificação prévia                                                                                                                    |
| `app/api/v1/admin/users/[username]/photo`                                              | Remoção da foto de perfil                                                                                                                                    |
| `app/api/v1/admin/users/positions`                                                     | Nomes dos cargos para o editor de usuários                                                                                                                   |
| `app/api/v1/admin/audit/banned`                                                        | Consulta da trilha de auditoria de banimentos e desbanimentos                                                                                                |
| `app/api/v1/admin/audit/migrations`                                                    | Histórico das migrations aplicadas                                                                                                                           |
| `app/api/v1/admin/usage` e `app/api/v1/usage`                                          | Detalhamento administrativo, registro e resumo público de uso                                                                                                |
| `app/api/v1/characters`                                                                | Personagens de Tormenta20 salvos na conta                                                                                                                    |
| `app/api/v1/markitdown`                                                                | Cota mensal e tíquetes do conversor para Markdown                                                                                                            |
| `app/api/v1/email-changes/[token_id]`                                                  | Confirmação da troca de e-mail                                                                                                                               |
| `app/api/v1/activations/[token_id]`                                                    | Ativação de contas                                                                                                                                           |
| `app/api/v1/password-resets`                                                           | Pedido de recuperação, validação do link e troca de senha                                                                                                    |
| `app/api/v1/admin/features`                                                            | Features que podem ser dadas (consulta)                                                                                                                      |
| `app/api/v1/admin/roles`                                                               | Perfis de acesso (consulta, criação, edição e exclusão)                                                                                                      |
| `app/api/v1/admin/positions`                                                           | Cargos                                                                                                                                                       |
| `app/api/v1/admin/assessed-values`                                                     | Valores venais por ano                                                                                                                                       |
| `app/api/v1/admin/real-estate-properties`                                              | Imóveis, inclusive importação em lotes                                                                                                                       |
| `app/api/v1/certificates`                                                              | Certidões de valor venal, cálculo e exclusão em lote                                                                                                         |
| `app/api/v1/entertainment`                                                             | Pokémon TCG Pocket (coleção) e Criador de Aventuras de Magic                                                                                                 |
| `app/api/v1/sessions`                                                                  | Início do login (senha) e encerramento de sessões                                                                                                            |
| `app/api/v1/login-codes`                                                               | Confirmação do código de acesso e criação da sessão                                                                                                          |
| `app/api/v1/user`                                                                      | Consulta do usuário autenticado e renovação da sessão                                                                                                        |
| `models/user.ts`                                                                       | Cadastro, consulta, atualização, gerenciamento de features e banimento                                                                                       |
| `models/audit.ts`                                                                      | Consulta dos eventos de banimento e desbanimento e das migrations aplicadas                                                                                  |
| `models/password.ts`                                                                   | HMAC-SHA256 com pepper e bcrypt                                                                                                                              |
| `models/authentication.ts`                                                             | Validação das credenciais                                                                                                                                    |
| `models/authorization.ts`                                                              | Verificação de permissões, acesso administrativo e filtragem de saída                                                                                        |
| `models/feature.ts`                                                                    | Catálogo de features (tabela `features`) e seus metadados, incluindo privilégios                                                                             |
| `models/role.ts`                                                                       | Perfis de acesso: conjuntos de features dados às contas (tabela `roles`)                                                                                     |
| `models/password-reset.ts`                                                             | Tokens e e-mail de recuperação de senha                                                                                                                      |
| `models/pocket-collection.ts`                                                          | Catálogo do Pokémon TCG Pocket (PocketDecks) e cartas obtidas por usuário                                                                                    |
| `models/certificate.ts`, `real-estate-property.ts`, `assessed-value.ts`, `position.ts` | Certidões, imóveis, valores venais e cargos                                                                                                                  |
| `models/login-code.ts`, `email-change.ts`, `rate-limit.ts`                             | Código de acesso do login, troca de e-mail e limite de tentativas                                                                                            |
| `models/character.ts`, `usage.ts`, `markitdown.ts`                                     | Personagens salvos, contadores de uso e cota do conversor para Markdown                                                                                      |
| `lib/server/`                                                                          | Utilitários do servidor (`record-helpers.ts`, `find-page.ts`, `cloudinary.ts`, `start-session.ts`, `update-user.ts`, `markitdown-ticket.ts`, `ttl-cache.ts`) |
| `configs/admin.ts`                                                                     | Registro declarativo das seções e features exigidas pelo painel administrativo                                                                               |
| `models/session.ts`                                                                    | Criação, validação, renovação e expiração de sessões                                                                                                         |
| `models/activation.ts`                                                                 | Tokens de ativação, e-mail e ativação da conta                                                                                                               |
| `models/migrator.ts`                                                                   | Execução e listagem de migrations                                                                                                                            |
| `infra/controller.ts`                                                                  | Middlewares de usuário anônimo/autenticado, verificação de features, cookies e erros                                                                         |
| `infra/database.ts`                                                                    | Conexão PostgreSQL e execução de consultas                                                                                                                   |
| `infra/email.ts`                                                                       | Transporte SMTP via Nodemailer                                                                                                                               |
| `infra/webserver.ts`                                                                   | Origem usada nos links de ativação, de recuperação de senha e de troca de e-mail                                                                             |
| `infra/errors.ts`                                                                      | Classes de erro e serialização JSON                                                                                                                          |
| `infra/migrations/`                                                                    | Histórico versionado do esquema do banco                                                                                                                     |
| `infra/compose.yaml`                                                                   | PostgreSQL e Mailcatcher locais                                                                                                                              |
| `tests/`                                                                               | Testes de integração, unidade e fluxo completo de cadastro                                                                                                   |

A API é versionada no caminho `/api/v1`.

## Convenções de organização

As pastas principais representam responsabilidades diferentes. Ao adicionar um módulo, escolha sua localização pela responsabilidade que ele exerce, não apenas pelo tipo de arquivo ou por quem o utiliza.

| Pasta      | Responsabilidade                                 | Deve conter                                                                                                                                                                                                                                    | Evite colocar aqui                                                                                         |
| ---------- | ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `configs/` | Configurações estáticas e catálogos declarativos | Valores, opções e metadados que orientam o comportamento da aplicação, como ferramentas, aplicações de entretenimento e seções administrativas                                                                                                 | Regras de negócio, consultas ao banco, acesso à requisição ou decisões dependentes de um usuário           |
| `lib/`     | Funções auxiliares reutilizáveis                 | Utilitários que não pertencem a um domínio específico. `lib/client/` contém código exclusivo do navegador; `lib/server/`, código exclusivo do servidor; `lib/shared/` contém código que pode ser utilizado tanto no cliente quanto no servidor | Regras centrais de domínio, persistência ou integrações de infraestrutura                                  |
| `models/`  | Regras de negócio e acesso aos dados do domínio  | Operações e validações de entidades, autenticação, autorização e coordenação das consultas persistentes                                                                                                                                        | Detalhes de HTTP, componentes de interface, manipulação direta do DOM ou configuração de serviços externos |
| `infra/`   | Detalhes técnicos e integrações                  | Banco de dados, transporte de e-mail, configuração do servidor, classes de erro, middlewares e migrations                                                                                                                                      | Decisões de negócio, como definir se um usuário pode administrar outra conta                               |

### Diretrizes de dependência

- As páginas e os componentes apresentam a interface e chamam os módulos responsáveis pelas operações; não devem duplicar regras de negócio.
- Os models concentram as regras do domínio e utilizam os módulos de infraestrutura quando precisam de recursos técnicos, como persistência.
- As configurações fornecem dados declarativos aos módulos que precisam deles. Por exemplo, `configs/admin.ts` registra as seções do painel administrativo e `models/authorization.ts` interpreta esses registros nas verificações de acesso. O catálogo de features fica no banco (tabela `features`, `models/feature.ts`), porque contas e perfis de acesso são validados contra ele.
- Os utilitários de `lib/shared/` não devem depender de APIs exclusivas do navegador ou de serviços exclusivos do servidor. Código que depende do DOM, de `window` ou de `document` deve permanecer em `lib/client/` ou na funcionalidade de interface correspondente.
- Não crie uma nova pasta ou camada apenas para acomodar poucas funções. Extraia um módulo quando houver uma responsabilidade coesa, reutilização real ou crescimento que torne a manutenção difícil.
- Quando uma regra depender de identidade, permissões ou estado de uma entidade, ela pertence ao domínio correspondente — não a `configs/` nem a `infra/`.

## Contexto de requisição e autorização

As rotas que usam `injectAnonymousOrUser` recebem um usuário em `request.context.user`.

- Sem cookie `session_id`, o controller injeta o perfil anônimo com as features de `ANONYMOUS_USER_FEATURES` (`configs/features.ts`).
- Com cookie, o controller procura uma sessão não expirada e carrega o usuário correspondente.
- Um token inválido ou expirado gera `UnauthorizedError` nas rotas que usam esse middleware. O middleware `injectUserOrAnonymousOnInvalidSession` (usado em `POST /api/v1/sessions`, `POST /api/v1/login-codes/{login_code_id}`, `POST /api/v1/users`, `GET /api/v1/users/{username}`, `PATCH /api/v1/activations/{token_id}`, `PATCH /api/v1/email-changes/{token_id}`, `/api/v1/password-resets` (todas), `GET /api/v1/status`, `GET /api/v1/status/services`, `GET /api/v1/entertainment/mtg-adventure`, `POST /api/v1/usage/*` e `GET /api/v1/usage/summary`) trata sessões inexistentes ou expiradas como visitante anônimo e remove o cookie antigo. `DELETE /api/v1/sessions` também usa esse middleware, mas o próprio handler ainda exige uma sessão válida para concluir o logout.
- `canRequest(...features)` verifica se a pessoa tem a feature necessária (com várias, basta uma) e gera `ForbiddenError` quando não há permissão.

O catálogo de permissões fica na tabela `features` (lida por `models/feature.ts` e alterada só por migration); `models/authorization.ts` implementa a função `can(user, feature, resource)`. Para atualização de usuário, a autorização considera o recurso: o próprio usuário pode ser atualizado com `update:user`; outro usuário exige `update:user:others`.

### Filtro de saída

A função `filterOutput(user, feature, resource)` controla os campos que podem ser enviados em cada resposta. A representação pública de usuário não inclui e-mail ou hash de senha; a representação privada do próprio usuário inclui e-mail, mas não senha. A representação de sessão não inclui o token: ele é enviado exclusivamente no cookie `session_id`, configurado como `HttpOnly`.

Toda rota da API responde por esse filtro. Como usar e como nomear: [Padrões do projeto](standards.md#3-toda-resposta-da-api-passa-pelo-filtro).

### Painel administrativo

A interface fica em `app/admin/`. O menu do avatar exibe o acesso à administração quando `models/authorization.ts` identifica ao menos uma feature privilegiada no usuário, conforme os metadados (`is_privileged`) da tabela `features`. As opções disponíveis são registradas declarativamente em `configs/admin.ts`, cada uma com suas `requiredFeatures` (basta ter uma); `models/authorization.ts` concentra as verificações de acesso e filtra as seções disponíveis. Adicionar uma nova seção exige incluir seu registro e sua página/endpoint correspondente.

Além da feature, o [nível do perfil de acesso](authentication.md#níveis) diz quais contas a pessoa alcança; o editor esconde o que ela não pode fazer. A área de gerenciamento de usuários exige `read:user:others` para listar e consultar. Alterar dados exige `update:user:others`; alterar features avulsas, `update:user:features`; dar ou trocar o perfil de acesso, `update:user:role`; banir ou suspender, `update:user:status`. A listagem é paginada e pesquisada no banco (`lib/server/find-page.ts`), por nome, username ou e-mail, sem diferenciar acento ou maiúsculas. O editor permite alterar nome, username, e-mail, senha, cargo, foto, perfil de acesso e features avulsas. As features ficam em um card recolhido, e as que vêm do perfil de acesso aparecem travadas, com o nome dele. Também permite banir, desbanir e suspender outras contas, mas não a própria, nem retirar de si o último perfil de Administrador geral (`409`). O catálogo de permissões vem da tabela `features` e é compartilhado entre o backend e a interface. A pesquisa pode apresentar a própria conta do administrador, que também pode alterar seus dados e suas permissões pelo painel.

A seção de auditoria fica em `/admin/audit`, com `/admin/audit/banned` (banimentos) e `/admin/audit/migrations` (migrations aplicadas, lidas de `pgmigrations`). O endpoint `GET /api/v1/admin/audit/banned` exige `read:audit`. O model `models/audit.ts` consulta `user_ban_events`, que mantém snapshots do usuário e do responsável pela ação; os eventos não são apagados junto com a conta. A API filtra os campos retornados e envia `Cache-Control: no-store`.

A área de perfis de acesso fica em `/admin/roles` (`models/role.ts`). As regras, inclusive as dos níveis e as dos dois perfis que vêm prontos, estão em [Perfis de acesso](authentication.md#perfis-de-acesso).

### Metadados das features

Cada registro do catálogo possui metadados para controlar o comportamento administrativo:

- `is_self_removable`: quando `false`, impede que o próprio usuário remova a feature da própria conta; um administrador autorizado ainda pode removê-la de outra conta.
- `is_privileged`: identifica permissões que dão acesso à área administrativa.
- `is_visible`: quando `false`, a feature não aparece nem pode ser dada a um usuário ou perfil de acesso. São as que o site dá sozinho ao visitante e ao cadastro e as que só escolhem os campos da resposta.

### Features conhecidas

O catálogo fica na tabela `features` e é criado pelas migrations. Cada feature tem `name`, `label`, `group_name` e os metadados acima. Grupos atuais:

| Grupo                | Features                                                                                                                                                                |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Usuários             | `create:user`, `read:user`, `read:user:self`, `update:user`, `read:user:others`, `update:user:others`, `update:user:features`, `update:user:role`, `update:user:status` |
| Sessões              | `create:session`, `read:session`                                                                                                                                        |
| Ativação             | `read:activation_token`                                                                                                                                                 |
| Recuperação de senha | `create:password_reset`, `update:password_reset`                                                                                                                        |
| Sistema              | `read:status`, `read:status:all`, `read:audit`, `read:usage`                                                                                                            |
| Banco de dados       | `create:migration`, `read:migration`                                                                                                                                    |
| Perfis de acesso     | `create:role`, `update:role`, `delete:role`                                                                                                                             |
| Cargos               | `create:position`, `read:position`, `update:position`, `delete:position`                                                                                                |
| Valores venais       | `create:assessed_value`, `read:assessed_value`, `update:assessed_value`, `delete:assessed_value`                                                                        |
| Imóveis              | `create:real_estate_property`, `read:real_estate_property`, `update:real_estate_property`, `delete:real_estate_property`                                                |
| Certidões            | `create:certificate`, `read:certificate`, `update:certificate`, `update:certificate:others`, `delete:certificate`                                                       |
| Entretenimento       | `read:pocket_collection`, `update:pocket_collection`, `create:character`, `read:character`, `update:character`, `delete:character`                                      |
| Ferramentas          | `create:markdown_conversion`                                                                                                                                            |

`read:audit` permite consultar a trilha de auditoria e é uma permissão privilegiada. A lista completa, com descrições e metadados, está na tabela `features`.

O cadastro recebe `read:activation_token`; após a ativação, a conta recebe o perfil de acesso **Usuário**, com as features de `ACTIVE_USER_FEATURES` (`configs/features.ts`): `create:session`, `read:session`, `update:user`, as duas de `pocket_collection` e as quatro de `character`. O visitante tem `create:session`, `create:user`, `read:activation_token`, `create:password_reset` e `update:password_reset`. Features administrativas, de certidões e `create:markdown_conversion` não são concedidas automaticamente.

**Observação:** o endpoint `GET /status` é público e não chama `canRequest`. `read:status:all` é consultada pela filtragem de saída para decidir se a versão do PostgreSQL pode ser incluída. `read:status`, `read:user` e `read:user:self` estão no catálogo, mas só escolhem os campos da resposta: tirá-las de alguém não muda o acesso.

## Interface

- Cada página é uma pasta de `app/` com um `page.tsx`, que roda no servidor e guarda o título e a descrição (`metadata`). A tela com estado, clique ou formulário fica em `client.tsx`, ao lado, começando com `"use client"`.
- `app/layout.tsx` define o documento HTML: fontes, estilos globais, título e descrição padrão (`configs/site.ts`) e o tema salvo, aplicado antes da primeira pintura.
- Os endereços antigos em português (`/cadastro`, `/perfil`, `/diario-oficial/...`) redirecionam para os atuais, em `redirects` do `next.config.ts`. Ao mudar um endereço, acrescente o antigo lá.
- `app/not-found.tsx` é a página de endereço não encontrado.
- `components/Layout` compõe cabeçalho, navegação estrutural, conteúdo e rodapé. Os nomes da navegação estrutural ficam em `lib/client/breadcrumb.ts`; toda página nova precisa de um nome lá (ferramentas, entretenimento e seções da administração vêm de `configs/`).
- `components/ThemeToggle` alterna tema claro/escuro.
- `components/Header` reúne a navegação principal, o submenu de ferramentas e o seletor de tema; `components/Footer` apresenta os links externos e os créditos.
- `app/status` apresenta o painel alimentado por SWR, com atualização a cada cinco segundos. O cartão de baixo (`components/ServicesStatus`) junta os serviços que o servidor usa, em `GET /api/v1/status/services`, com os que o navegador acessa direto (ViaCEP, IBGE e MarkItDown). O servidor guarda o resultado dele por cinco minutos. Como a página é aberta da administração, de um link ou digitando o endereço, ela tem um botão "Voltar à página anterior" que usa o histórico do navegador (`goBack` em `lib/client/navigation.ts`) e, em uma aba nova sem histórico, leva à página inicial.
- `app/signup`, `app/login`, `app/login/recover` e `app/profile` cobrem cadastro, ativação, login, recuperação de senha e edição do perfil (inclusive foto, enviada ao Cloudinary por `lib/server/cloudinary.ts`).
- `app/admin/*` reúne as seções do painel (usuários, perfis de acesso, migrations, auditoria, valores venais, imóveis, cargos, uso do site e status), registradas em `configs/admin.ts`.
- `app/entertainment/*` reúne as aplicações de entretenimento, registradas em `configs/entertainment.ts` (ver [Adicionando entretenimento](adding-entertainment.md)). A página `/entertainment` tem a mesma busca do catálogo de ferramentas, por título e descrição, sem diferenciar acento ou maiúsculas (`filterBySearch` em `lib/client/search.ts`, compartilhada com `/tools`).
- Telas de conta e de administração: `AuthCard` e `AdminShell` são as molduras; `Form`, `FormTextField` e `PasswordField`, os formulários; `FormCard` e `FormActions`, os cartões e os botões dos cadastros longos; `DataTable`, a tabela (com `usePagedRecords` quando o servidor pagina); `CsvFileFields`, o arquivo das importações; e `AccessFallback`, com o hook `useAccessGate`, a espera pela permissão.
- Usuário lembrado (`lib/client/remembered-user.ts`): o navegador guarda id, nome de usuário e permissões de quem entrou por último, nunca o e-mail. Serve só para abrir a tela enquanto `GET /api/v1/user` responde (`expectedUser`, em `useUser`); quem autoriza continua sendo a API. É apagado ao sair e quando a sessão deixa de valer. Quando ele muda em uma aba, o menu das outras (`components/Header`) pergunta de novo ao servidor quem está conectado: sair ou entrar vale para todas as abas abertas.
- `app/official-gazette/edition-0012026` apresenta a edição 001/2026 do Diário Oficial em um leitor PDF do navegador, com opção de download e metadados `noindex, nofollow`.

### Catálogo e ferramentas

O catálogo de ferramentas é exibido em `/tools`, implementado em `app/tools/client.tsx`. A lista é mantida em `configs/tools.ts`: cada item possui `slug`, título, descrição, ícone e status (`available` ou `soon`). O módulo deriva o caminho (`href`) e a disponibilidade (`isAvailable`), evitando manter essas informações em mais de um lugar. O cabeçalho e o catálogo consomem o mesmo registro.

As páginas individuais ficam em `app/tools/<slug>/page.tsx` e utilizam `components/ToolPage` para compartilhar título, descrição, ícone e layout. A implementação específica fica em `features/<slug>/`, separando componentes React de funções auxiliares em `lib/`.

O Gerador de QR Code está em `features/qr-code/components/`; a validação e normalização de URLs ficam em `lib/url.ts`, e a captura para PNG em `lib/download.ts`. O QR Code é renderizado com `qrcode.react`; o download utiliza `html2canvas-pro`, carregado dinamicamente porque depende do DOM. O processamento ocorre no navegador, sem envio do link a um endpoint da aplicação.

O Divisor de PDF está em `features/pdf-splitter/`: a interface fica em `components/PdfSplitter/` e as regras (validação do intervalo, seleção de arquivos, extração de páginas e geração do ZIP) em `lib/pdf.ts`. Utiliza `pdf-lib` e `jszip`, carregados dinamicamente, e os arquivos não são enviados a nenhum endpoint. Arquivos diferentes com o mesmo nome são aceitos e recebem um número no nome dentro do ZIP. Arquivos com menos páginas que o intervalo pedido são extraídos até a última página, ou ignorados quando não chegam à página inicial, e aparecem em um aviso ao final do processamento.

O Unificador de PDF fica em `features/pdf-merger/`: `lib/pdf.ts` valida e ordena os arquivos por nome com comparação numérica natural e os combina com `pdf-lib`, carregado sob demanda. Há uma opção para inserir uma página em branco após cada PDF com número ímpar de páginas, mantendo a paridade individual dos documentos. O processamento ocorre no navegador.

O Gerador de AR fica em `features/ar-generator/`: a interface mantém os cadastros de destinatários e remetente, consulta CEP pelo ViaCEP e localidades pela API do IBGE, e usa `lib/pdf.ts` para gerar ARs e etiquetas em PDF A4 com códigos de barras Code 128. A geração ocorre no navegador; a conferência de alinhamento e impressão em escala real deve ser feita manualmente.

Os conversores de arquivos também ficam isolados em `features/`. O Conversor de CSV para JSON utiliza `features/csv-to-json/`, com interpretação e geração do JSON em `lib/csv.ts`. O Conversor de JSON para CSV utiliza `features/json-to-csv/`: `lib/json.ts` normaliza objetos e listas em registros, coleta as colunas na ordem de primeira ocorrência, converte valores aninhados em texto e gera o CSV com Papa Parse. O Conversor de TXT para CSV utiliza `features/txt-to-csv/`: `lib/txt.ts` detecta a codificação UTF-8 ou Windows-1252, identifica as posições das colunas pelo cabeçalho e converte os registros de largura fixa em CSV. As três ferramentas utilizam componentes compartilhados e processam os arquivos inteiramente no navegador. O Conversor de Arquivos para Markdown é a exceção: `features/markitdown/` contém a interface e o cliente HTTP, e a conversão é feita por um serviço Python independente em `services/markitdown/` (FastAPI com o MarkItDown, limitado a texto, documentos e planilhas, sem OCR, áudio ou vídeo), publicado à parte via Docker. A comunicação é direta do navegador ao serviço, protegida por CORS, por limites de tamanho e concorrência e por um tíquete assinado emitido pelo site apenas para usuários com a feature `create:markdown_conversion`, que também reserva a cota mensal de processamento. O Testador de CPF fica em `features/cpf-tester/`: `lib/cpf.ts` concentra a formatação, o cálculo dos dígitos verificadores, a validação e a geração de variações por alteração de uma posição. A interface usa componentes compartilhados e executa todo o processamento localmente.

Componentes e utilitários compartilhados entre ferramentas: `components/FileDropzone` (envio por clique ou arrastar e soltar), `lib/client/feedback.ts` (avisos de sucesso e erro, mostrados por `components/Notifications`), `lib/client/pdf-text.ts` (troca os caracteres que a fonte do PDF não tem), `components/WarningList` (aviso amarelo com lista rolável), `components/ErrorAlert` (erro que fica na tela), `components/FileList` (arquivos escolhidos), `components/ToolActions` e `components/BusyButton` (botões da ferramenta), `components/FilterSelect`, `components/FilterCombobox` e `components/SwitchField` (opções), `components/TextOutput` (resultado em texto), `components/HelpToggle` (caixa "Como funciona?") e `lib/client/files.ts` (`getFormattedTimestamp`, `formatFileSize`, `downloadBlob` e `addPdfFiles`).

Para incluir novas ferramentas, consulte o [guia Adicionando uma nova ferramenta](adding-tools.md).

### Página inicial e painel de uso

A página inicial (`app/page.tsx`) mostra a apresentação, o painel de uso (`components/UsagePanel`) e atalhos (`components/LinkCard`) para as ferramentas e aplicações que o visitante pode acessar. A tela "Em construção" que ocupava a home continua no repositório como `components/UnderConstruction`; para exibi-la de novo, basta `export { default } from "@/components/UnderConstruction";` em `app/page.tsx`.

O painel não identifica ninguém:

- **Registro de uso.** `components/ToolPage` e as páginas de entretenimento chamam `hooks/use-usage-tracking.ts`, que envia `{ kind, slug }` para `POST /api/v1/usage/events` (no máximo uma vez por ferramenta a cada sessão do navegador; nada é enviado com "Do Not Track"). `models/usage.ts` valida o par contra os registros de `configs/` e soma 1 em `usage_daily_counts` (`day`, `kind`, `slug`, `total`), sem usuário, IP ou navegador e sem chaves estrangeiras. O histórico começa na data da migration. As fichas de personagem criadas (de quem tem conta e de visitantes) têm tabela própria, `character_daily_counts` (`day`, `total`), alimentada por `POST /api/v1/usage/characters` quando o assistente de criação é concluído; a migration começou o histórico com as fichas já salvas em `characters`.
- **Resumo.** `GET /api/v1/usage/summary` agrega certidões emitidas por mês (fuso `America/Sao_Paulo`, sem as excluídas), as mais usadas nos últimos 30 dias, usuários cadastrados, fichas de personagem criadas e cartas do Pokémon TCG Pocket marcadas. Em produção o resultado fica 5 minutos em memória (`lib/server/ttl-cache.ts`); em desenvolvimento e testes não há cache.
- **Exibição.** `lib/client/usage-panel.ts` transforma o resumo em cartões e gráficos e descarta o que ainda não tem números, então a seção inteira some enquanto não houver dados.
- **Detalhamento no `/admin`.** A seção "Uso do site" (`app/admin/usage`, feature `read:usage`, privilegiada) usa `GET /api/v1/admin/usage` para mostrar o total por ferramenta e por dia, com filtro de período (7, 30, 90 ou 365 dias) e de ferramenta. A mesma tela repete os números da página inicial com mais detalhe: certidões emitidas (no período, no mês e por mês nos últimos 12 meses), usuários cadastrados (e novos no período), cartas do Pokémon TCG Pocket marcadas, fichas de personagem criadas e acessos por mês. A feature precisa ser atribuída a quem deve ver a tela, em `/admin/users`.
- **Novas ferramentas.** Ferramentas novas (via `ToolPage`) são contabilizadas automaticamente. Páginas com layout próprio (como as de certidões) precisam chamar `useUsageTracking("tool", "<slug>")` (sem isso, o teste `tests/unit/configs/tools.test.ts` falha); uma nova aplicação de entretenimento precisa chamar `useUsageTracking("entertainment", "<slug>")` na página (coberto por `tests/unit/configs/entertainment.test.ts`).

## Cabeçalhos de segurança

O `next.config.ts` envia estes cabeçalhos em todas as páginas e rotas:

- `X-Frame-Options: SAMEORIGIN`: outros sites não conseguem abrir este dentro de uma moldura. O próprio site pode, e precisa disso para mostrar o PDF do Diário Oficial.
- `X-Content-Type-Options: nosniff` e `Referrer-Policy: strict-origin-when-cross-origin`.

### Política de conteúdo (CSP)

Em produção, as páginas também recebem `Content-Security-Policy-Report-Only`, com a lista de onde cada coisa pode ser carregada. Com esse nome o navegador **só avisa no console (F12), sem bloquear nada**, e isso não muda sozinho.

- **Para analisar:** use o site em produção com o console aberto e procure mensagens com `Content Security Policy`. Cada uma diz o que ficou fora da lista e em qual regra. Os avisos aparecem só no navegador de quem está usando; nada é enviado ao servidor.
- **Para liberar um endereço:** acrescente-o à regra citada em `buildContentSecurityPolicy`. Toda chamada nova do navegador para outro domínio precisa entrar em `connect-src`.
- **Para passar a bloquear:** troque a chave `Content-Security-Policy-Report-Only` por `Content-Security-Policy` no `next.config.ts` (e em `tests/unit/next.config.test.ts`) e publique. Para voltar atrás, desfaça a troca.

A regra de scripts aceita `'unsafe-inline'` porque o Next embute em cada página um script que muda a cada build. Ela recusa scripts de outros domínios e `eval`, mas não um script escrito direto no HTML; dispensar essa exceção exigiria gerar todas as páginas no servidor a cada acesso.

## Banco de dados

`infra/database.ts` exporta:

- `query(queryObject)`: executa a consulta em uma conexão do pool. Erros são encapsulados em `ServiceError`.
- `transaction(callback)`: usa uma conexão do pool, inicia uma transação com `BEGIN`, executa o callback, confirma com `COMMIT` ou desfaz com `ROLLBACK` em caso de erro e devolve a conexão ao pool. Erros que já possuem `statusCode` são repassados; falhas do banco são encapsuladas em `ServiceError`.
- `getNewClient()`: retorna um cliente conectado, fora do pool; quem chama deve executar `client.end()`. É utilizado pelo migrador.

O pool tem até 5 conexões por processo e fecha as ociosas depois de 5 segundos; na Vercel, `attachDatabasePool` as fecha antes de a função ser suspensa. Consultas que recebem valores externos devem utilizar parâmetros (`$1`, `$2` etc.).

### Configuração

| Ambiente               | Origem                                                                                |
| ---------------------- | ------------------------------------------------------------------------------------- |
| `development` e `test` | `POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_USER`, `POSTGRES_DB`, `POSTGRES_PASSWORD` |
| Demais ambientes       | `DATABASE_URL`, com `sslmode=verify-full`                                             |

## Esquema e migrations

As migrations são executadas por `node-pg-migrate`, ficam em `infra/migrations` e têm seu histórico na tabela `pgmigrations`. O endpoint `GET /api/v1/migrations` usa `dryRun`; `POST` aplica as pendentes. No deploy da Vercel, a pasta de migrations e o `package.json` são incluídos no pacote serverless por `next.config.ts`.

A lista completa de migrations está em [development.md](development.md#migrations).

| Tabela                                                                | Campos relevantes                                                                                                                                                                             |
| --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `users`                                                               | `id`, `username`, `email`, `password`, `name`, `position`, `features` (avulsas), `role_id`, `banned_at`, `timeout_until`, `profile_photo_url`, `profile_photo_public_id`, `deleted_at`, datas |
| `sessions`                                                            | `id`, `token` (resumo SHA-256), `user_id`, `expires_at`, datas                                                                                                                                |
| `features`                                                            | `id`, `name`, `label`, `group_name`, `description`, `is_self_removable`, `is_privileged`, `is_visible`, `deleted_at`, datas                                                                   |
| `roles`                                                               | `id`, `name` (único entre os ativos), `description`, `features`, `level`, `can_edit_same_level`, `deleted_at`, datas                                                                          |
| `user_activation_tokens`                                              | `id`, `user_id`, `expires_at`, `used_at`, datas                                                                                                                                               |
| `user_password_reset_tokens`                                          | `id`, `user_id`, `expires_at`, `used_at`, datas                                                                                                                                               |
| `user_email_change_tokens`                                            | `id`, `user_id`, `new_email`, `expires_at`, `created_at`                                                                                                                                      |
| `rate_limits`                                                         | `key`, `hits`, `expires_at` (limite de tentativas)                                                                                                                                            |
| `login_codes`                                                         | `user_id`, `id`, `code_hash`, `attempts`, `expires_at` (uma linha por usuário)                                                                                                                |
| `user_ban_events`                                                     | Snapshots do usuário, responsável, ação (`ban`/`unban`) e datas do evento                                                                                                                     |
| `positions`                                                           | `id`, `name`, `deleted_at`, datas                                                                                                                                                             |
| `assessed_values`                                                     | `id`, `year`, `decree`, valores por setor (`sector_1`…`sector_17`) e por tipo/padrão construtivo, limpeza, lixo e rural, `deleted_at`, datas                                                  |
| `real_estate_properties`                                              | `id`, `year`, `physical_property_id`, `physical_registration`, `ctm`, endereço, áreas, `construction_type`, `ideal_fraction`, `points`, `annual`, `deleted_at`, datas                         |
| `real_estate_property_imports` e `real_estate_property_import_chunks` | Importação em lotes: dono, totais, status, validade e os registros de cada lote                                                                                                               |
| `certificates`                                                        | `id`, `user_id`, `protocol_number`, `protocol_year`, requerente, imóvel, valores, `issuer_name`, `issuer_position`, `validity_days`, `is_updated`, `deleted_at`, datas                        |
| `pocket_sets`, `pocket_cards`                                         | Catálogo do Pokémon TCG Pocket (coleções e cartas) lido do PocketDecks                                                                                                                        |
| `user_pocket_cards`                                                   | Cartas obtidas por usuário (`user_id`, `card_id`, `collected_at`)                                                                                                                             |
| `characters`                                                          | Fichas de Tormenta20 salvas: `id`, `user_id`, `name`, `schema_version`, `content`, `deleted_at`, datas                                                                                        |
| `usage_daily_counts`, `character_daily_counts`                        | Contadores por dia: `day`, `kind`, `slug`, `total` e `day`, `total`                                                                                                                           |
| `markitdown_monthly_usage`                                            | `month`, `bytes_used`, `files_count` (cota do conversor para Markdown)                                                                                                                        |
| `pgmigrations`                                                        | Histórico gerenciado pelo `node-pg-migrate`                                                                                                                                                   |

Os identificadores são UUID (exceto os códigos de `pocket_sets` e `pocket_cards`, que vêm do PocketDecks, e as tabelas de contagem, que usam o dia, o mês ou a chave). Toda relação tem chave estrangeira, com as exceções explicadas nos [padrões](standards.md#toda-relação-tem-chave-estrangeira). Exclusões lógicas usam `deleted_at`. `username` tem até 30 caracteres, `email` até 254, `password` armazena hash de 60 caracteres, `sessions.token` aceita até 96, mas guarda os 64 do SHA-256. As migrations exportam `down = false`; não use rollback. Nunca altere uma migration já aplicada; crie outra.

## E-mail, ativação e recuperação de senha

`infra/email.ts` cria um transporter Nodemailer a partir de `EMAIL_SMTP_HOST`, `EMAIL_SMTP_PORT`, `EMAIL_SMTP_USER` e `EMAIL_SMTP_PASSWORD`. Em produção, `secure` é habilitado. Falhas de envio são encapsuladas em `ServiceError`, com o erro original em `cause`.

No desenvolvimento, o Docker Compose inicia Mailcatcher: SMTP na porta `1025` e interface web na porta `1080`. `models/activation.ts` gera tokens de 15 minutos, envia o link de ativação e marca o token como usado após a ativação. `models/password-reset.ts` usa o mesmo transporte para a recuperação de senha, com tokens de 30 minutos (ver [authentication.md](authentication.md#recuperação-de-senha)). `models/login-code.ts` envia o código de acesso (10 minutos) e `models/email-change.ts`, o link de troca de e-mail (30 minutos).

A origem do link é definida por `infra/webserver.ts`: localhost em desenvolvimento/teste, URL de preview da Vercel em preview e domínio de produção definido no código.

## Tratamento de erros

O controller serializa erros com `name`, `message`, `action` e `status_code`.

| Classe                                 | HTTP | Tratamento                                                                      |
| -------------------------------------- | ---- | ------------------------------------------------------------------------------- |
| `ValidationError`                      | 400  | Devolvida ao cliente                                                            |
| `UnauthorizedError`                    | 401  | Devolvida ao cliente e limpa cookie de sessão                                   |
| `ForbiddenError`                       | 403  | Devolvida ao cliente                                                            |
| `BannedUserError`, `TimedOutUserError` | 403  | Devolvida ao cliente (conta banida ou suspensa)                                 |
| `NotFoundError`                        | 404  | Devolvida ao cliente                                                            |
| `MethodNotAllowedError`                | 405  | Devolvida com cabeçalho `Allow`                                                 |
| `ConflictError`                        | 409  | Devolvida ao cliente                                                            |
| `PayloadTooLargeError`                 | 413  | Devolvida ao cliente                                                            |
| `QuotaExceededError`                   | 429  | Devolvida ao cliente, com `Retry-After` quando houver espera                    |
| `InternalServerError`                  | 500  | Mensagem genérica                                                               |
| `ServiceError`                         | 503  | Mensagem genérica: corpo com `name: "InternalServerError"` e `status_code: 503` |
| `ConfigurationError`                   | 500  | Tratada como erro interno genérico                                              |

Erros inesperados são registrados no servidor; detalhes internos não devem ser expostos ao cliente.
