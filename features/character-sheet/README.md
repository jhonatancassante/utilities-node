# Criador de personagens — Tormenta20

O motor utiliza como referência o livro básico Tormenta20 — Edição Jogo do Ano, versão 1.3. A versão das regras é única no código: os dados e cálculos correspondem à edição de referência vigente, sem manter catálogos paralelos ou seletor de versão.

## Organização

- `lib/rules/data/`: catálogos mecânicos usados pelo motor.
- `lib/rules/attributes.js`: compra por pontos, conversão de rolagens e modificadores raciais.
- `lib/rules/calculations.js`: cálculos derivados.
- `lib/rules/choices.js`: requisitos e validação de escolhas.
- `lib/rules/creation-validation.js`: validação do rascunho de criação do personagem.
- `lib/rules/progression-validation.js`: validação da evolução por níveis e multiclasse.

Tudo em `lib/rules/` é lógica pura (sem React e sem I/O) e depende apenas de arquivos da própria pasta.

## Exportar, importar, PDF e personagens salvos

- `lib/character-file.js`: formato JSON versionado da ficha (`format: "tormenta20-character"`, `schemaVersion`, ids estáveis dos catálogos e `sources` com o livro de cada regra). Serializa, valida e reconstrói o estado. A importação recusa versão desconhecida e id inexistente. É o mesmo conteúdo guardado no banco.
- `lib/character-pdf-model.js` e `lib/character-pdf.js`: PDF no navegador com pdf-lib, nas versões resumida (só nomes) e completa (com descrições).
- Personagens salvos (só logados): `models/character.js` e `/api/v1/characters`. Até 10 por conta, JSON de até 1 MB, exclusão lógica, acesso só do dono (outra conta recebe 404). `hooks/use-saved-characters.js` e `components/SavedCharacters` formam a lista "Meus personagens".
- `hooks/use-local-draft.js`: rascunho da ficha pronta em `localStorage`, para não perder o trabalho de visitantes ao recarregar ou ao entrar na conta.
- Ao mudar o formato de forma incompatível, aumente `SCHEMA_VERSION` e escreva a conversão das versões antigas antes de recusá-las.

## Escopo

Esta camada concentra os dados e regras de domínio necessários para criação e evolução de personagens: atributos, raças, classes, origens, divindades, perícias, habilidades e progressões, poderes, magias, equipamentos, proficiências, requisitos, escolhas condicionais e cálculos derivados.

Os catálogos de raças, classes e equipamentos não recebem descrições próprias. Regras e opções que possuam texto descritivo no livro — como poderes e magias — devem registrar suas descrições para permitir consulta contextual durante a seleção no site. As magias também devem expor, quando aplicáveis, execução, alcance, efeito, alvo, duração, resistência e custos especiais, mantendo os aprimoramentos na descrição completa. Equipamentos registram os nomes de suas habilidades, sem reproduzir os textos explicativos dessas habilidades.

## Dados descritivos

- Poderes gerais, concedidos, de origem e da Tormenta expõem `description`, separado dos dados mecânicos e pré-requisitos.
- Poderes de classe expõem `effectDescription`, preservando o nome do campo já utilizado pelo motor.
- Magias expõem `execution`, `range`, `effect`, `target`, `duration`, `resistance`, `specialCosts`, `description` e uma lista de `enhancements` com seus custos e efeitos.
- Custos especiais podem existir na magia ou em um aprimoramento específico.
- Habilidades de armas são armazenadas em `abilities` como nomes, sem textos explicativos.

As descrições são paráfrases para consulta no site e devem preservar efeitos, requisitos, condições, números e aprimoramentos, sem reproduzir literalmente o texto editorial. Os testes automatizados verificam a presença e a estrutura dos dados descritivos e dos aprimoramentos.

## Fonte e licença

Fonte normativa desta atualização: livro básico oficial **Tormenta20 — Edição Jogo do Ano, versão 1.3**, disponibilizado pela Jambô Editora em [PDF oficial](https://jamboeditora.com.br/wp-content/uploads/2024/12/Tormenta20-Edicao-Jogo-do-Ano-v1.3.pdf).

Os cinco PDFs recuperados do arquivo `Arquivos.zip` estavam identificados como versão 1.2; por isso, não são tratados como fonte normativa desta branch.

Projeto não oficial. A [Licença Aberta da Jambô](https://jamboeditora.com.br/licenca-aberta/) (v1.0, de 24/06/2026) não permite publicação em sites e aplicativos, salvo fichas com campos preenchíveis; portanto, esta ferramenta **não declara** estar publicada sob ela nem usar as marcas com permissão. O aviso exibido (`components/AboutNotice` e o rodapé do PDF) diz apenas que a ferramenta é gratuita, não oficial, que as marcas são da Jambô Editora Ltda. e que não há afiliação. Veja a situação completa e os caminhos possíveis em [docs/criador-de-personagens.md](../../docs/criador-de-personagens.md#licença-e-uso-das-marcas).

## Acessibilidade

- `hooks/use-dialog-focus.js` (na raiz do projeto) cuida do foco dos diálogos modais: foco ao abrir, Tab contido e foco devolvido ao fechar. Usado pelo `Modal` compartilhado e pelos assistentes `CreationWizard` e `LevelUpWizard`.
- Todo botão que perde o texto visível em telas pequenas precisa de `aria-label` (por exemplo, os passos do assistente).
- Cores de texto e de fundo usam os tokens de `styles/globals.css`; para botão com texto branco use `--success-solid`, e para texto de sucesso, `--success-fg`.
- Ao criar um componente com lista de escolhas ou diálogo, rode uma varredura com axe-core (WCAG 2.2 AA) nos temas claro e escuro, em 360 e 1280 px.
