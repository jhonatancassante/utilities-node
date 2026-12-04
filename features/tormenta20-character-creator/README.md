# Criador de personagens — Tormenta20

O motor utiliza como referência o livro básico Tormenta20 — Edição Jogo do Ano, versão 1.3. A versão das regras é única no código: os dados e cálculos correspondem à edição de referência vigente, sem manter catálogos paralelos ou seletor de versão.

## Organização

- `lib/rules-engine/data/`: catálogos mecânicos usados pelo motor.
- `lib/rules-engine/attributes.js`: compra por pontos, conversão de rolagens e modificadores raciais.
- `lib/rules-engine/calculations.js`: cálculos derivados.
- `lib/rules-engine/choices.js`: requisitos e validação de escolhas.

## Escopo

Esta camada concentra os dados e regras de domínio necessários para criação e evolução de personagens: atributos, raças, classes, origens, divindades, perícias, habilidades e progressões, poderes, magias, equipamentos, proficiências, requisitos, escolhas condicionais e cálculos derivados.

Os catálogos de raças, classes e equipamentos não recebem descrições próprias. Regras e opções que possuam texto descritivo no livro — como poderes e magias — devem registrar suas descrições para permitir consulta contextual durante a seleção no site. As magias também devem expor, quando aplicáveis, execução, alcance, efeito, alvo, duração, resistência e custos especiais, mantendo os aprimoramentos na descrição completa. Equipamentos registram os nomes de suas habilidades, sem reproduzir os textos explicativos dessas habilidades.

## Dados descritivos

- Poderes gerais, concedidos, de origem e da Tormenta expõem `description`, separado dos dados mecânicos e pré-requisitos.
- Poderes de classe expõem `effectDescription`, preservando o nome do campo já utilizado pelo motor.
- Magias expõem `execution`, `range`, `effect`, `target`, `duration`, `resistance`, `specialCosts`, `description` e uma lista de `enhancements` com seus custos e efeitos.
- Custos especiais podem existir na magia ou em um aprimoramento específico.
- Habilidades de armas são armazenadas em `abilities` como nomes, sem textos explicativos.

Os dados descritivos foram conferidos por comparação direta com os PDFs da versão 1.3. As descrições são paráfrases fiéis para consulta no site, preservando efeitos, requisitos, condições, números e aprimoramentos, sem reproduzir literalmente o texto editorial.

## Fonte e licença

Fonte normativa desta atualização: Tormenta20 — Edição Jogo do Ano, versão 1.3, nos cinco arquivos PDF contidos em `Arquivos 1.3.zip`, fornecido para esta tarefa.

Projeto não oficial sujeito à Licença Aberta da Jambô: https://jamboeditora.com.br/licenca-aberta/. A implementação final deverá cumprir as exigências de identificação, selo e avisos aplicáveis antes da publicação.
