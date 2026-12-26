# Autenticação, sessões e autorização

Este documento descreve o ciclo de vida de contas e sessões e o controle de acesso implementado em `models/`, `infra/controller.js` e nos endpoints de `pages/api/v1/`.

## Visão geral

O sistema separa três conceitos:

- **Cadastro:** cria uma conta ainda não ativada e envia um link por e-mail.
- **Autenticação:** valida e-mail e senha, confirma um código enviado por e-mail e cria uma sessão identificada pelo cookie `session_id`.
- **Autorização:** verifica se o usuário possui a _feature_ necessária para executar uma operação.

Estar autenticado não significa ter acesso a todas as operações. As permissões são armazenadas no campo `users.features` e avaliadas por `models/authorization.js`.

## Senhas

### Como a senha é armazenada

```text
senha informada
    │ HMAC-SHA256, com PASSWORD_PEPPER
    ▼
resumo em Base64
    │ bcrypt
    ▼
hash armazenado em users.password
```

- O `PASSWORD_PEPPER` é um segredo da aplicação, separado do banco de dados.
- O HMAC-SHA256 é aplicado antes do bcrypt; o resumo tem tamanho fixo.
- O bcrypt usa **14 rounds em produção** e **4 rounds nos demais ambientes**.
- O bcrypt gera seu próprio salt aleatório.
- A comparação repete o HMAC e verifica o resultado com bcrypt.

Gere um pepper aleatório com pelo menos 32 bytes:

```bash
openssl rand -base64 32
```

Ou com Node.js:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"
```

**Não altere o pepper depois que houver usuários cadastrados** sem um plano de migração dos hashes. Sem `PASSWORD_PEPPER`, as funções de hash e comparação lançam `ConfigurationError`; o cliente recebe o erro interno genérico (500), e a causa fica no log do servidor.

## Cadastro e ativação

### 1. Cadastro

`POST /api/v1/users` recebe:

```json
{
  "username": "jhow",
  "email": "jhow@example.com",
  "password": "<senha com 16 a 64 caracteres>"
}
```

O nome de usuário e o e-mail são verificados quanto à unicidade sem diferenciar maiúsculas de minúsculas. O e-mail também passa por validação estrutural. A senha é armazenada com HMAC e bcrypt. `name` é opcional (até 150 caracteres); sem ele, vale o nome de usuário. Um cadastro nunca ativado, com o link vencido, é apagado quando alguém se cadastra com o mesmo nome de usuário ou e-mail. Se o e-mail de ativação não puder ser enviado, a resposta é `503` e o token é invalidado.

Uma conta recém-criada recebe somente a feature:

```json
["read:activation_token"]
```

O endpoint cria um token de ativação e envia um e-mail com um link. A resposta de cadastro não inclui e-mail nem hash da senha; contém `id`, `username`, `name`, `created_at` e `updated_at` (e `profile_photo_url`, quando há foto).

### 2. Token de ativação

O token é armazenado em `user_activation_tokens` e possui:

- Identificador UUID.
- `user_id` da conta relacionada.
- `expires_at`, definido para 15 minutos após a criação.
- `used_at`, inicialmente nulo e preenchido quando utilizado.

O endpoint `PATCH /api/v1/activations/{token_id}` valida o token, ativa a conta e marca o token como utilizado. As duas alterações acontecem na mesma transação do PostgreSQL (`activation.activate()`): se qualquer passo falhar, nada é gravado e o token continua válido. Se duas requisições chegarem ao mesmo tempo com o mesmo token, só uma tem sucesso e a outra recebe `404`. Tokens inexistentes, expirados ou já utilizados não podem ser reaproveitados.

### 3. Permissões após a ativação

A ativação substitui as permissões iniciais pelas features padrão de uma conta ativa:

```json
[
  "create:session",
  "read:session",
  "update:user",
  "read:pocket_collection",
  "update:pocket_collection",
  "create:character",
  "read:character",
  "update:character",
  "delete:character"
]
```

Assim, a conta pode iniciar sessões, atualizar os próprios dados, usar a coleção do Pokémon TCG Pocket e salvar personagens. A lista fica em `ACTIVE_USER_FEATURES` (`configs/features.js`). Permissões administrativas não são concedidas automaticamente.

## Recuperação de senha

Fluxo para quem esqueceu a senha, no mesmo modelo da ativação de cadastro:

1. Em `/login/recover` a pessoa informa o e-mail. `POST /api/v1/password-resets` responde sempre com a mesma mensagem, exista ou não a conta, e só envia o e-mail para contas ativas e não excluídas. Se o envio falhar, o erro fica só no log do servidor, para não revelar que a conta existe.
2. O e-mail traz o link `/login/recover/{token_id}`. O token fica em `user_password_reset_tokens`, vale por **30 minutos** e só pode ser usado uma vez. Um novo pedido invalida o link anterior, e pedidos repetidos em menos de 1 minuto para a mesma conta são ignorados.
3. A página valida o link (`GET`) e pede a nova senha com confirmação. `PATCH /api/v1/password-resets/{token_id}` aplica as mesmas regras de senha do cadastro.
4. Em uma única transação, o token é consumido, a senha é trocada e **todas as sessões da conta são encerradas**. Se a senha for inválida, nada é gravado e o link continua utilizável.

As permissões `create:password_reset` e `update:password_reset` pertencem ao visitante padrão (como `create:user`); quem já está logado altera a senha pelo perfil e é redirecionado para lá.

## Troca de e-mail e de senha

- Na própria conta, trocar o e-mail ou a senha exige a senha atual (`current_password` em `PATCH /api/v1/users/{username}`).
- A troca de senha encerra as outras sessões da conta; a sessão que fez a troca continua ativa.
- O novo e-mail só passa a valer depois de confirmado: a pessoa recebe um link em `/perfil/confirmar-email/{token_id}` no novo endereço, válido por 30 minutos, e `PATCH /api/v1/email-changes/{token_id}` conclui a troca. Quem tem o link está autorizado; não é preciso estar logado.
- Um administrador só troca o e-mail ou a senha de outra conta se tiver todas as features privilegiadas dela (`authorization.canChangeCredentials`). Assim, ninguém assume uma conta com mais poder que a própria.

## Limite de tentativas

Contado no banco (tabela `rate_limits`) por `controller.limitRequests`. Acima do limite, a API responde `429 QuotaExceededError` com o cabeçalho `Retry-After`.

| Rota                                      | Limite por IP                                  |
| ----------------------------------------- | ---------------------------------------------- |
| `POST /sessions`                          | 50 a cada 15 minutos, e 10 para o mesmo e-mail |
| `POST /login-codes/{login_code_id}`       | 50 a cada 15 minutos                           |
| `POST /users`                             | 20 por hora                                    |
| `POST /password-resets`                   | 10 por hora                                    |
| `POST /usage/events`, `/usage/characters` | 120 por minuto, somando as duas                |
| `GET /entertainment/mtg-adventure`        | 20 por minuto                                  |

Dois limites são por conta: 10 envios do código de acesso por hora e 10 trocas de e-mail ou senha a cada 15 minutos.

## Login

O login é feito em duas etapas, obrigatórias em todo acesso: a senha e um código de 6 dígitos enviado por e-mail.

### 1. E-mail e senha

`POST /api/v1/sessions` recebe um objeto JSON com `email` e `password`, ambos como strings não vazias. Corpo ausente, `null`, array, valor primitivo, campos ausentes, vazios ou com tipo diferente de string retornam `400 ValidationError`. Espaços no início e no fim do e-mail são removidos antes da consulta.

1. `models/authentication.js` procura o usuário pelo e-mail, sem diferenciar maiúsculas de minúsculas.
2. A senha é comparada com o hash armazenado.
3. O usuário precisa possuir `create:session`; contas ainda não ativadas não recebem essa permissão.
4. `models/login-code.js` envia o código por e-mail, e a resposta `202` traz `login_code_id` e `expires_at`. Nenhuma sessão é criada nesta etapa.

Se a requisição trouxer um cookie `session_id` inválido ou expirado, o login o trata como visitante anônimo, segue para a verificação de e-mail e senha e remove o cookie antigo. Assim, ninguém precisa tentar entrar duas vezes. O mesmo comportamento de tolerância a cookies antigos vale para o código de acesso, o cadastro, a consulta pública de usuário, a ativação, a recuperação de senha, o status, o registro e o resumo de uso e o Criador de Aventuras de Magic. No status, o usuário anônimo recebe a resposta pública sem a versão do PostgreSQL.

Credenciais incorretas retornam `401 UnauthorizedError` com a mesma mensagem, independentemente de o e-mail não existir ou de a senha estar errada. Quando o e-mail não é encontrado, o fluxo executa uma comparação contra um hash descartável para aproximar o tempo de resposta.

### 2. Código de acesso

`POST /api/v1/login-codes/{login_code_id}` recebe `{ "code": "012345" }`. Com o código correto, a sessão é criada e o token é enviado **somente** no cookie `session_id` (`HttpOnly`); o corpo da resposta não inclui o token.

- O código vale por **10 minutos**, serve uma única vez e aceita no máximo **5 tentativas**.
- A tabela `login_codes` tem uma linha por usuário: pedir outro código invalida o anterior.
- O banco guarda só o HMAC-SHA256 do código com o `PASSWORD_PEPPER`.
- Trocar o e-mail ou a senha, banir ou suspender a conta cancela o código pendente.
- Sem envio de e-mail ninguém consegue entrar. Se o SMTP estiver fora do ar, a API responde `503`.

**Primeiro deploy.** Enquanto a migration `create-login-codes` não for aplicada, a tabela não existe e o login aceita só a senha (`201`, com a sessão). Sem isso, o administrador não conseguiria entrar para aplicá-la. Aplique a migration logo após o deploy.

A tela usa o componente `OtpField` (`components/OtpField`): um quadrado por dígito, mas um único `<input>`, o que mantém o comportamento normal ao digitar, apagar e colar.

## Sessões

| Item         | Implementação                                                     |
| ------------ | ----------------------------------------------------------------- |
| Token        | 48 bytes aleatórios, representados por 96 caracteres hexadecimais |
| Validade     | 30 dias                                                           |
| Persistência | Tabela `sessions`, só com o SHA-256 do token                      |
| Validação    | Resumo correspondente e `expires_at > NOW()`                      |
| Renovação    | `GET /api/v1/user` renova a validade para mais 30 dias            |
| Encerramento | `DELETE /api/v1/sessions` antecipa a expiração da sessão          |

### Cookie `session_id`

| Atributo   | Valor                        |
| ---------- | ---------------------------- |
| `Path`     | `/`                          |
| `Max-Age`  | 2.592.000 segundos (30 dias) |
| `HttpOnly` | `true`                       |
| `SameSite` | `Lax`                        |
| `Secure`   | Ativado em produção          |

As respostas que criam, renovam ou limpam o cookie também recebem:

```http
Cache-Control: no-store, no-cache, max-age=0, must-revalidate
```

### Consulta e renovação da sessão

`GET /api/v1/user` exige uma sessão válida e a feature `read:session`. Sem cookie, o visitante anônimo não possui essa feature e recebe `403`; com cookie inválido ou sessão expirada, recebe `401`. O endpoint renova a expiração no banco, reenvia o cookie e retorna os dados do próprio usuário: `id`, `username`, `name`, `email`, `features`, `privileged_features`, `created_at` e `updated_at` (e `position` e `profile_photo_url`, quando preenchidos).

### Logout

`DELETE /api/v1/sessions` procura a sessão válida associada ao cookie, antecipa sua expiração e envia um cookie `session_id` inválido com `Max-Age=-1`, removendo-o do navegador. O registro só é apagado depois, na limpeza feita no próximo login.

### Limpeza de cookie em erros 401

O tratamento central de erros limpa o cookie sempre que uma requisição termina em `UnauthorizedError`. Isso também ocorre em uma tentativa de login com credenciais inválidas: se o cliente já enviar um cookie de sessão, ele será removido na resposta.

## Autorização por features

O catálogo de features fica na tabela `features` (criado pelas migrations e editável em `/admin/features`); `models/user.js` valida contra ele as features atribuídas a uma conta e `models/authorization.js` verifica as permissões. As features principais, por grupo:

| Feature                                                                             | Finalidade                                                                                                    |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `create:user`                                                                       | Permite iniciar um cadastro                                                                                   |
| `read:user`                                                                         | Permite obter a representação pública de um usuário                                                           |
| `read:user:self`                                                                    | Seleciona a representação privada do próprio usuário em `filterOutput`; não é exigida por middleware de rota  |
| `update:user`                                                                       | Permite atualizar o próprio usuário                                                                           |
| `read:user:others`, `update:user:others`                                            | Consultar e atualizar outras contas (painel de usuários)                                                      |
| `update:user:features`                                                              | Alterar as features de uma conta                                                                              |
| `update:user:status`                                                                | Banir, desbanir e suspender contas                                                                            |
| `create:session`, `read:session`                                                    | Criar e consultar a própria sessão                                                                            |
| `read:activation_token`                                                             | Permite utilizar o fluxo de ativação                                                                          |
| `create:password_reset`, `update:password_reset`                                    | Pedir a recuperação e trocar a senha pelo link                                                                |
| `create:migration`, `read:migration`                                                | Aplicar e consultar migrations                                                                                |
| `read:status`                                                                       | Seleciona a representação do status; não restringe o endpoint público                                         |
| `read:status:all`                                                                   | Permite incluir a versão do banco na resposta de status                                                       |
| `read:usage`                                                                        | Consultar o detalhamento de uso das ferramentas e aplicações (`/admin/usage`)                                 |
| `read:audit`                                                                        | Consultar a trilha de auditoria de banimentos e as migrations aplicadas                                       |
| `create/read/update/delete:feature`                                                 | Gerenciar o catálogo de features                                                                              |
| `create/read/update/delete:position`                                                | Gerenciar cargos                                                                                              |
| `create/read/update/delete:assessed_value`                                          | Gerenciar valores venais                                                                                      |
| `create/read/update/delete:real_estate_property`                                    | Gerenciar imóveis (inclusive importação em lotes)                                                             |
| `create/read/delete:certificate`, `update:certificate`, `update:certificate:others` | Emitir, consultar, alterar (as próprias ou de outros) e excluir certidões                                     |
| `create:markdown_conversion`                                                        | Usar o Conversor de Arquivos para Markdown (`/tools/markitdown`): ver a cota mensal e pedir tíquetes de envio |
| `read:pocket_collection`, `update:pocket_collection`                                | Ver a coleção do Pokémon TCG Pocket e marcar cartas                                                           |
| `create/read/update/delete:character`                                               | Salvar, listar, abrir, alterar e excluir os próprios personagens de Tormenta20 (até 10 por conta)             |

### Perfis iniciais

| Situação                            | Features                                                                                                                |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Visitante sem cookie                | `create:session`, `create:user`, `read:activation_token`, `create:password_reset`, `update:password_reset`              |
| Conta cadastrada, ainda não ativada | `read:activation_token`                                                                                                 |
| Conta ativada                       | `create:session`, `read:session`, `update:user`, `read/update:pocket_collection`, `create/read/update/delete:character` |
| Conta privilegiada                  | Features adicionais atribuídas explicitamente                                                                           |

As features da conta ativada ficam em `ACTIVE_USER_FEATURES` (`configs/features.js`). Ao incluir uma feature ali, crie também uma migration que a conceda a quem já está ativado (veja `grant-default-features-to-active-users`). As features desse arquivo não podem ser renomeadas nem excluídas em `/admin/features`: sem elas, ninguém mais entra.

A lista de features de um usuário pode ser alterada pelo model `user.setFeatures` ou ampliada por `user.addFeatures`. A concessão de permissões é feita no painel administrativo (`PATCH /admin/users/{username}` com `update:user:features`) ou por migration. Os endpoints de `/admin/features` gerenciam o catálogo e exigem features próprias; nenhum deles é público.

### Regras de acesso por endpoint

| Endpoint                                                                                         | Regra                                                                                                               |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| `GET /status`                                                                                    | Público; a versão do banco só aparece com `read:status:all`                                                         |
| `POST /admin/users/{username}/ban`                                                               | Exige `update:user:status`; bane outra conta                                                                        |
| `DELETE /admin/users/{username}/ban`                                                             | Exige `update:user:status`; desbane outra conta                                                                     |
| `POST`, `DELETE /admin/users/{username}/timeout`                                                 | Exige `update:user:status`; suspende e libera outra conta                                                           |
| `GET /admin/users/{username}/timeout`                                                            | Exige `read:user:others`; verifica se a conta pode ser suspensa                                                     |
| `GET /admin/users`, `GET /admin/users/{username}`                                                | Exige `read:user:others`                                                                                            |
| `PATCH /admin/users/{username}`                                                                  | Exige `update:user:others` (dados) e/ou `update:user:features` (features)                                           |
| `DELETE /admin/users/{username}/photo`, `GET /admin/users/positions`                             | Exige `update:user:others`                                                                                          |
| `/admin/features`, `/admin/positions`, `/admin/assessed-values`, `/admin/real-estate-properties` | Exigem a feature `create`, `read`, `update` ou `delete` correspondente ao método (ver [guia da API](api/README.md)) |
| `/certificates`                                                                                  | Exige `read`, `create` ou `delete:certificate`; alteração exige `update:certificate` ou `update:certificate:others` |
| `/entertainment/pokemon-pocket/*`                                                                | Exige `read:pocket_collection` (consulta) ou `update:pocket_collection` (marcar cartas)                             |
| `/characters`, `/characters/{id}`                                                                | Exigem `create`, `read`, `update` ou `delete:character`; só o dono acessa (outra conta recebe `404`)                |
| `GET /admin/usage`                                                                               | Exige `read:usage`                                                                                                  |
| `GET /admin/audit/banned`, `GET /admin/audit/migrations`                                         | Exige `read:audit`                                                                                                  |
| `POST /users`                                                                                    | Exige `create:user`; disponível ao visitante padrão                                                                 |
| `GET /users/{username}`                                                                          | Público; retorna somente a representação pública                                                                    |
| `PATCH /users/{username}`                                                                        | Exige `update:user`; o model também verifica se é o próprio usuário ou se há `update:user:others`                   |
| `PATCH /activations/{token_id}`                                                                  | Exige `read:activation_token`; o token precisa estar válido e não utilizado                                         |
| `POST /password-resets`                                                                          | Exige `create:password_reset`; disponível ao visitante padrão                                                       |
| `GET/PATCH /password-resets/{id}`                                                                | Exige `update:password_reset`; disponível ao visitante padrão; o token precisa estar válido                         |
| `PATCH /email-changes/{token_id}`                                                                | Público; a posse do link é a autorização                                                                            |
| `POST /sessions`                                                                                 | Exige `create:session`                                                                                              |
| `POST /login-codes/{login_code_id}`                                                              | Exige `create:session`                                                                                              |
| `DELETE /sessions`                                                                               | Exige sessão válida na prática; encerra a sessão identificada pelo cookie                                           |
| `GET /user`                                                                                      | Exige `read:session`                                                                                                |
| `GET /migrations`                                                                                | Exige `read:migration`                                                                                              |
| `POST /migrations`                                                                               | Exige `create:migration`                                                                                            |
| `/markitdown/quota`, `/markitdown/tickets`                                                       | Exige `create:markdown_conversion`                                                                                  |
| `/usage/events`, `/usage/characters`, `/usage/summary`                                           | Público                                                                                                             |
| `GET /entertainment/mtg-adventure`                                                               | Público                                                                                                             |

A autorização de saída também é centralizada em `authorization.filterOutput`. Ela define quais campos podem ser devolvidos para cada tipo de recurso. A representação pública de usuário não inclui e-mail ou hash da senha; a representação privada do próprio usuário inclui o e-mail, mas não a senha.

## Banimento de contas

O campo `users.banned_at` registra quando a conta foi banida. Um administrador com `update:user:status` pode banir outra conta, mas não a própria, nem a do último administrador com todas as permissões protegidas (`409`). A operação expira todas as sessões existentes e registra o evento em `user_ban_events` dentro da mesma transação.

Uma conta banida não consegue iniciar sessão. A criação e a renovação de sessões também verificam o estado de banimento, e sessões existentes deixam de ser válidas. A tentativa de login com senha correta retorna `403 BannedUserError`; credenciais incorretas continuam recebendo a resposta genérica de autenticação.

O desbanimento remove `banned_at` e registra o evento, mas não reativa sessões anteriores. O usuário precisa autenticar-se novamente. Operações repetidas que não alteram o estado não geram eventos duplicados. A auditoria preserva snapshots mesmo após a exclusão da conta; eventos anteriores à implantação podem não identificar o responsável. A consulta exige `read:audit` e não é armazenável em cache.

## Suspensão temporária

O campo `users.timeout_until` guarda o fim da suspensão. Aplicá-la exige `update:user:status` e uma data futura, encerra as sessões e bloqueia login, renovação e uso de sessões até o prazo, com `403 TimedOutUserError`. Não vale para a própria conta, para uma conta banida nem para o último administrador com todas as permissões protegidas. No fim do prazo o acesso volta sozinho, com novo login.

## Cuidados e limitações conhecidas

- As senhas devem ter de 16 a 64 caracteres, com pelo menos 1 letra minúscula, 1 maiúscula, 1 número e 1 caractere especial. Termos comuns conhecidos também são rejeitados.
- Corpo ausente, `null` ou sem os campos obrigatórios retorna `400 ValidationError` no login, no cadastro e na atualização de usuário.
- O e-mail é armazenado com a capitalização enviada (após `trim()`); a unicidade é verificada sem diferenciar maiúsculas de minúsculas.
- Cookie `session_id` inválido ou expirado é tolerado nas rotas listadas em [E-mail e senha](#1-e-mail-e-senha), onde a requisição segue como visitante anônimo e o cookie é removido. Nas demais rotas, um cookie inválido resulta em `401`; o logout (`DELETE /api/v1/sessions`) também exige sessão válida.
- O controller limpa o cookie `session_id` em qualquer resposta `401`, inclusive em um login com credenciais inválidas: quem já está logado e erra a senha ao tentar entrar de novo perde o cookie no navegador (a sessão continua válida no banco, mas deixa de ser enviada).
- Um JSON sintaticamente inválido pode ser rejeitado pelo parser de corpo do Next.js antes de chegar ao controller; nesse caso, a resposta `400` pode não seguir o envelope JSON padronizado da API.
- A cada novo login, as sessões da conta vencidas há mais de 30 dias são apagadas (inclui as encerradas por logout, cuja expiração é antecipada em 1 ano). Sessões de quem não volta a entrar permanecem no banco.

Consulte também o [guia da API](api/README.md) para exemplos de requisições e respostas.
