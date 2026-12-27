# Padrões do projeto

As regras que todo código deste projeto segue. Se algo novo não segue, é o código novo que muda. Para criar uma ferramenta ou aplicação, veja também [Adicionando ferramentas](adicionando-ferramentas.md) e [Adicionando entretenimento](adicionando-entretenimento.md).

1. [Toda página e toda API termina em `index.js`](#1-toda-página-e-toda-api-termina-em-indexjs)
2. [Toda resposta da API passa pelo filtro](#2-toda-resposta-da-api-passa-pelo-filtro)
3. [Testes](#3-testes)
4. [Segredos](#4-segredos)
5. [Dependências](#5-dependências)
6. [Permissões](#6-permissões)
7. [Banco de dados](#7-banco-de-dados)
8. [Erros](#8-erros)
9. [Telas e textos](#9-telas-e-textos)
10. [Commits, Pull Requests e documentação](#10-commits-pull-requests-e-documentação)

## 1. Toda página e toda API termina em `index.js`

O caminho do endereço vira pasta, e o código fica em um `index.js` dentro dela:

| Endereço                   | Certo                                    | Errado                             |
| -------------------------- | ---------------------------------------- | ---------------------------------- |
| `/tools/qr-code`           | `pages/tools/qr-code/index.js`           | `pages/tools/qr-code.js`           |
| `/api/v1/users`            | `pages/api/v1/users/index.js`            | `pages/api/v1/users.js`            |
| `/api/v1/users/{username}` | `pages/api/v1/users/[username]/index.js` | `pages/api/v1/users/[username].js` |

As únicas exceções são `pages/_app.js` e `pages/_document.js`, que o Next.js exige com esse nome. `tests/unit/pages.test.js` falha se aparecer outra. Componentes de `components/` seguem a mesma forma: `components/<Nome>/index.js`. O que é só de uma ferramenta fica em `features/<slug>/`.

## 2. Toda resposta da API passa pelo filtro

Nenhuma rota devolve o que veio do banco direto. A saída passa por `authorization.filterOutput`, mesmo quando hoje devolve todos os campos. Assim, um campo sensível criado depois no banco não sai na resposta por engano:

```js
async function getHandler(request, response) {
  const userTryingToGet = request.context.user;
  const userFound = await user.findOneById(userTryingToGet.id);

  const secureOutputValues = authorization.filterOutput(
    userTryingToGet,
    "read:user:self",
    userFound,
  );

  return response.status(200).json(secureOutputValues);
}
```

- **Nomes fixos:** quem chama é `userTryingTo` mais o verbo (`userTryingToGet`, `userTryingToList`, `userTryingToCreate`, `userTryingToUpdate`, `userTryingToDelete`), e o resultado é `secureOutputValues`. `tests/unit/pages.test.js` falha se uma rota fugir disso.
- **Onde ficam os campos:** em `models/authorization.js`, como uma lista em `OUTPUT_FIELDS` ou, quando há regra de dono ou objeto aninhado, um `if` em `filterOutput`.
- **O nome da saída** segue o formato das features (`ação:recurso`), mas só escolhe os campos. Quem libera a rota é o `controller.canRequest`.
- **Listagem paginada:** passe o retorno inteiro do model. O filtro trata `records` e os demais campos da página.
- Um nome sem regra devolve `undefined`, e a resposta sai vazia.

A rota só cuida de HTTP: lê a requisição, chama o model e responde. Regra de negócio e consulta ao banco ficam em `models/`.

## 3. Testes

Toda regra nova ou corrigida chega com o seu teste. Os testes espelham as pastas do código original.

### Integração

Um arquivo por método (`get.test.js`, `post.test.js`, `patch.test.js`, `delete.test.js`), na pasta que espelha a rota: `pages/api/v1/users/[username]/index.js` é testado em `tests/integration/api/v1/users/[username]/patch.test.js`.

| Nível               | O que diz            | Exemplo                                                             |
| ------------------- | -------------------- | ------------------------------------------------------------------- |
| Primeiro `describe` | O método e a rota    | `"PATCH /api/v1/users/[username]"`                                  |
| Segundo `describe`  | Quem está chamando   | `"Usuário anônimo"`, `"Usuário padrão"` ou `"Usuário privilegiado"` |
| `test`              | O que é feito e como | `"Alterando um usuário"`, `"Com nome de usuário inexistente"`       |

```js
import orchestrator from "tests/orchestrator.js";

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
- Crie usuários, sessões e permissões pelo [orchestrator](desenvolvimento.md#orchestrator).
- **A exceção é `tests/integration/_use-cases/`:** cada arquivo é um fluxo completo, e cada `test` é um passo que depende do anterior (cadastrar, receber o e-mail, ativar, entrar).
- `tests/integration/models/`, `infra/` (com `migrations/`) e `lib/server/` guardam o que depende do banco ou do servidor de e-mail e não é exercitado por uma rota só. Usam os nomes dos testes unitários.

### Unitário

Sem banco e sem rede. `models/authorization.js` é testado em `tests/unit/models/authorization.test.js`.

| Nível               | O que diz                                        | Exemplo                                   |
| ------------------- | ------------------------------------------------ | ----------------------------------------- |
| Primeiro `describe` | O arquivo testado                                | `"models/authorization.js"`               |
| Segundo `describe`  | A função (para classe ou dado, o nome do export) | `".can()"`, `"ValidationError"`           |
| `test`              | A situação                                       | `"Sem usuário"`, `"Usuário sem features"` |

```js
import authorization from "@/models/authorization.js";
import { InternalServerError } from "@/infra/errors.js";

describe("models/authorization.js", () => {
  describe(".can()", () => {
    test("Sem usuário", () => {
      expect(() => authorization.can()).toThrow(InternalServerError);
    });

    test("Usuário sem features", () => {
      const createdUser = {
        username: "UserWithoutFeatures",
      };

      expect(() => authorization.can(createdUser)).toThrow(InternalServerError);
    });
  });
});
```

### O que testar

- Cálculo, filtro, permissão, validação e o que muda no banco. Não teste dado fixo: "Paladino não pode seguir Megalokk" é uma regra; "o paladino vem com Golpe Divino" é só uma cópia do catálogo.
- Não leia o código-fonte de um arquivo para testar o texto dele; para isso existem o ESLint e o build. As exceções são `tests/unit/pages.test.js` (seções 1 e 2), `tests/unit/styles/globals.test.js` (contraste e uso das cores) e `tests/unit/configs/` (registro de uso das ferramentas e aplicações).

## 4. Segredos

- Nenhum segredo real no repositório, nem em exemplo, comentário ou histórico. Os reais ficam no `.env.development`, que o Git ignora, e nas variáveis da Vercel.
- Uma variável nova entra no `.env.example`, sem valor real.
- **Segredos de exemplo** (senhas, tokens, chaves), nos testes ou na documentação, ficam quebrados com `+`, para o GitGuardian e o Gitleaks não os confundirem com um de verdade:

```js
const segredo = "isso-" + "e-um-segredo" + "d3" + "_" + "3xempl0" + "@_";
```

- Vazou um segredo real? Apagar o texto não resolve: troque a credencial no serviço.

## 5. Dependências

- **Versões travadas, sem `^` nem `~`:** `"next": "16.5.3"`, nunca `"next": "^16.5.3"`. Ao instalar, use `--save-exact`:

```bash
npm install --save-exact nome-do-pacote
```

- Antes de instalar, veja se o Node.js, o navegador, o Next.js ou algo de `lib/` já resolve.
- `package.json` e `package-lock.json` vão no mesmo commit.
- Para atualizar, use `npm run deps:update` e siga [Atualização de dependências](desenvolvimento.md#atualização-de-dependências).
- As actions do GitHub são fixadas pelo SHA do commit, com a versão em comentário.

## 6. Permissões

- Uma feature tem o formato `ação:recurso`, em inglês e no singular: `create:certificate`, `read:certificate`, `update:certificate`, `delete:certificate`.
- A rota é protegida por `controller.canRequest`. **Esconder o botão na tela não protege nada.**
- O catálogo de features fica no banco e só muda por migration. Features que ninguém precisa dar ou tirar ficam ocultas (`is_visible: false`).
- Quem edita precisa ver: uma seção do painel lista em `requiredFeatures` tudo o que dá acesso a ela, sem exigir uma `read:*` separada só para abrir a tela.
- O site nunca fica sem um Administrador geral ativo. [Como funciona](autenticacao.md#perfis-do-sistema).

## 7. Banco de dados

- **A exclusão é lógica:** grava `deleted_at`, e as consultas filtram `deleted_at IS NULL`. Só o que é temporário sai de verdade: sessões e códigos vencidos, limites de tentativas, cadastros nunca ativados e o que uma importação substitui.
- Consultas sempre com parâmetros (`$1`), nunca com texto concatenado.
- Tabelas e colunas em inglês e `snake_case`; datas em `timestamptz`, em UTC.
- **Toda migration termina com `export const down = false;`.** Não existe desfazer: para reverter algo, crie uma migration nova que faça o contrário.

```js
export const up = (pgm) => {
  pgm.addColumns("certificates", { color: { type: "varchar(20)" } });
};

export const down = false;
```

- Migration já aplicada não se altera nem se renomeia: crie outra. Os nomes em português que já existem ficam como estão. Todas as regras estão em [Migrations](desenvolvimento.md#migrations).

## 8. Erros

- Lance as classes de `infra/errors.js`; o controller responde no formato padrão, sem `try/catch` na rota.
- `message` diz o que aconteceu e `action` diz o que a pessoa pode fazer, em português e sem detalhe técnico.
- A lista de classes e status está em [Tratamento de erros](arquitetura.md#tratamento-de-erros).

## 9. Telas e textos

- Reaproveite `components/` antes de criar: `Button`, `Modal`, `StatusMessage`, `DataTable`.
- Cores, raios e sombras vêm das variáveis de `styles/globals.css`, para funcionar no tema claro e no escuro.
- **O que apaga ou bloqueia pede confirmação**, com `StatusMessage` do tipo `confirmation`. O texto diz o que vai acontecer, e o botão diz a ação ("Banir", "Excluir certidão"), não "OK".
- Funciona no celular, só com o teclado e com leitor de tela: todo campo tem rótulo, e botão só com ícone tem `aria-label`.
- Textos em português, diretos. Código (variáveis, funções, tabelas) em inglês. Na tela, use "suspensão", não "timeout".
- Comentário no código só para o motivo que o código não mostra.

## 10. Commits, Pull Requests e documentação

- Commits no padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/), em português: `feat: adiciona o cadastro de fornecedores`. Um commit por mudança.
- **Um Pull Request por assunto, com vários commits**, em vez de vários Pull Requests de um commit só. A descrição explica o conjunto.
- A documentação muda no mesmo Pull Request: a [API](api/README.md), o [openapi.yaml](api/openapi.yaml) e o guia do assunto.
- Antes de enviar, rode:

```bash
npm run lint:prettier:check
npm run lint:eslint:check
npm test
npm run build
```
