# Motor de regras — Tormenta20 v1.2

Este diretório contém a base inicial do criador de personagens para Tormenta20 — Edição Jogo do Ano, usando exclusivamente a versão 1.2 como referência.

## Organização

- `lib/rules-engine/data/v1.2/`: catálogos estruturados e versionados.
- `lib/rules-engine/attributes.js`: compra por pontos, conversão de rolagens e modificadores raciais.
- `lib/rules-engine/calculations.js`: PV, PM, Defesa e bônus de perícias.
- `lib/rules-engine/choices.js`: avaliação declarativa de requisitos e validação de escolhas.
- `lib/rules-engine/rulesets.js`: seleção explícita da versão das regras.

## Escopo desta primeira etapa

O motor cobre a base numérica de atributos, modificadores raciais, estatísticas iniciais e progressivas das classes, perícias, requisitos genéricos e uma amostra inicial de poderes gerais para demonstrar validações encadeadas. A lista de origens e os catálogos de raça/classe não reproduzem descrições narrativas do livro.

As habilidades completas de cada raça e classe, a lista integral de poderes, magias, equipamentos e benefícios detalhados de origem serão incorporados nas etapas de criação e evolução, sempre com validação contra o livro v1.2. Não se deve interpretar a presença de um item no catálogo como catálogo completo.

## Referências de regra

Referências de página correspondem à paginação impressa no livro v1.2:

- Atributos e compra por pontos: p. 17.
- Modificadores de atributos das raças: p. 18.
- Classes, características e progressão: pp. 38–82.
- Origens: pp. 89–98.
- Defesa, PV, PM e deslocamento: pp. 105–106.
- Perícias e bônus de treinamento: pp. 113–114.
- Poderes gerais e pré-requisitos: pp. 124–127.

## Licença e conteúdo

Este projeto é um criador não oficial de fichas. Os dados armazenados aqui se limitam a nomes, valores mecânicos, identificadores e requisitos; não reproduzem descrições, textos de ambientação, ilustrações, símbolos ou elementos gráficos do livro.

Aplicam-se as condições da Licença Aberta da Jambô: https://jamboeditora.com.br/licenca-aberta/. A ficha/PDF final deverá incluir a identificação e o selo exigidos pela licença, além do aviso de conteúdo gerado por IA quando aplicável. O uso da licença deve ser revisado antes da publicação da funcionalidade.
