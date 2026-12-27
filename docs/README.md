# Documentação

Índice da documentação técnica do **utilities-node**. Para conhecer o projeto e iniciar o ambiente local, comece pelo [README principal](../README.md).

| Documento                                                             | Conteúdo                                                                                                                    |
| --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| [Guia de desenvolvimento](development.md)                             | Ambiente local, variáveis, scripts, migrations, testes, hooks, CI e solução de problemas                                    |
| [Padrões do projeto](standards.md)                                    | As regras que todo código segue: rotas, models, consultas, SQL, tabelas, testes, imports, erros, commits e idioma           |
| [Arquitetura](architecture.md)                                        | Organização do código, camadas, banco de dados, migrations, autorização e erros                                             |
| [Autenticação, sessões e autorização](authentication.md)              | Senhas, ativação, recuperação de senha, login em dois fatores, sessões, limite de tentativas, _features_ e perfis de acesso |
| [Guia da API](api/README.md)                                          | Endpoints, regras de acesso, payloads, códigos HTTP e limitações conhecidas                                                 |
| [Especificação OpenAPI](api/openapi.yaml)                             | Contrato formal da API no padrão OpenAPI 3.1                                                                                |
| [Adicionando ferramentas](adding-tools.md)                            | Estrutura, registro, rotas, componentes e testes das ferramentas da interface                                               |
| [Adicionando entretenimento](adding-entertainment.md)                 | Registro, rotas e acesso das aplicações de entretenimento (Magic, Pokémon TCG Pocket e Tormenta20)                          |
| [Criador de personagens](character-creator.md)                        | Uso, regras de uso, acessibilidade, verificação final e situação de licença da ficha de Tormenta20                          |
| [Motor da ficha de Tormenta20](../features/character-sheet/README.md) | Organização, livros incluídos e limitações do código do criador de personagens                                              |
| [Serviço MarkItDown](../services/markitdown/README.md)                | Serviço Python do Conversor de Arquivos para Markdown: rotas, variáveis e publicação                                        |

## Como manter esta documentação

A documentação deve acompanhar o comportamento efetivamente implementado, não o planejamento futuro.

- Alterou ou criou um endpoint? Atualize o [guia da API](api/README.md) e o [openapi.yaml](api/openapi.yaml) no mesmo Pull Request.
- Mudou autenticação, autorização, sessões, cookies ou ativação? Atualize [authentication.md](authentication.md) e os trechos correspondentes da documentação da API.
- Mudou scripts, dependências, variáveis, serviços locais ou workflows? Atualize o [README principal](../README.md) e [development.md](development.md).
- Mudou a organização de camadas, banco, migrations ou tratamento de erros? Atualize [architecture.md](architecture.md).
- Criou uma migration? Registre-a na seção de migrations de [development.md](development.md) e revise o esquema descrito em [architecture.md](architecture.md).
- Combinou uma regra nova para o código? Registre-a em [standards.md](standards.md).
- Uma funcionalidade ainda não está implementada? Identifique-a explicitamente como pendência; não a descreva como comportamento atual.

Antes de concluir uma alteração documental, confira os endpoints e os testes de integração correspondentes. Exemplos de JSON, status HTTP, permissões e nomes de variáveis devem refletir o código atual.
