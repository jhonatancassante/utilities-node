# Documentação

Índice da documentação técnica do **utilities-node**. Para conhecer o projeto e iniciar o ambiente local, comece pelo [README principal](../README.md).

| Documento                                                             | Conteúdo                                                                                                                    |
| --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| [Guia de desenvolvimento](desenvolvimento.md)                         | Ambiente local, variáveis, scripts, migrations, testes, hooks, CI e solução de problemas                                    |
| [Padrões do projeto](padroes.md)                                      | As regras que todo código segue: `index.js`, filtro de saída, testes, segredos, dependências, migrations e commits          |
| [Arquitetura](arquitetura.md)                                         | Organização do código, camadas, banco de dados, migrations, autorização e erros                                             |
| [Autenticação, sessões e autorização](autenticacao.md)                | Senhas, ativação, recuperação de senha, login em dois fatores, sessões, limite de tentativas, _features_ e perfis de acesso |
| [Guia da API](api/README.md)                                          | Endpoints, regras de acesso, payloads, códigos HTTP e limitações conhecidas                                                 |
| [Especificação OpenAPI](api/openapi.yaml)                             | Contrato formal da API no padrão OpenAPI 3.1                                                                                |
| [Adicionando ferramentas](adicionando-ferramentas.md)                 | Estrutura, registro, rotas, componentes e testes das ferramentas da interface                                               |
| [Adicionando entretenimento](adicionando-entretenimento.md)           | Registro, rotas e acesso das aplicações de entretenimento (Magic, Pokémon TCG Pocket e Tormenta20)                          |
| [Criador de personagens](criador-de-personagens.md)                   | Uso, regras de uso, acessibilidade, verificação final e situação de licença da ficha de Tormenta20                          |
| [Motor da ficha de Tormenta20](../features/character-sheet/README.md) | Organização, livros incluídos e limitações do código do criador de personagens                                              |
| [Serviço MarkItDown](../services/markitdown/README.md)                | Serviço Python do Conversor de Arquivos para Markdown: rotas, variáveis e publicação                                        |

## Como manter esta documentação

A documentação deve acompanhar o comportamento efetivamente implementado, não o planejamento futuro.

- Alterou ou criou um endpoint? Atualize o [guia da API](api/README.md) e o [openapi.yaml](api/openapi.yaml) no mesmo Pull Request.
- Mudou autenticação, autorização, sessões, cookies ou ativação? Atualize [autenticacao.md](autenticacao.md) e os trechos correspondentes da documentação da API.
- Mudou scripts, dependências, variáveis, serviços locais ou workflows? Atualize o [README principal](../README.md) e [desenvolvimento.md](desenvolvimento.md).
- Mudou a organização de camadas, banco, migrations ou tratamento de erros? Atualize [arquitetura.md](arquitetura.md).
- Criou uma migration? Registre-a na seção de migrations de [desenvolvimento.md](desenvolvimento.md) e revise o esquema descrito em [arquitetura.md](arquitetura.md).
- Combinou uma regra nova para o código? Registre-a em [padroes.md](padroes.md).
- Uma funcionalidade ainda não está implementada? Identifique-a explicitamente como pendência; não a descreva como comportamento atual.

Antes de concluir uma alteração documental, confira os endpoints e os testes de integração correspondentes. Exemplos de JSON, status HTTP, permissões e nomes de variáveis devem refletir o código atual.
