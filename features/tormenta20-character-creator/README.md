# Criador de personagens — Tormenta20

O motor utiliza como referência o livro básico Tormenta20 — Edição Jogo do Ano, versão 1.2. A versão das regras é única no código: quando o projeto migrar para uma edição posterior, os dados e cálculos serão atualizados no mesmo local, sem manter catálogos paralelos ou seletor de versão.

## Organização

- `lib/rules-engine/data/`: catálogos mecânicos usados pelo motor.
- `lib/rules-engine/attributes.js`: compra por pontos, conversão de rolagens e modificadores raciais.
- `lib/rules-engine/calculations.js`: cálculos derivados.
- `lib/rules-engine/choices.js`: requisitos e validação de escolhas.

## Escopo da PR1

Esta PR deve concentrar a camada de domínio necessária para criação e evolução de personagens: atributos, raças, classes, origens, divindades, perícias, habilidades e progressões, poderes, magias, equipamentos, proficiências, requisitos, escolhas condicionais e cálculos derivados. A interface, persistência e PDF ficam para as PRs seguintes.

Os dados devem registrar apenas nomes, valores mecânicos, identificadores e requisitos necessários à ficha. Não reproduzir descrições, texto narrativo, ilustrações ou identidade visual do livro.

## Fonte e licença

Fonte: Tormenta20 — Edição Jogo do Ano, versão 1.2, nos cinco arquivos de referência fornecidos para o projeto.

Projeto não oficial sujeito à Licença Aberta da Jambô: https://jamboeditora.com.br/licenca-aberta/. A implementação final deverá cumprir as exigências de identificação, selo e avisos aplicáveis antes da publicação.
