# Adicionando uma nova área de entretenimento

A área de entretenimento é independente do catálogo de ferramentas de trabalho. Ela mantém suas próprias rotas e seu próprio registro, sem alterar os endereços existentes em `/tools`.

## Estrutura

```text
configs/entertainment.ts
app/entertainment/page.tsx
app/entertainment/<slug>/page.tsx     título e descrição
app/entertainment/<slug>/client.tsx   tela, com "use client"
features/<slug>/components/
features/<slug>/lib/
tests/unit/features/<slug>/
```

O registro em `configs/entertainment.ts` alimenta o submenu do cabeçalho e o catálogo em `/entertainment`. Identificadores, diretórios e URLs permanecem em inglês; os textos apresentados às pessoas usuárias ficam em português.

As aplicações de entretenimento são públicas por padrão. Não devem exigir login nem adicionar permissões administrativas sem uma necessidade específica. Quando uma aplicação precisar de login, informe `requiredFeature` no registro: ela só aparece no menu e no catálogo para quem tem a feature, e a página deve usar `useAccessGate` com `featureCheck` (ver `app/entertainment/pokemon-pocket/client.tsx`).

## Criador de Aventuras de Magic

A aplicação `/entertainment/mtg-adventure-creator` utiliza a API pública da Scryfall para selecionar cinco cartas, nesta ordem:

1. O problema: criatura ou encantamento.
2. O cenário: terreno não básico.
3. A solução: artefato ou feitiço (sorcery).
4. O ajudante: criatura.
5. O antagonista: criatura.

A busca prioriza impressões em português (`lang:pt`) e utiliza uma impressão em inglês apenas quando não existe resultado em português para o filtro daquele papel. A mesma carta Oracle não é repetida na aventura.

As requisições são realizadas pelo endpoint público interno `/api/v1/entertainment/mtg-adventure`, que consulta a Scryfall no servidor. A miniatura usa a imagem `thumb` da Scryfall e a ampliação usa `grid`; se uma delas não vier, a outra é usada no lugar.

Consulte a [documentação da API da Scryfall](https://scryfall.com/docs/api) antes de ampliar o uso da integração.

> Para entrar no painel de uso da página inicial, a página de cada aplicação deve chamar `useUsageTracking("entertainment", "<slug>")` (de `hooks/use-usage-tracking.ts`); o `slug` precisa ser o mesmo de `configs/entertainment.ts`. Em páginas com controle de acesso, passe `{ enabled: access.state === "allowed" }`.

## Coleção do Pokémon TCG Pocket

A aplicação `/entertainment/pokemon-pocket` rastreia as cartas obtidas no Pokémon TCG Pocket. Exige login e a feature `read:pocket_collection`; marcar e desmarcar cartas exige também `update:pocket_collection`. Sem a segunda, a tela fica em modo somente leitura.

**Dados.** O catálogo (coleções, cartas, raridade e pacotes) vem do repositório [PocketDecks/pokemon-tcg-pocket-cards](https://github.com/PocketDecks/pokemon-tcg-pocket-cards), que publica arquivos JSON estáticos. Eles são lidos em tempo de execução em `raw.githubusercontent.com` (nada é copiado para o projeto) e guardados no banco para a tela não depender do GitHub a cada visita. Os nomes das cartas estão em inglês. As imagens também são carregadas direto do repositório, pelo navegador.

- `pocket_sets` e `pocket_cards`: catálogo, atualizado a cada 1 dia.
- `user_pocket_cards`: cartas obtidas por usuário (`user_id`, `card_id`, `collected_at`).
- As marcações somem junto com a conta. Ao sincronizar, cartas que saíram do catálogo são apagadas, menos as que alguém marcou: a chave estrangeira impede apagá-las.

**Sincronização.** As coleções vêm de `data/v5/expansions.min.json` e as cartas de cada coleção de `data/v5/{id}/{id}.collection.min.json`: uma requisição por coleção, já com raridade e pacote. A listagem de cartas (`GET .../sets/{set_id}/cards`) sincroniza a coleção na primeira consulta e, depois, a cada 1 dia. Se o PocketDecks não responder em 5 segundos, valem os dados já salvos; só há erro quando ainda não há nada salvo. Cartas `Shared(...)` valem para todos os pacotes da coleção. Os dados do PocketDecks (v5) usam a licença AGPL-3.0-or-later.

**Tela.** Coleções em seções (mais recentes primeiro), com filtro de coleção, raridade e situação (todas, que tenho, que faltam) e pesquisa por nome ou código (sem diferenciar acentos). Cada carta mostra o código (`A1-001`, em que `A1` é a coleção; no banco o código fica em minúsculas), a raridade e os pacotes em que pode ser encontrada; sem pacote específico (`Shared`), vale todos os pacotes da coleção. A tela sempre abre com a marcação **bloqueada**: as cartas aparecem coloridas, com um sinal de confirmação nas obtidas, e clicar amplia a carta. No botão "Marcação bloqueada/liberada", quem tem `update:pocket_collection` libera a marcação: as obtidas ficam em preto e branco e clicar marca ou desmarca. Cada coleção pode ser recolhida pelo botão de seta no cabeçalho (ou clicando nele), escondendo só as cartas e mantendo código, nome, pacotes e progresso; o botão "Recolher todas"/"Expandir todas", acima da primeira coleção, faz isso com todas de uma vez. O estado de recolhido não é guardado. Acima das coleções há um **resumo** (obtidas, faltantes e total, mais o progresso por raridade; calculado a partir das cartas já carregadas e restrito à coleção escolhida no filtro). Dentro de cada coleção aparece o progresso por pacote (cartas sem pacote específico contam em todos) e o botão "Ver as N que faltam", que aplica o filtro daquela coleção com a situação "Que faltam". Os cálculos ficam em `features/pokemon-pocket/lib/stats.ts`. Ao rolar a página, aparece no canto inferior direito o botão redondo `ScrollToTopButton` (`components/ScrollToTopButton`), que volta ao topo e pode ser reutilizado em outras páginas.

**Progresso da coleção.** Como no jogo, a coleção está completa quando a pessoa tem todas as cartas de `◊` a `◊◊◊◊`. As de outras raridades são extras: aparecem na barra, cada raridade com a sua cor (`--rarity-1` a `--rarity-7`), e no texto ("+14 extras"), mas não entram na porcentagem. Coleção sem nenhuma carta de `◊`, como as promocionais, conta todas as cartas. A conta fica em `getSetProgress`, em `features/pokemon-pocket/lib/stats.ts`.

Imagens: o campo `image` já é a URL completa do `.webp` (367x512). As raridades são símbolos (`◊` a `◊◊◊◊`, `☆` a `☆☆☆`, `✹` e `✹✹` para as shiny, `Crown Rare`, `Promo`). A origem usa `☆` também nas shiny e as distingue pelo campo `shiny`; a troca do símbolo é feita ao sincronizar.

Pacotes: coleção com pacote sem nome (`Booster`) e coleções promocionais ficam com um pacote só, com o nome da coleção.

## Criador de Personagens

A aplicação `/entertainment/character-sheet` cria e evolui fichas de Tormenta20. É pública; só salvar na conta exige login. O uso está no [guia do criador de personagens](character-creator.md) e o código, no [README da feature](../features/character-sheet/README.md).
