# API

Guia dos endpoints implementados. O contrato formal está em [openapi.yaml](openapi.yaml), que cobre todos os endpoints deste guia.

## Convenções

- **Prefixo:** `/api/v1`.
- **Formato:** JSON para corpos de requisição e respostas.
- **Produção:** `https://jhonatancassante.com.br`.
- **Desenvolvimento:** `http://localhost:3000`.
- **Autenticação:** cookie `session_id`, quando a operação exige uma sessão.
- **Autorização:** permissões granulares armazenadas em `users.features` e no perfil de acesso da conta (`roles.features`); estar autenticado não concede acesso automaticamente.
- **Campos:** `snake_case`.

## Resumo dos endpoints

| Método   | Caminho                                                           | Acesso                                                                                         |
| -------- | ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `GET`    | `/api/v1/status`                                                  | Público; detalhes de versão condicionados a `read:status:all`                                  |
| `GET`    | `/api/v1/status/services`                                         | Público; tempo e motivo condicionados a `read:status:all`                                      |
| `GET`    | `/api/v1/migrations`                                              | Feature `read:migration`                                                                       |
| `POST`   | `/api/v1/migrations`                                              | Feature `create:migration`                                                                     |
| `POST`   | `/api/v1/users`                                                   | Feature `create:user` (visitante padrão)                                                       |
| `GET`    | `/api/v1/users/{username}`                                        | Público; saída filtrada                                                                        |
| `GET`    | `/api/v1/admin/users?search=...`                                  | Feature `read:user:others`; sem `search`, lista todas as contas                                |
| `GET`    | `/api/v1/admin/users/{username}`                                  | Feature `read:user:others`                                                                     |
| `PATCH`  | `/api/v1/admin/users/{username}`                                  | `update:user:others`; `features` exige `update:user:features`, e `role_id`, `update:user:role` |
| `POST`   | `/api/v1/admin/users/{username}/ban`                              | Feature `update:user:status`; bane a conta                                                     |
| `DELETE` | `/api/v1/admin/users/{username}/ban`                              | Feature `update:user:status`; desbane a conta                                                  |
| `POST`   | `/api/v1/admin/users/{username}/timeout`                          | Feature `update:user:status`; aplica suspensão temporária                                      |
| `DELETE` | `/api/v1/admin/users/{username}/timeout`                          | Feature `update:user:status`; remove suspensão temporária                                      |
| `DELETE` | `/api/v1/admin/users/{username}/photo`                            | Feature `update:user:others`; remove a foto de perfil                                          |
| `GET`    | `/api/v1/admin/audit/banned`                                      | Feature `read:audit`; consulta a trilha de auditoria                                           |
| `GET`    | `/api/v1/admin/audit/migrations`                                  | Feature `read:audit`; consulta migrations aplicadas                                            |
| `PATCH`  | `/api/v1/users/{username}`                                        | Feature `update:user`; próprio usuário ou `update:user:others`                                 |
| `GET`    | `/api/v1/admin/users/positions`                                   | Feature `update:user:others`; lista os cargos para o editor de usuários                        |
| `GET`    | `/api/v1/admin/features`                                          | Uma destas: `update:user:features`, `create:role`, `update:role`                               |
| `GET`    | `/api/v1/admin/roles`                                             | Uma destas: `create:role`, `update:role`, `delete:role`, `update:user:role`                    |
| `POST`   | `/api/v1/admin/roles`                                             | Feature `create:role`                                                                          |
| `PATCH`  | `/api/v1/admin/roles/{id}`                                        | Feature `update:role`                                                                          |
| `DELETE` | `/api/v1/admin/roles/{id}`                                        | Feature `delete:role`                                                                          |
| `GET`    | `/api/v1/admin/positions`                                         | Feature `read:position`                                                                        |
| `POST`   | `/api/v1/admin/positions`                                         | Feature `create:position`                                                                      |
| `GET`    | `/api/v1/admin/positions/{id}`                                    | Feature `read:position`                                                                        |
| `PATCH`  | `/api/v1/admin/positions/{id}`                                    | Feature `update:position`                                                                      |
| `DELETE` | `/api/v1/admin/positions/{id}`                                    | Feature `delete:position`                                                                      |
| `DELETE` | `/api/v1/admin/positions/bulk`                                    | Feature `delete:position`; corpo `{ ids }`                                                     |
| `GET`    | `/api/v1/admin/assessed-values`                                   | Feature `read:assessed_value`                                                                  |
| `POST`   | `/api/v1/admin/assessed-values`                                   | Feature `create:assessed_value`                                                                |
| `GET`    | `/api/v1/admin/assessed-values/{id}`                              | Feature `read:assessed_value`                                                                  |
| `PATCH`  | `/api/v1/admin/assessed-values/{id}`                              | Feature `update:assessed_value`                                                                |
| `DELETE` | `/api/v1/admin/assessed-values/{id}`                              | Feature `delete:assessed_value`                                                                |
| `POST`   | `/api/v1/admin/assessed-values/bulk`                              | Feature `create:assessed_value`; corpo `{ records }`                                           |
| `DELETE` | `/api/v1/admin/assessed-values/bulk`                              | Feature `delete:assessed_value`; corpo `{ ids }`                                               |
| `GET`    | `/api/v1/admin/real-estate-properties`                            | Feature `read:real_estate_property`                                                            |
| `POST`   | `/api/v1/admin/real-estate-properties`                            | Feature `create:real_estate_property`                                                          |
| `GET`    | `/api/v1/admin/real-estate-properties/{id}`                       | Feature `read:real_estate_property`                                                            |
| `PATCH`  | `/api/v1/admin/real-estate-properties/{id}`                       | Feature `update:real_estate_property`                                                          |
| `DELETE` | `/api/v1/admin/real-estate-properties/{id}`                       | Feature `delete:real_estate_property`                                                          |
| `DELETE` | `/api/v1/admin/real-estate-properties/bulk`                       | Feature `delete:real_estate_property`; corpo `{ ids }`                                         |
| `POST`   | `/api/v1/admin/real-estate-properties/bulk/imports`               | Feature `create:real_estate_property`; abre uma importação em lotes                            |
| `POST`   | `/api/v1/admin/real-estate-properties/bulk/imports/{id}/chunks`   | Feature `create:real_estate_property`; envia um lote                                           |
| `POST`   | `/api/v1/admin/real-estate-properties/bulk/imports/{id}/finalize` | Feature `create:real_estate_property`; grava os lotes enviados                                 |
| `DELETE` | `/api/v1/admin/real-estate-properties/bulk/imports/{id}`          | Feature `create:real_estate_property`; cancela a importação                                    |
| `GET`    | `/api/v1/certificates`                                            | Feature `read:certificate`                                                                     |
| `POST`   | `/api/v1/certificates`                                            | Feature `create:certificate`                                                                   |
| `POST`   | `/api/v1/certificates/calculate`                                  | Feature `create:certificate`; calcula o valor venal sem gravar                                 |
| `GET`    | `/api/v1/certificates/{id}`                                       | Feature `read:certificate`                                                                     |
| `PATCH`  | `/api/v1/certificates/{id}`                                       | `update:certificate` ou `update:certificate:others`                                            |
| `DELETE` | `/api/v1/certificates/{id}`                                       | Feature `delete:certificate`                                                                   |
| `DELETE` | `/api/v1/certificates/bulk`                                       | Feature `delete:certificate`; corpo `{ ids }`                                                  |
| `GET`    | `/api/v1/entertainment/mtg-adventure`                             | Público; sorteia as cartas do Criador de Aventuras de Magic (Scryfall)                         |
| `POST`   | `/api/v1/usage/events`                                            | Público; registra o uso anônimo de uma ferramenta ou aplicação                                 |
| `GET`    | `/api/v1/markitdown/quota`                                        | Feature `create:markdown_conversion`; cota mensal do conversor de Markdown                     |
| `POST`   | `/api/v1/markitdown/tickets`                                      | Feature `create:markdown_conversion`; reserva a cota e emite o tíquete de envio                |
| `POST`   | `/api/v1/usage/characters`                                        | Público; registra uma ficha de personagem criada (sem dados pessoais)                          |
| `GET`    | `/api/v1/usage/summary`                                           | Público; números agregados exibidos na página inicial                                          |
| `GET`    | `/api/v1/admin/usage?days=30&kind=tool&slug=qr-code`              | Feature `read:usage`; detalhamento de uso por período, ferramenta e dia                        |
| `PATCH`  | `/api/v1/activations/{token_id}`                                  | Feature `read:activation_token`                                                                |
| `PATCH`  | `/api/v1/email-changes/{token_id}`                                | Público; a posse do link enviado ao novo e-mail é a autorização                                |
| `GET`    | `/api/v1/entertainment/pokemon-pocket/sets`                       | Feature `read:pocket_collection`                                                               |
| `GET`    | `/api/v1/entertainment/pokemon-pocket/sets/{set_id}/cards`        | Feature `read:pocket_collection`                                                               |
| `PATCH`  | `/api/v1/entertainment/pokemon-pocket/cards/{card_id}`            | Feature `update:pocket_collection`                                                             |
| `GET`    | `/api/v1/characters`                                              | Feature `read:character`                                                                       |
| `POST`   | `/api/v1/characters`                                              | Feature `create:character`                                                                     |
| `GET`    | `/api/v1/characters/{id}`                                         | Feature `read:character` e ser o dono                                                          |
| `PATCH`  | `/api/v1/characters/{id}`                                         | Feature `update:character` e ser o dono                                                        |
| `DELETE` | `/api/v1/characters/{id}`                                         | Feature `delete:character` e ser o dono                                                        |
| `POST`   | `/api/v1/password-resets`                                         | Feature `create:password_reset` (visitante padrão)                                             |
| `GET`    | `/api/v1/password-resets/{token_id}`                              | Feature `update:password_reset` (visitante padrão)                                             |
| `PATCH`  | `/api/v1/password-resets/{token_id}`                              | Feature `update:password_reset` (visitante padrão)                                             |
| `POST`   | `/api/v1/sessions`                                                | Feature `create:session`                                                                       |
| `DELETE` | `/api/v1/sessions`                                                | Sessão válida; encerra a sessão atual                                                          |
| `POST`   | `/api/v1/login-codes/{login_code_id}`                             | Feature `create:session`                                                                       |
| `GET`    | `/api/v1/user`                                                    | Sessão válida e feature `read:session`                                                         |

## Autorização e erros

O middleware `injectAnonymousOrUser` injeta o visitante quando não há cookie ou carrega o usuário associado a uma sessão válida; se um cookie for inválido ou expirado, a requisição termina em `401`. O middleware `injectUserOrAnonymousOnInvalidSession` é mais tolerante: em `POST /api/v1/sessions`, `DELETE /api/v1/sessions`, `POST /api/v1/login-codes/{login_code_id}`, `POST /api/v1/users`, `GET /api/v1/users/{username}`, `PATCH /api/v1/activations/{token_id}`, `PATCH /api/v1/email-changes/{token_id}`, `/api/v1/password-resets` (todas), `GET /api/v1/status`, `GET /api/v1/status/services`, `GET /api/v1/entertainment/mtg-adventure`, `POST /api/v1/usage/*` e `GET /api/v1/usage/summary`, limpa o cookie inválido e continua como visitante anônimo. Essa tolerância não transforma o logout em operação pública: `DELETE /api/v1/sessions` ainda exige uma sessão válida. O middleware `canRequest(feature)` verifica a permissão exigida pelo endpoint. A autorização de atualização também compara o identificador do usuário autenticado com o recurso solicitado.

Os erros seguem o formato:

```json
{
  "name": "ForbiddenError",
  "message": "Você não possui permissão para executar esta ação.",
  "action": "Verifique se o seu usuário possui a feature \"read:migration\".",
  "status_code": 403
}
```

| Código | Erro                    | Significado                                                                                                                                                                   |
| ------ | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `400`  | `ValidationError`       | JSON malformado, dados inválidos ou valor único já usado (usuário, e-mail, cargo, perfil de acesso ou ano)                                                                    |
| `401`  | `UnauthorizedError`     | Credenciais inválidas ou sessão inválida/expirada                                                                                                                             |
| `403`  | `ForbiddenError`        | Feature necessária não concedida                                                                                                                                              |
| `403`  | `BannedUserError`       | Conta banida                                                                                                                                                                  |
| `403`  | `TimedOutUserError`     | Conta suspensa temporariamente                                                                                                                                                |
| `409`  | `ConflictError`         | Operação incompatível com o estado atual: migrations em execução, imóvel anual já cadastrado, importação que exige confirmação, limite de personagens ou último administrador |
| `404`  | `NotFoundError`         | Registro, usuário ou token não encontrado, expirado ou já utilizado                                                                                                           |
| `405`  | `MethodNotAllowedError` | Método não aceito; a resposta informa `Allow`                                                                                                                                 |
| `413`  | `PayloadTooLargeError`  | Corpo da requisição acima de 3 MB                                                                                                                                             |
| `429`  | `QuotaExceededError`    | Limite de tentativas ou cota atingida; veja `Retry-After`                                                                                                                     |
| `500`  | `InternalServerError`   | Falha inesperada; detalhes ficam no log                                                                                                                                       |
| `503`  | `InternalServerError`   | Banco, e-mail ou PocketDecks (sem catálogo salvo) indisponível; mesmo corpo do `500`, com `status_code: 503`                                                                  |

O controller limpa o cookie `session_id` em qualquer resposta `401`. O cookie inválido ou expirado é tolerado e removido nas rotas do middleware tolerante, listadas acima; nelas, a requisição continua como visitante anônimo. Nas demais rotas, um cookie inválido pode resultar em `401`. Em particular, `DELETE /api/v1/sessions` continua exigindo uma sessão válida, mesmo que use o middleware tolerante antes de executar o handler. As respostas que definem ou removem o cookie também usam `Cache-Control: no-store, no-cache, max-age=0, must-revalidate`.

## `GET /api/v1/status`

Verifica a conectividade com o banco de dados. A página `/status` consulta o endpoint a cada cinco segundos.

**Resposta 200 para visitante ou usuário sem `read:status:all`:**

```json
{
  "updated_at": "2026-11-16T13:06:00.000Z",
  "dependencies": {
    "database": {
      "max_connections": 100,
      "opened_connections": 1
    }
  }
}
```

Com `read:status:all`, a resposta inclui também `dependencies.database.version`. A rota é pública. Se a requisição trouxer um cookie `session_id` inválido ou expirado, a API o remove e continua como visitante anônimo. Se a consulta ao banco falhar, a API responde `503`.

## `GET /api/v1/status/services`

Verifica os serviços externos que o servidor usa: e-mail (SMTP), Cloudinary, PocketDecks e Scryfall. Responde `200` mesmo com um serviço fora do ar. Cada verificação espera até cinco segundos, e o resultado, inclusive a falha, fica guardado por cinco minutos; `updated_at` diz quando ela aconteceu. Os serviços que o navegador usa direto (MarkItDown, ViaCEP e IBGE) são verificados pela própria página `/status`.

**Resposta 200 para visitante ou usuário sem `read:status:all`:**

```json
{
  "updated_at": "2026-12-30T13:06:00.000Z",
  "services": {
    "email": { "is_available": true },
    "cloudinary": { "is_available": true },
    "pocketdecks": { "is_available": true },
    "scryfall": { "is_available": false }
  }
}
```

Com `read:status:all`, cada serviço traz também `response_time_in_milliseconds` e `reason` (o motivo da falha, ou `null`). A rota é pública e trata o cookie inválido como `GET /api/v1/status`.

## `GET /api/v1/migrations`

Exige `read:migration`. Lista migrations pendentes em modo `dry-run`, sem alterar o banco. Retorna `200` e um array; array vazio significa que não há migrations pendentes.

## `POST /api/v1/migrations`

Exige `create:migration`. Aplica migrations pendentes em ordem. A execução utiliza um bloqueio consultivo no PostgreSQL para impedir que duas solicitações executem migrations simultaneamente; uma segunda solicitação recebe `409 ConflictError`.

- `201`: uma ou mais migrations foram aplicadas.
- `200`: nenhuma migration estava pendente; retorna `[]`.
- `403`: usuário não possui `create:migration`.

Em produção, a execução não ocorre automaticamente no deploy. É necessário chamar o endpoint com uma sessão que tenha a feature administrativa.

## `POST /api/v1/users`

Exige `create:user`, concedida ao visitante padrão. Recebe:

```json
{
  "username": "jhow",
  "email": "jhow@example.com",
  "password": "<senha com 16 a 64 caracteres>"
}
```

O nome de usuário deve ter de 3 a 30 caracteres e aceitar somente letras sem acento, números, hífen e sublinhado. O e-mail deve ter formato válido e até 254 caracteres. Nome de usuário e e-mail precisam ser únicos, sem diferenciar maiúsculas de minúsculas. A senha deve ter de 16 a 64 caracteres, incluir pelo menos 1 letra minúscula, 1 maiúscula, 1 número e 1 caractere especial, e não pode conter termos comuns conhecidos (`password`, `admin`, `qwerty`, `letmein` ou `welcome`). Antes de armazená-la, a senha é normalizada em NFC, processada com HMAC-SHA256 e bcrypt.

O campo opcional `name` (1 a 150 caracteres) é o nome exibido; sem ele, vale o `username`. O campo opcional `profile_photo` recebe uma imagem em Data URL. São aceitos JPEG, PNG e WebP estáticos, com até 2 MB e dimensões entre 128 e 2048 pixels por lado. A validação do conteúdo é feita também no servidor; o arquivo é enviado ao Cloudinary antes da criação da conta e removido caso a gravação falhe.

Um cadastro nunca ativado, com o link vencido, é apagado quando alguém se cadastra com o mesmo nome de usuário ou e-mail. O cadastro cria um token de ativação e envia um e-mail com o link correspondente. A resposta `201` contém apenas os campos públicos; quando há imagem, inclui também `profile_photo_url`:

```json
{
  "id": "5c5b0c0e-2f6e-4a39-9a4a-0d0d9d0a6f10",
  "username": "jhow",
  "name": "jhow",
  "created_at": "2026-11-16T13:06:00.000Z",
  "updated_at": "2026-11-16T13:06:00.000Z"
}
```

Respostas relevantes: `201` criado; `400` dados obrigatórios ausentes, username/e-mail/senha inválidos ou duplicados; `429` mais de 20 cadastros por hora no mesmo IP; `500` falha inesperada; `503` falha no banco ou no envio do e-mail.

## Administração de usuários

Os endpoints administrativos de consulta exigem uma sessão válida e a feature `read:user:others`. A edição de dados gerais exige `update:user:others`. A alteração do campo `features` exige `update:user:features`, e a do campo `role_id`, `update:user:role`; uma requisição que mistura campos exige todas as permissões correspondentes. O banimento, o desbanimento e o gerenciamento de timeout são operações separadas: exigem `update:user:status`. A autorização é sempre verificada no servidor; ocultar controles na interface não substitui essa validação.

Além da feature, **toda alteração confere o nível do perfil de acesso**: só se mexe em conta de nível menor, com a exceção da edição do mesmo nível, e ninguém dá uma feature ou um perfil que não alcança. Quem não pode recebe `403 ForbiddenError`, com o motivo em `message`. As regras completas estão em [Níveis](../authentication.md#níveis).

### `GET /api/v1/admin/users`

Lista paginada (veja [Listagens paginadas](#listagens-paginadas)) com `id`, `username`, `name`, `email`, `features` (todas as que valem para a conta), `standalone_features` (só as avulsas), `role` (`id`, `name`, `features`, `level` e `can_edit_same_level`, ou `null`), `privileged_features`, `banned_at`, `timeout_until`, `created_at` e `updated_at` (e `profile_photo_url`, quando há foto). A pesquisa procura no nome de usuário, no nome e no e-mail. Nunca inclui o hash de senha.

### `GET /api/v1/admin/users/{username}`

Consulta os dados administrativos de uma conta, incluindo e-mail, perfil de acesso e features, com os mesmos campos da listagem, mas sem expor o hash da senha.

### `PATCH /api/v1/admin/users/{username}`

Permite alterar `name`, `username`, `email`, `password`, `position` (cargo) e, com a autorização específica, `features` e `role_id` da própria conta e das de nível menor. Os campos gerais exigem `update:user:others`; `features`, `update:user:features`; `role_id`, `update:user:role`. Também aceita `profile_photo` com uma imagem em Data URL nos formatos JPEG, PNG ou WebP, estática, com até 2 MB e dimensões entre 128 e 2048 pixels por lado. A imagem é enviada ao Cloudinary com o identificador estável `{CLOUDINARY_PROFILE_PHOTOS_FOLDER}/{user_id}` e `overwrite: true`, substituindo a foto anterior e invalidando o cache. Quando a conta ainda possui uma foto legada com identificador aleatório, ela é excluída após a persistência da nova referência. A senha segue as mesmas regras de validação e hash do fluxo de edição do perfil. A lista de features é validada contra o catálogo da tabela `features`; valores desconhecidos são rejeitados com `400 ValidationError`. A lista enviada substitui integralmente as features **avulsas** (`standalone_features`), inclusive quando vazia. Ela não pode acrescentar nem retirar uma feature que o perfil de acesso já dá (`400`). `role_id` recebe o ID de um perfil de acesso ou `null` para retirá-lo; um perfil de acesso inexistente dá `400`. Campos omitidos permanecem inalterados.

A consulta retorna `403` quando falta `read:user:others`; a edição de dados gerais, quando falta `update:user:others`; a alteração de features, quando falta `update:user:features`; a do perfil de acesso, quando falta `update:user:role`. Os endpoints de banimento, desbanimento e timeout retornam `403` quando falta `update:user:status`, para a própria conta e, no timeout, para conta já banida. Todas retornam `403` quando o nível não permite. Retirar de si o último perfil de Administrador geral retorna `409`. As operações retornam `404` quando o usuário alvo não existe e `400` quando a pesquisa ou os dados enviados são inválidos.

### `DELETE /api/v1/admin/users/{username}/photo`

Remove a foto de perfil do usuário. Exige `update:user:others`. A URL e o identificador do ativo são removidos do banco; a aplicação solicita ao Cloudinary a exclusão do arquivo e a invalidação do cache. Se o Cloudinary não confirmar a exclusão, a aplicação tenta restaurar a referência no banco e retorna erro. A operação não altera os demais dados da conta.

### Banimento e desbanimento

`POST /api/v1/admin/users/{username}/ban` exige `update:user:status` e bane a conta indicada. O próprio administrador não pode banir a própria conta. A operação atualiza `users.banned_at`, expira todas as sessões existentes e registra o evento na mesma transação. Operações repetidas que não alteram o estado não criam eventos duplicados.

`DELETE /api/v1/admin/users/{username}/ban` exige a mesma feature e remove o banimento, registrando o evento de desbanimento. Sessões expiradas pelo banimento não são reativadas; o usuário precisa entrar novamente. Ambos os endpoints retornam `200` com os dados administrativos atualizados, sem hash de senha.

### Suspensão temporária

`POST /api/v1/admin/users/{username}/timeout` exige `update:user:status`. Recebe `timeout_until` como data/hora ISO 8601 futura. A operação não permite suspender a própria conta nem uma conta já banida. O prazo é armazenado em `users.timeout_until`, as sessões existentes são encerradas e o sistema bloqueia novos logins, a renovação e o uso de sessões enquanto o prazo estiver ativo. Ao atingir a data, o acesso é liberado automaticamente; por segurança, o usuário precisa iniciar uma nova sessão.

`DELETE /api/v1/admin/users/{username}/timeout` exige a mesma feature e remove a suspensão antes do prazo. Sessões encerradas não são reativadas. A suspensão temporária não altera `banned_at`; uma conta banida continua banida mesmo que a suspensão seja removida.

### `GET /api/v1/admin/audit/banned`

Exige sessão válida e `read:audit`. Lista paginada (veja [Listagens paginadas](#listagens-paginadas)) em ordem cronológica decrescente, com snapshots do usuário e do responsável pela ação quando disponíveis, data de criação da conta, data do evento e situação atual. Traz também `summary`, com os totais `bans`, `unbans` e `currently_banned`. Eventos anteriores à implantação da auditoria podem não identificar o responsável. A resposta usa `Cache-Control: no-store` e a saída é filtrada para expor somente os campos previstos. Os snapshots preservam o histórico mesmo após a exclusão da conta.

### `GET /api/v1/admin/audit/migrations`

Exige sessão válida e `read:audit`. Retorna os registros da tabela `pgmigrations` em ordem cronológica decrescente, com `id`, `name` e `run_on`. A consulta reflete o histórico registrado pelo `node-pg-migrate` no banco utilizado pela aplicação; não identifica o usuário que iniciou cada execução. A resposta usa `Cache-Control: no-store`.

## `PATCH /api/v1/activations/{token_id}`

Exige `read:activation_token`. O identificador é o UUID enviado no link por e-mail.

- O token tem validade de 15 minutos.
- Só pode ser utilizado uma vez. A ativação da conta e o consumo do token acontecem em uma única transação; com requisições simultâneas, só uma tem sucesso e as demais recebem `404`.
- Token inexistente, expirado ou já utilizado resulta em `404`.
- Token de conta que já foi ativada resulta em `403`.
- Em caso de sucesso, responde `200` com os dados do token de ativação, incluindo `used_at`.

A ativação troca a permissão inicial da conta pelo perfil de acesso **Usuário** (veja [Perfis iniciais](../authentication.md#perfis-iniciais)): sessão, dados próprios, coleção do Pokémon TCG Pocket e personagens.

## Uso do site

Rotas públicas, sem dados pessoais.

### `POST /api/v1/usage/events`

Corpo `{ kind, slug }`, com `kind` igual a `tool` ou `entertainment` e `slug` de uma ferramenta disponível (`configs/tools.ts`) ou aplicação (`configs/entertainment.ts`). Soma 1 ao contador do dia (tabela `usage_daily_counts`) e responde `201` com `{ kind, slug }`. Valores desconhecidos respondem `400`. O navegador envia no máximo um registro por ferramenta a cada sessão e não envia nada quando o "Do Not Track" está ativo.

### `POST /api/v1/usage/characters`

Sem corpo. Soma 1 ao contador do dia de fichas de personagem criadas (tabela `character_daily_counts`) e responde `201` com `{ recorded: true }`. Vale para quem tem conta e para visitantes: o navegador chama a rota ao concluir o assistente de criação, uma vez por ficha, e não envia nada com o "Do Not Track" ativo. O histórico começou com as fichas que já estavam salvas, contadas no dia em que foram criadas.

### `GET /api/v1/usage/summary`

Devolve `generated_at`, `certificates` (`current_month` e `by_month` dos últimos 6 meses), `top_usage` (`period_days` e `items` com `kind`, `slug` e `total`, no máximo 5), `users_total`, `pocket_cards_total` e `characters_total` (fichas criadas). Em produção o resultado fica em cache de memória por 5 minutos.

### `GET /api/v1/admin/usage`

Exige `read:usage`. Parâmetros opcionais: `days` (1 a 365, padrão 30) e `kind` + `slug` juntos para filtrar um item. Devolve `period_days`, `kind` e `slug` (do filtro, ou `null`), `total`, `by_item` (todas as ferramentas e aplicações, inclusive com zero, da mais para a menos usada) e `by_day` (um item por dia do período, do mais recente ao mais antigo, com `day` no formato `AAAA-MM-DD`, no fuso de São Paulo). `by_item` ignora o filtro de item; `total`, `by_day` e `usage_by_month` (acessos dos últimos 12 meses) respeitam. Também devolve `certificates` (`current_month`, `period_total` e `by_month` dos últimos 12 meses), `users` (`total` e `new_in_period`), `pocket` (`cards_total` e `users_total`, os usuários que marcaram ao menos uma carta) e `characters` (`current_month`, `period_total` e `by_month` dos últimos 12 meses), os mesmos números da página inicial com mais detalhe. Período fora de 1 a 365 ou item inexistente respondem `400`.

## Coleção do Pokémon TCG Pocket

Exige login. Os dados do catálogo vêm do PocketDecks (JSON estático no GitHub) e ficam guardados no banco; a marcação das cartas é individual de cada usuário.

### `GET /api/v1/entertainment/pokemon-pocket/sets`

Exige `read:pocket_collection`. Lista as coleções (`id`, `name`, `card_total`, `release_date`, `boosters`) com `collected_count`, a quantidade de cartas que o usuário já marcou. O catálogo é atualizado a cada 1 dia. Se o PocketDecks estiver indisponível, devolve o que já está salvo; só responde erro quando ainda não há dados.

### `GET /api/v1/entertainment/pokemon-pocket/sets/{set_id}/cards`

Exige `read:pocket_collection`. Devolve `{ set, cards }`. Cada carta traz `id` (ex.: `a1-001`), `set_id`, `local_id`, `name`, `image` (URL completa), `rarity`, `boosters`, `collected` e `collected_at`. Na primeira consulta de uma coleção (e depois a cada 1 dia), sincroniza com o PocketDecks em uma única requisição. Cartas que saíram do catálogo são removidas, menos as que alguém marcou. Coleção inexistente ou código inválido responde `404`.

### `PATCH /api/v1/entertainment/pokemon-pocket/cards/{card_id}`

Exige `update:pocket_collection`. Recebe `{ "collected": true | false }` e responde `{ id, collected, collected_at }`. Marcar uma carta já marcada mantém a data original. Carta inexistente responde `404`; `collected` que não seja booleano responde `400`.

## Personagens de Tormenta20

### `/api/v1/characters`

Personagens de Tormenta20 salvos na conta. Cada conta guarda até 10 personagens, e a exclusão é lógica. O corpo de `POST` e `PATCH` é `{ "content": <JSON da ficha> }`, o mesmo arquivo de "Exportar JSON" (`format: "tormenta20-character"` e `schemaVersion`). O servidor valida com as mesmas regras da importação (versão conhecida e ids existentes nos catálogos), recalcula `sources` e `summary`, descarta campos desconhecidos e recusa fichas acima de 1 MB (`400`).

- `GET` devolve `{ characters, limit }`. Cada item traz `id`, `name`, `schema_version`, `summary`, `created_at` e `updated_at`, sem o JSON completo.
- `POST` responde `201` com o personagem, incluindo `content`. Acima do limite, responde `409`; com mais de 30 envios por hora na mesma conta, `429`.
- `GET /{id}` devolve o personagem com `content`; `PATCH /{id}` substitui o conteúdo; `DELETE /{id}` exclui (logicamente).
- Personagem de outra conta, inexistente, excluído ou com `id` inválido responde sempre `404`, com a mesma mensagem, para não revelar quais identificadores existem.

## Recuperação de senha

### `POST /api/v1/password-resets`

Exige `create:password_reset`, concedida ao visitante padrão. Recebe `{ "email": "..." }` e, se existir uma conta ativa com esse e-mail, envia uma mensagem com o link `/login/recover/{token_id}`.

- A resposta é sempre `200` com a mesma mensagem, exista ou não a conta, para não revelar quais e-mails estão cadastrados.
- E-mail ausente, que não seja texto ou com formato inválido resulta em `400`.
- Contas não ativadas ou excluídas não recebem o e-mail.
- Um novo pedido invalida o link anterior; pedidos repetidos em menos de 1 minuto para a mesma conta são ignorados.

### `GET /api/v1/password-resets/{token_id}`

Exige `update:password_reset`. Confirma que o link é válido e devolve `expires_at`. Token inexistente, expirado ou já utilizado resulta em `404`.

### `PATCH /api/v1/password-resets/{token_id}`

Exige `update:password_reset`. Recebe `{ "password": "..." }`.

- O token vale por 30 minutos e só pode ser usado uma vez.
- A senha segue as mesmas regras do cadastro. Se for inválida, responde `400` e o link continua utilizável.
- O consumo do token, a troca da senha e o encerramento de todas as sessões da conta acontecem na mesma transação; com requisições simultâneas, só uma tem sucesso e as demais recebem `404`.
- Em caso de sucesso, responde `200` com `used_at`.

## `GET /api/v1/users/{username}`

Consulta um usuário sem diferenciar maiúsculas de minúsculas. A rota é pública, mas a resposta é filtrada: inclui `id`, `username`, `name`, `created_at` e `updated_at` (e cargo e foto, quando houver). `features` só aparece para o próprio usuário. Não inclui e-mail nem hash de senha.

Respostas: `200` encontrado; `404` usuário inexistente.

## `PATCH /api/v1/users/{username}`

Exige `update:user`. O usuário pode atualizar a própria conta; para alterar outra conta, precisa também de `update:user:others`.

O corpo deve ser um objeto JSON e aceita os campos `name`, `username`, `email`, `password`, `current_password` e `profile_photo` (Data URL de imagem JPEG, PNG ou WebP estática, até 2 MB, dimensões de 128 a 2048 pixels por lado).

Na própria conta, `email` e `password` exigem também `current_password`. São no máximo 10 trocas de e-mail ou senha a cada 15 minutos por conta (`429`). Trocar a senha encerra as outras sessões e devolve um novo cookie. O novo e-mail não é gravado na hora: a API envia um link de confirmação para ele (veja `PATCH /api/v1/email-changes/{token_id}`). A exceção é mudar só maiúsculas e minúsculas do e-mail atual, que não precisa de confirmação. Para trocar e-mail ou senha de outra conta, é preciso ter todas as features privilegiadas dela.

```json
{
  "email": "novo@example.com",
  "username": "novo-nome",
  "password": "<nova senha com 16 a 64 caracteres>",
  "current_password": "<senha atual>"
}
```

Campos protegidos ou desconhecidos (como `id`, `features` e `created_at`) fazem a requisição inteira ser rejeitada com `400 ValidationError`; eles não são ignorados. Corpos que não sejam objetos JSON também retornam `400`. Os campos não enviados permanecem inalterados. A senha, quando enviada, é novamente processada com HMAC e bcrypt. A resposta `200` usa a representação pública do usuário (com `features`, quando é a própria conta) e não expõe e-mail nem hash.

Respostas: `200` atualizado; `400` validação ou duplicidade; `401` sessão inválida; `403` permissão insuficiente; `404` usuário inexistente; `429` limite de trocas de e-mail ou senha.

## `PATCH /api/v1/email-changes/{token_id}`

Confirma a troca de e-mail pedida em `PATCH /api/v1/users/{username}`. Não exige login nem corpo: quem recebeu o link no novo endereço está autorizado. O link vale 30 minutos e serve uma vez. Responde `200` com `{ "confirmed": true }`; link inexistente, expirado ou já utilizado responde `404`; e-mail que outra conta passou a usar responde `400`.

## `POST /api/v1/sessions`

Exige `create:session`, portanto contas ainda não ativadas não podem iniciar sessão. Recebe um objeto JSON com `email` e `password`, ambos como strings não vazias:

```json
{
  "email": "jhow@example.com",
  "password": "<senha com 16 a 64 caracteres>"
}
```

Corpo ausente, `null`, array, valor primitivo, campos ausentes, vazios ou com tipo diferente de string retornam `400 ValidationError`. O e-mail é consultado após a remoção de espaços no início e no fim.

Com a senha correta, envia um código de 6 dígitos para o e-mail da conta e responde `202`, sem criar a sessão:

```json
{
  "login_code_id": "0f6c0c1e-6a0e-4d8b-9f0a-3a0f7c1b2d3e",
  "expires_at": "2026-12-26T12:10:00.000Z"
}
```

Credenciais incorretas respondem `401` com mensagem genérica; contas banidas ou suspensas respondem `403`. Dados de entrada ausentes ou com formato/tipo inválido respondem `400`. Acima do limite de tentativas, ou de 10 códigos por hora para a mesma conta, responde `429`. Se o e-mail não puder ser enviado, responde `503`. Um cookie antigo inválido ou expirado é ignorado e removido.

## `POST /api/v1/login-codes/{login_code_id}`

Exige `create:session`. Conclui o login com o código recebido por e-mail:

```json
{ "code": "012345" }
```

Com sucesso, responde `201`, cria uma sessão de 30 dias e define o cookie `session_id`:

```http
Set-Cookie: session_id=<token>; Max-Age=2592000; Path=/; HttpOnly; SameSite=Lax
```

Em produção, inclui `Secure`. O corpo inclui os dados da sessão, sem o token, que só existe no cookie `HttpOnly`. Código incorreto responde `400` e informa quantas tentativas restam, de um total de 5. Código expirado, já utilizado, substituído por outro ou sem tentativas restantes responde `404`. Conta banida ou suspensa depois do envio responde `403`.

## `DELETE /api/v1/sessions`

Encerra a sessão identificada pelo cookie `session_id`. Exige que o token corresponda a uma sessão válida.

Em caso de sucesso:

- A expiração da sessão é antecipada no banco; o registro não é apagado.
- O cookie é removido com `Max-Age=-1`.
- A resposta é `200` e inclui os dados da sessão encerrada, sem o token.

Sessão inexistente ou expirada resulta em `401`.

## `GET /api/v1/user`

Exige sessão válida e `read:session`. Retorna os dados privados do próprio usuário (`id`, `username`, `name`, `email`, `features`, `privileged_features`, `created_at`, `updated_at`), sem senha. Quando preenchidos, inclui também `position` e `profile_photo_url`.

A cada consulta, renova a sessão para mais 30 dias, reenvia o cookie e aplica cabeçalho `Cache-Control` para impedir armazenamento em cache. Sem cookie, o visitante anônimo não possui `read:session` e recebe `403`; com cookie inválido ou sessão expirada, recebe `401`.

## Administração de cadastros e certidões

Os módulos abaixo seguem o mesmo padrão: features, perfis de acesso, cargos e valores venais devolvem a lista completa (são poucos registros), imóveis e certidões são [paginados](#listagens-paginadas), `201` na criação, `200` na consulta, edição e exclusão, e **exclusão lógica** (`deleted_at`). Toda resposta passa por `authorization.filterOutput`, que não expõe `deleted_at`. Erros de validação respondem `400`, registros inexistentes `404`.

### Listagens paginadas

`GET /admin/users`, `GET /admin/audit/banned`, `GET /admin/real-estate-properties` e `GET /certificates` devolvem `{ records, total, page }`. Parâmetros, todos opcionais:

| Parâmetro           | Significado                                                                                               |
| ------------------- | --------------------------------------------------------------------------------------------------------- |
| `page`, `page_size` | Página (padrão 1) e registros por página (padrão 10, até 500)                                             |
| `search`            | Trecho a procurar, sem diferenciar maiúsculas nem acentos                                                 |
| `sort`, `direction` | Coluna e sentido (`asc` ou `desc`); coluna desconhecida dá `400`; `GET /admin/users` não aceita ordenação |

Se a página pedida não existir mais, a API devolve a última e informa qual em `page`. Imóveis e certidões trazem também `years`, os exercícios existentes. Os filtros próprios de cada lista estão no [openapi.yaml](openapi.yaml).

### Features (`/admin/features`)

Só tem `GET`: devolve as features que a administração pode dar (`is_visible = true`), com `id`, `name`, `label`, `group_name`, `description`, `is_self_removable` e `is_privileged`. É a lista usada no editor de usuários e no de perfis de acesso. O catálogo muda só por migration (veja [Mudar o catálogo](../authentication.md#mudar-o-catálogo)).

### Perfis de acesso (`/admin/roles`)

Gerencia a tabela `roles`: `name` (até 50 caracteres, único sem diferenciar maiúsculas), `description`, `features` (nomes do catálogo), `level` (número inteiro de 1 a 99) e `can_edit_same_level` (padrão `false`). No `POST`, os quatro primeiros são obrigatórios; `features` pode ser uma lista vazia.

```json
{
  "name": "Suporte",
  "description": "Atende os usuários e acompanha o uso do site.",
  "features": ["read:user:others", "read:usage"],
  "level": 10,
  "can_edit_same_level": false
}
```

`GET` devolve também `users_count`, a quantidade de contas com o perfil de acesso. `PATCH` altera só os campos enviados, e a mudança vale para todos que têm o perfil de acesso. `DELETE` retira o perfil de acesso das contas, que mantêm as features avulsas. `PATCH` e `DELETE` respondem `400` nos perfis do sistema (**Administrador geral** e **Usuário**), que só mudam por migration. `POST`, `PATCH` e `DELETE` respondem `403` para um perfil de nível igual ou maior que o de quem pede, ou com uma feature que a pessoa não tem. As regras completas estão em [Perfis de acesso](../authentication.md#perfis-de-acesso).

### Cargos (`/admin/positions`)

Cadastro de cargos usados no perfil e nas certidões (`name`, único, de 1 a 60 caracteres). Mudar o nome atualiza também os usuários que têm o cargo; as certidões já emitidas não mudam. `DELETE /admin/positions/bulk` recebe `{ "ids": [...] }` (de 1 a 500 IDs).

### Valores venais (`/admin/assessed-values`)

Valores por ano (`year`, `decree`, setores, tipo e padrão construtivo, limpeza, lixo e rural). `year` é obrigatório e único. `POST /bulk` cria de 1 a 500 registros (`{ "records": [...] }`) e `DELETE /bulk` exclui vários (`{ "ids": [...] }`).

### Imóveis (`/admin/real-estate-properties`)

Cadastro de imóveis por ano. `DELETE /bulk` exclui vários (`{ "ids": [...] }`). Para gravar vários há a **importação em lotes temporários**: `POST /bulk/imports` (`{ totalRecords, totalChunks }`, até 100.000 imóveis e 1000 lotes) abre a importação; `POST /bulk/imports/{id}/chunks` envia cada lote (`{ chunkIndex, records }`, até 1 MB por lote); `POST /bulk/imports/{id}/finalize` (`{ overwriteExisting }`) grava tudo em uma transação e responde `201` com `{ importedCount }`; `DELETE /bulk/imports/{id}` cancela. Importações expiram em 24 horas e pertencem a quem as abriu. A comparação com o banco é feita por `physical_property_id` (e por `year`, no anual): o imóvel que já existe é atualizado, o que não existe é incluído e o que não está no arquivo não muda. O cadastro atualizado (`annual: false`) é um só, sem separação por ano. Um exercício mais novo que o último lançado (`latest_exercise` da listagem: o maior ano do anual ou, se maior, o ano da maioria do atualizado) é gravado no anual e no atualizado, qualquer que seja o `annual` enviado, e substitui todo o atualizado anterior. Quando há imóveis para atualizar ou substituir, `finalize` responde `409` com as quantidades até receber `overwriteExisting: true`. No cadastro individual (`POST`), um imóvel anual já existente no mesmo ano responde `409`; no atualizado, o registro existente é atualizado.

### Certidões (`/certificates`)

`POST /certificates/calculate` calcula o valor venal (terreno e construção) para um imóvel e ano sem gravar nada, pelo cadastro atualizado (`is_updated: true`, o padrão) ou pelo lançamento anual (`false`); com `owner_rg`, aplica desconto de 50% em terrenos de até 500 m² e de 30% acima de 500 até 1000 m²; `POST /certificates` calcula e grava a certidão, guardando o emissor (`issuer_name`, `issuer_position`). A alteração exige `update:certificate` ou `update:certificate:others` e só aceita os campos de texto da certidão (requerente, finalidade, protocolo, observações e validade); os dados do imóvel e os valores calculados não mudam depois da emissão. O número e o ano do protocolo são informados juntos ou ficam os dois nulos (`400` com um só). `DELETE /certificates/bulk` recebe `{ "ids": [...] }` (de 1 a 500 IDs únicos) e responde `404` se algum não existir ou já tiver sido excluído.

### Criador de Aventuras de Magic

`GET /api/v1/entertainment/mtg-adventure` devolve `{ cards }` com as cartas sorteadas na Scryfall (ver [Adicionando entretenimento](../adding-entertainment.md)). A rota é pública e depende do serviço externo.

### Conversor de Arquivos para Markdown

As duas rotas exigem `create:markdown_conversion`. `GET /api/v1/markitdown/quota` devolve a cota mensal, o uso e as extensões aceitas. `POST /api/v1/markitdown/tickets` valida o arquivo, reserva o tamanho na cota e responde `201` com o tíquete que o navegador envia ao serviço; cota esgotada responde `429`. Veja [Adicionando ferramentas](../adding-tools.md#referência-conversor-de-arquivos-para-markdown).

## Limitações conhecidas e observações de segurança

- O limite de tentativas é por IP e, em alguns casos, por IP e e-mail ou por conta (veja [Autenticação](../authentication.md#limite-de-tentativas)); não há captcha.
- A validação de senha já exige de 16 a 64 caracteres, ao menos 1 letra minúscula, 1 maiúscula, 1 número e 1 caractere especial, além de rejeitar os termos comuns listados em `lib/shared/user-validation.ts`; não há verificação de vazamento em bases de senhas comprometidas.
- No cadastro, o e-mail é armazenado com a capitalização enviada (após `trim()`); a unicidade é verificada sem diferenciar maiúsculas de minúsculas.
- A rota de status é pública. A feature `read:status:all` controla apenas a inclusão da versão do banco e do tempo e do motivo de cada serviço.
- Dar features avulsas exige `update:user:features`, e dar um perfil de acesso, `update:user:role`; a edição de dados gerais continua exigindo `update:user:others`. Nenhuma delas alcança contas de [nível](../authentication.md#níveis) igual ou maior. As features ocultas (`is_visible = false`) não podem ser dadas; as que a conta já tem são mantidas.
- Contas banidas não conseguem iniciar sessão; sessões existentes são expiradas no banimento. O desbanimento não restaura sessões anteriores.
- `read:audit` permite consultar os eventos de banimento e desbanimento e o histórico de migrations aplicadas, sem conceder acesso às demais operações administrativas.

## Visualizar e validar o OpenAPI

Abra [Swagger Editor](https://editor.swagger.io) e cole o conteúdo de [openapi.yaml](openapi.yaml), ou use:

```bash
npx @redocly/cli lint docs/api/openapi.yaml
```
