# Criador de personagens — Tormenta20

O motor utiliza como referência o livro básico Tormenta20 — Edição Jogo do Ano, versão 1.3. A versão das regras é única no código: os dados e cálculos correspondem à edição de referência vigente, sem manter catálogos paralelos ou seletor de versão.

## Organização

- `lib/rules/data/`: catálogos mecânicos usados pelo motor.
- `lib/rules/attributes.ts`: compra por pontos, conversão de rolagens e modificadores raciais.
- `lib/rules/calculations.ts`: cálculos derivados.
- `lib/rules/choices.ts`: requisitos e validação de escolhas.
- `lib/rules/attacks.ts` e `lib/rules/dice.ts`: teste de ataque, dano, crítico e rolagem de fórmulas (`2d6+3`).
- `lib/rules/spellcasting.ts`: custo, limite de PM, CD e testes para lançar magias.
- `lib/rules/creation-validation.ts`: validação do rascunho de criação do personagem.
- `lib/rules/progression-validation.ts`: validação da evolução por níveis e multiclasse.

Tudo em `lib/rules/` é lógica pura (sem React e sem I/O) e depende apenas de arquivos da própria pasta.

## Passo a passo da criação

- `lib/creation-steps.ts` lista as etapas e os campos (`fields`) que cada uma mostra. Etapa sem nada a escolher some do passo a passo: origem (raça ou idade sem origem), escolhas da raça e, no 1º nível, parceiros e montaria (só aparece para quem tem ou recebe algum, ver `hasPartners`).
- **Ordem das etapas:** a origem vem antes das perícias porque a lista dela é a mais curta. O que os poderes da origem costumam exigir vem antes dela: a perícia obrigatória da classe (Luta ou Pontaria) junto da classe, e as escolhas da raça que mudam atributos (`RACE_ATTRIBUTE_CHOICES`, bônus flexíveis e raças abertas) na etapa Atributos.
- Toda validação devolve as pendências com o campo que as causou (`{ field, message }`, com `createIssues` em `lib/rules/issues.ts`). É o campo, e não o texto, que decide a etapa e onde o erro aparece. O mesmo texto fica no resumo da etapa e junto do campo.
- **Pendência nova:** use `report("campo", "mensagem")`, inclua o campo em `CREATION_STEPS` e mostre o erro na tela com `getFieldErrors("campo")`. Campo que não está em nenhuma etapa só aparece na revisão; o teste `creation-steps.test.ts` falha se sobrar algum.
- O caminho e a linhagem do arcanista, as escolas de magia, o protótipo e o melhor amigo são escolhidos junto com a classe. `withCreationFeatureChoices` leva essas escolhas ao 1º nível da evolução.

## Rolagens e ferramentas de mesa

Na ficha pronta, o botão com o ícone de dados rola os testes. A ficha não guarda os resultados, só os PV, os PM e os efeitos ligados (`draft.vitals`) e a experiência (`draft.experience`). O PDF continua com os totais.

As janelas calculam tudo o que a ficha sabe. O que depende da cena (flanquear, gastar PM) vira uma chave, que só aparece para quem tem a habilidade e já mostra o bônus e o custo. Os campos de digitar ficam fechados em "Ajustar à mão" (`components/ManualAdjustments`).

- **PV e PM** (`components/VitalsCard` e `lib/vitals.ts`): a ficha guarda quanto foi **perdido**, não o atual. Por isso uma ficha antiga abre inteira e subir de nível aumenta o atual junto com o total. Os temporários são gastos primeiro (p. 106). Com 0 PV ou menos o personagem sangra, e morre com –10 ou metade negativa do total, o que for mais baixo (p. 236). "Desfazer" volta as mudanças feitas desde que a ficha abriu.
- **Campos de ajuste** (`components/AdjustmentField`): `-5` desconta, `+3` soma e `20` troca o valor.
- **Experiência:** fica no cabeçalho e vale no mínimo a do nível (`buildSheetView`). Por isso subir de nível não grava nada nela, e desistir no meio volta ao número de antes. Com o bastante para o próximo nível, a ficha avisa e o botão "Subir de nível" muda de cor; sem o bastante, ele pede confirmação, mas não bloqueia. O "Desfazer" vale para ela também.
- **Descanso** (`components/RestDialog` e `lib/rules/rest.ts`): condição, comida e cuidados. O que muda o descanso sempre (raça, poder, origem) entra sozinho; o que depende da noite é uma chave de `restRules`.
- **Gasto de PM:** as janelas recebem um `ManaPool`. Rolar um ataque, lançar uma magia ou ligar uma habilidade num teste desconta os PM, e a janela diz quanto falta quando não dá.
- **Efeitos ativos:** habilidade com `lasts: true` (as de ataque em `activeAttackRules`, as demais em `data/lasting-effects.ts`) fica no cartão de ataques, é paga ao ligar e vale até ser desligada ou até o descanso. Ela pode mudar ataque, dano, Defesa, perícias e atributos e dar pontos temporários; o que a ficha não soma, como redução de dano, vai em `note`.
- **Novo turno** (`startTurn`): cobra 1 PM de cada efeito `sustained` (p. 227), aplica a cura por turno (Aura de Cura, Cura Acelerada) e encerra os `oneTurn`, como Baluarte. Sem PM, o sustentado acaba.
- **Atributos e perícias** (`components/RollDialog`): 1d20 mais o valor da ficha e as habilidades de `getTestBoosts`. Um 20 no dado é sempre sucesso e um 1 é sempre falha (p. 221). Perícia que exige treinamento fica sem rolagem para quem não é treinado.
- **Ataques** (`components/AttacksCard` e `components/AttackDialog`): armas do inventário, escudo, arma natural e ataque desarmado. Um botão rola o ataque e o dano, com o crítico. `lib/rules/attacks.ts` faz a conta e `lib/rules/data/attack-effects.ts` lista as habilidades: `passiveAttackRules` valem sempre e `activeAttackRules` são as chaves. No crítico só os dados da arma são multiplicados (p. 230).
- **Magias** (`components/SpellDialog`): custo, limite, CD e dados já com esotéricos, itens mágicos, linhagens e poderes (`lib/rules/data/spell-effects.ts`). Um botão rola os testes que a magia pede (armadura, foco, concentração, Usurpar) e, se passar, os dados.
- **Ferramentas de mesa** (`components/TableTools`): Forma Selvagem (só para quem tem o poder), fabricar item (só para quem é treinado em um Ofício que fabrica algo) e desafio divino (só para deuses menores). Sem nenhuma, o cartão não aparece.
- **Fabricar item** (`components/CraftDialog` e `lib/crafting.ts`): lista só o que os Ofícios do personagem fazem (p. 121), com a penalidade por falta de instrumentos. Melhorias e materiais especiais mostram preço, CD e tempo para todos, mas a rolagem exige Fabricar Item Superior ou outra habilidade de `SUPERIOR_ABILITIES` (p. 166). Consumíveis podem sair em mais de uma unidade com –5 (`getCraftQuantity`): duas, ou até cinco nos pratos especiais (p. 162).

Item, poder ou habilidade nova que mexa num ataque ou numa magia entra como uma linha nessas duas tabelas.

### Limitações conhecidas (rolagens)

- A ficha não acompanha munição nem condições.
- Bônus que crescem por acerto (Sanguinário, Estudar o Adversário), as poses do Henshin, Força da Natureza e as magias lançadas em si não entram sozinhos: use "Ajustar à mão".
- Constituição aumentada por um efeito não muda os PV.
- Só o Ataque Especial deixa gastar menos PM. As outras habilidades usam sempre o máximo do nível.
- Só entram efeitos com número. Os que dependem de interpretação ficam na descrição do poder.
- Os dados de uma magia saem do texto dela (`getSpellRolls` e `parseSpellEnhancement`).
- Tiro de Abate também dobra os dados da Marca da Presa no crítico; isso não entra sozinho.
- O preço de alguns materiais fica com o mestre e não entra no custo de fabricar.

## Exportar, importar, PDF e personagens salvos

- `lib/character-file.ts`: formato JSON versionado da ficha (`format: "tormenta20-character"`, `schemaVersion`, ids estáveis dos catálogos e `sources` com o livro de cada regra). Serializa, valida e reconstrói o estado. A importação recusa versão desconhecida, id inexistente e escolha em formato errado (`DRAFT_CHECKS`): um texto no lugar de uma lista faria a tela parar. É o mesmo conteúdo guardado no banco.
- `lib/character-pdf-model.ts` e `lib/character-pdf.ts`: PDF no navegador com pdf-lib, nas versões resumida (só nomes) e completa (com descrições). A página 1 traz a experiência (acima de Tamanho), o equipamento, os parceiros e montarias e, logo depois, Carga e Dinheiro; a versão completa detalha os parceiros nas páginas seguintes. Parceiros e montarias também aparecem na ficha em tela, em abas próprias abaixo do card de Defesa/Poderes/Magias/Equipamento (`buildPartnerGroups`).
- Personagens salvos (só logados): `models/character.ts` e `/api/v1/characters`. Até 10 por conta, JSON de até 1 MB, exclusão lógica, acesso só do dono (outra conta recebe 404). `hooks/use-saved-characters.ts` e `components/SavedCharacters` formam a lista "Meus personagens".
- Numa ficha já salva na conta, mudar só os PV, os PM, os efeitos, a experiência, o equipamento e o dinheiro salva sozinho depois de 2 segundos (`differsOnlyInTableState`, em `components/CharacterCreator`). Qualquer outra mudança, e as feitas no passo a passo, esperam o "Salvar alterações".
- **Itens carregados** (`components/CarriedItems`): a mesma lista serve à criação e à aba Equipamento da ficha pronta, onde "Adicionar ou remover itens" a abre em uma janela.
- **Campos que escolhem um item**: a descrição de cada opção vem de `toItemOption` (preço, espaços, dano e crítico, Defesa e penalidade) e a dos materiais especiais, de `getMaterialOptions`, com o preço da peça que os recebe.
- **Dinheiro**: o campo da aba Equipamento grava em `initialMoneyState` com `adjusted`. Assim, subir de nível não o troca pelo valor da Tabela 3-1.
- `hooks/use-local-draft.ts`: rascunho da ficha pronta em `localStorage`, para não perder o trabalho de visitantes ao recarregar ou ao entrar na conta.
- Ao mudar o formato de forma incompatível, aumente `SCHEMA_VERSION` e escreva a conversão das versões antigas antes de recusá-las.

## Escopo

Esta camada concentra os dados e regras de domínio necessários para criação e evolução de personagens: atributos, raças, classes, origens, divindades, perícias, habilidades e progressões, poderes, magias, equipamentos, proficiências, requisitos, escolhas condicionais e cálculos derivados.

Os catálogos de raças, classes, origens e divindades guardam só regras; a apresentação curta de cada opção fica em `lib/rules/data/choice-descriptions.ts` (ver "Guia de escolhas"). Equipamentos não recebem descrições próprias. Regras e opções que possuam texto descritivo no livro — como poderes e magias — devem registrar suas descrições para permitir consulta contextual durante a seleção no site. As magias também devem expor, quando aplicáveis, execução, alcance, efeito, alvo, duração, resistência e custos especiais, mantendo os aprimoramentos na descrição completa. Equipamentos registram os nomes de suas habilidades, sem reproduzir os textos explicativos dessas habilidades.

## Dados descritivos

- Poderes gerais, concedidos, de origem e da Tormenta expõem `description`, separado dos dados mecânicos e pré-requisitos.
- Poderes de classe expõem `effectDescription`, preservando o nome do campo já utilizado pelo motor.
- Magias expõem `execution`, `range`, `effect`, `target`, `duration`, `resistance`, `specialCosts`, `description` e uma lista de `enhancements` com seus custos e efeitos.
- Custos especiais podem existir na magia ou em um aprimoramento específico.
- Habilidades de armas são armazenadas em `abilities` como nomes, sem textos explicativos.

As descrições são paráfrases para consulta no site e devem preservar efeitos, requisitos, condições, números e aprimoramentos, sem reproduzir literalmente o texto editorial. Os testes automatizados verificam a presença e a estrutura dos dados descritivos e dos aprimoramentos.

### Guia de escolhas

Na criação, as listas de raça, classe, origem e divindade ajudam a comparar antes de escolher. Cada opção mostra um resumo e uma descrição curta; o "?" abre o guia completo (`components/ChoiceGuideModal`), que também permite escolher ali mesmo.

- `lib/choice-guide.ts` monta o guia a partir dos catálogos: atributos, tamanho, deslocamento, habilidades e desvantagens da raça; PV, PM, perícias, proficiências e habilidades por nível da classe; benefícios e poderes da origem; obrigações, restrições e poderes concedidos da divindade.
- `lib/rules/data/choice-descriptions.ts` traz os textos próprios. `raceDrawbacks` marca as habilidades que são desvantagem (`true`) ou o porém de uma habilidade vantajosa (texto).
- `components/PowerChoiceList` exibe o guia de qualquer opção que tenha a chave `guide`.

Raça, classe, origem ou divindade nova precisa de descrição (deus menor usa `beliefs`): o teste `choice-guide.test.ts` falha se faltar.

## Livros e suplementos

Cada livro é uma _fonte_ (`lib/rules/data/sources.ts`): o Livro Base e os suplementos. Todo item de catálogo (raça, arma, armadura, item, material, magia…) leva `source` e `sourcePage`; entrada sem `source` conta como Livro Base.

- Dados de suplemento ficam em `lib/rules/data/books/<id-do-livro>/` e são mesclados aos catálogos base (`races.ts`, `items.ts`, `armors.ts`, `special-materials.ts`, `item-improvements.ts`, `spells/index.ts`), sem alterar as entradas do Livro Base.
- Livros incluídos: **Ameaças de Arton** (`ameacas-de-arton`): 28 raças, 16 armas, 4 armaduras, 44 itens, 8 materiais especiais, 2 melhorias e 7 magias.
- **Atlas de Arton** (`atlas-de-arton`): as 66 origens regionais do apêndice (pp. 470–479). O livro não traz outras regras de jogo.
- **Deuses de Arton** (`deuses-de-arton`): devoção, poderes concedidos e demais regras divinas (veja "Deuses de Arton" abaixo).
- **Heróis de Arton** (`herois-de-arton`): raças, classes, distinções, equipamentos e regras opcionais (veja "Heróis de Arton" abaixo).
- **Deuses Menores** (`deuses-menores`): 59 divindades menores jogáveis, cada uma com um poder concedido (veja "Deuses Menores" abaixo).
- Para adicionar um livro: registre a fonte em `bookSources`, crie a pasta `books/<id>/`, mescle os catálogos e escreva testes cujo _fixture_ seja o texto do livro (um por categoria).
- O filtro de livros da criação (`hooks/use-source-filter.ts` e `components/SourceFilter`) esconde das listas as opções de livros desligados. É só uma conveniência por navegador (`localStorage`, nunca na ficha); o Livro Base fica sempre ligado e o que já foi escolhido nunca some. `character-file.ts` lista em `sources` todos os livros usados pela ficha, inclusive por itens e materiais.
- O motor de raças aceita, além do que já existia: `traits.fixedTrainedSkills`, `traits.bonusTrainedSkillOptions`, `flexibleBonuses.allowSingleDouble`, `traits.addAttributeToHitPoints`, `devotees` / `devoteesLikeRace` (lista de devotos própria) e escolhas em par (`dragonBlessings`, `flockTalents`) ou em trio (`fairyGifts`).

### Limitações conhecidas (Ameaças de Arton)

- Fora do escopo: novos aprimoramentos de Conjurar Mortos-vivos e recursos naturais. Itens mágicos e parceiros têm seções próprias, abaixo.
- Moreau: bônus de perícia por herança são calculados; deslocamento, Defesa e tamanho de cada herança (e o Urso Grande) ficam apenas no texto da habilidade.
- Mashin: fonte de energia (alquímica, elemental, sagrada ou vapor) e maravilhas mecânicas completas. Canhão Energético exige Arma Acoplada (já possuída) e Reservatório Alquímico exige fonte alquímica; como a criação dá só uma maravilha, o Canhão entra pelo "Poder de raça" dos níveis seguintes.
- Golens despertos (Ameaças de Arton, pp. 134–135): o golem ganha as escolhas opcionais Chassi (Barro, Bronze, Carne, Espelhos, Ferro, Gelo Eterno, Pedra, Sucata), Tamanho (Pequeno, Médio, Grande) e Fonte de Energia (alquímica, elemental, sagrada, vapor). Sem escolher nada, é o golem de ferro médio com fonte elemental do Livro Base. `resolveRaceVariant` (`data/races.ts`) monta a raça com a variante e é usada em atributos, PV, Defesa, deslocamento, tamanho e perícias. Aplicados: modificadores de atributo cumulativos (base + chassi + tamanho), +1 em dois atributos (Bronze), Defesa +2 e penalidade –2 só no Ferro, deslocamento de cada chassi (6 m com ignorar penalidades; Barro, Bronze e Espelhos mantêm 9 m), armadura de Bronze contando no limite de itens vestidos, tamanho e as restrições de fonte de energia de Carne e Gelo Eterno. Só no texto: redução de dano, imunidades, Espelhos (copiar habilidades), regra de água do Barro, recuperação da Sucata, sopro de vapor e demais efeitos ativados.
- Ex-Familiar escolhe um familiar básico do arcanista; o motor aplica Gato (+2 Furtividade), Sapo (atributo-chave de conjuração, ou Carisma, nos PV) e Rato (atributo-chave em Fortitude no lugar de Constituição); os demais benefícios ficam descritos. Diferentão empresta um poder de outra classe (requisitos avaliados com nível de personagem –4 como nível na classe) e aplica o bônus de PM por atributo dele; poderes que pedem escolhas extras ou concedem magia/atributo não são oferecidos.
- Poderes de raça (maravilhas mecânicas, bênçãos de Kallyadranoch e talentos do bando; `data/race-powers.ts` e `lib/rules/race-powers.ts`) são escolhidos na criação ou, uma vez por patamar, no lugar de um poder de classe. O motor aplica: Defesa (Escamas Elementais), PM (Ex-Familiar), voo (Asas Dracônicas), +2 em perícia treinada (Caminho da Perfeição), carga por Destreza e item vestido extra (Organizadinhos). Poderes ativados ou situacionais ficam só no texto da habilidade.
- Kaijin: o poder da Tormenta de Terror Vivo ainda não é selecionável. Yidishan: Natureza Orgânica aplica uma perícia treinada (a opção de poder geral ou de raça humanoide fica no texto).
- Materiais raros têm preço adicional 0 (o mestre define); comidas têm espaços nulos no livro e por isso não entram no seletor de inventário.
- Divindade Hippion (dos centauros) vem de Deuses Menores, não do Livro Base.

### Origens regionais (Atlas de Arton)

- Dados em `lib/rules/data/books/atlas-de-arton/origins.ts`; cada origem entra em `origins.ts` (com `regional: true` e `regions`), em `origin-powers.ts` (o benefício, como poder de origem de mesmo id) e em `origin-equipment.ts` (itens iniciais). Diferente das origens do Livro Base, a origem regional tem um benefício único e fixo (não há "escolha dois"); o criador preenche perícias, poderes e Ofício e só pede as escolhas extras.
- `lib/rules/origin-effects.ts` aplica no motor, na criação e na progressão (`creation-validation.ts` e `progression-validation.ts`): +1 em atributo (fixo, ou escolhido no Aspirante a Herói), bônus fixo em perícias, bônus em perícia só quando treinada (Estudante da Academia), atributo-chave diferente em perícias (Emissário Ubaneri, Um com os Kami, Liricista, Duyshidakk, Trapaceiro Ahleniense, Svalano), uso de perícia exclusiva de treinados sem treinamento (Misticismo, Conhecimento, Nobreza), Defesa, PM fixo e Carisma nos PM (Amazona de Hippion, limitado ao nível e sem armadura pesada), PV fixos e por nível, deslocamento +3 m, proficiência com escudos e armas de fogo (para pré-requisitos) e o poder Torcida (Competidor do Circuito).
- Escolhas extras validadas: atributo (Aspirante a Herói), poder geral com pré-requisitos (Cosmopolita), poder de combate ou da Tormenta (Estandarte Vivo), poder da própria classe (Futura Lenda, sem repetir no nível), habilidade de 1º nível de outra classe (Duplo Feérico), magia arcana de 1º círculo (Estudante da Academia), magia, atributo-chave, habilidade ou tecnologia e efeito mágico ou mundano (De Outro Mundo) e tatuagem mística (Tamalu).
- Troca de perícia: se o benefício treina uma perícia que o personagem já tem por outra fonte, o jogador escolhe outra perícia de classe (`originSpecialSelections.skillReplacements`), como o livro permite.
- Efeitos passivos de combate (`data/books/atlas-de-arton/origin-combat.ts`): resistências (medo, espíritos, magia, armadilhas e efeitos de movimento) e redução de dano por tipo (frio, trevas, fogo) aparecem na aba Defesa, somadas às do equipamento; Selvagem Sanguinário (RD 1 e +1 de dano) só vale sem armadura pesada; Querido Filho recebe visão no escuro ou, se a raça já a tem (`traits.darkvision`), +2 em Percepção; Procurado soma +5 em Intimidação; Tamalu com a tatuagem de resistência soma +2 contra magia. Bônus por arma (+2 de dano do Anão de Armas, Nômade Sar-Allan, Guardião Glacial, Lenhador e Nitamuraniano, este só se a proficiência já existia na classe; +2 em ataque do Desertor e +1 de ameaça do Legionário com escudo pesado) são anotados na arma do inventário, e o +1 de Defesa do Legionário (gládio + escudo pesado) e do Andarilho Ubaneri (escudo, se a classe já tinha a proficiência) entram na Defesa.
- Só no texto do benefício (a ficha mostra, o motor não calcula): efeitos ativados ou situacionais (dano extra, rerrolagens, +PM por patamar do Nobre Zakharoviano, descontos, bônus contra criaturas maiores, bônus de Fúria), parceiros (alikunhá, tumarkhân, irmão cavalo, kami, aliados do Rebelde Agitador; os concedidos por origens estão em "Parceiros e montarias") e aparatos e pergaminhos (Receptador das Nuvens, Turista da Academia). A proficiência em armas específicas segue a regra geral de proficiências, abaixo.
- Magias concedidas (`lib/rules/granted-spells.ts`): as da raça (`traits.grantedSpells`, como Dahllan e Kappa) e as das origens (Visão Mística do Descendente Colleniano, Concentração de Combate e Orientação do Sábio Matemático, a magia escolhida no Estudante da Academia, De Outro Mundo, Tatuagem do Tamalu e Duplo Feérico) aparecem na aba Magias em grupo próprio ("Magias concedidas"), com atributo-chave e CD (10 + metade do nível + atributo) quando o texto define o atributo, e sem ocupar o limite de magias da classe. Duplo Feérico copiando Magias soma +1 PM. Atributo não definido pelo livro (Visão Mística) fica indicado na ficha.
- Cosmopolita escolhe um poder geral ou, quando a ficha começa (ou já está) em nível 2 ou maior, um poder da própria classe; a progressão exige pelo menos 2 níveis na classe e os pré-requisitos cumpridos. A troca por aventura é manual.
- Itens de origem fora do catálogo trazem o valor em T$ e, quando o livro informa, os espaços (por exemplo, as mercadorias do Membro do Principado); entram no inventário e na carga.

### Deuses de Arton

- Poderes concedidos novos (Tabela 1-2, pp. 42–47): 75 poderes únicos e 85 vínculos com os vinte deuses, em `data/books/deuses-de-arton/granted-powers.ts`, mesclados a `granted-powers.ts` e aos poderes de cada divindade em `deities.ts`. Como no Livro Base, o efeito é descrito na ficha; o motor liga as magias que o poder ensina (Chamado Monstruoso, Manto Ardiloso, Palavra de Poder, Trilha Desimpedida e, do Livro Base, Dedo Verde, Voz da Natureza, Transmissão da Loucura e Carícia Sombria), que aparecem em "Magias concedidas (nome do poder)" com atributo-chave e CD.
- Devoção ampla (`lib/rules/devotion.ts`): clérigo do Panteão, paladino do bem e o novo druida de Arton (caixa "Druida de Arton", arma preferida foice) não têm poderes concedidos e recebem +2 PM por patamar (criação e progressão). A arma preferida do Panteão (maça) e de Arton (foice) conta para Abençoar Arma.
- Fundamentalista: um poder concedido a mais; na devoção ampla, um poder de combate ou de destino (Panteão e bem) ou um poder geral (Arton). O dogma de cada deus por classe (sacerdote, druida, paladino) fica em `data/books/deuses-de-arton/fundamentalist-dogmas.ts` e aparece na ficha; quem não é dessas classes escolhe o dogma entre os da divindade.
- Quem pode ser devoto: a lista de raças e classes é a atualizada do livro (p. 34). Druidas e paladinos só seguem seus deuses, qualquer que seja a raça (Tenebra passa a aceitar druidas; Valkaria não aceita druidas e Thwor não aceita druidas nem paladinos); o mashin segue só Lin-Wu, Tanna-Toh e Wynna. Raças e classes de Heróis de Arton (duende, eiradaan, galokk, sátiro e treinador) já constam nas listas; `naidora` segue reservado, sem raça no catálogo.
- Autoridades Divinas (pp. 22–23): a variante de cada deus do poder Autoridade Eclesiástica aparece na descrição do poder, abaixo do texto padrão.

### Proficiências

- `lib/rules/proficiency.ts` reúne as proficiências do personagem: classe, origem (categorias e armas específicas), raça (Tradição anã, Kliren e hobgoblin), poder geral Proficiência, poderes de classe (Pistoleiro, Armeiro, Balística, Abençoar Arma com a arma preferida da divindade) e as variantes de armas marciais corpo a corpo, à distância e de fogo.
- Regras aplicadas (Tormenta20, pp. 142 e 152): atacar com arma sem proficiência impõe –5 nos testes de ataque (avisado no inventário e marcado na arma da ficha); armadura pesada ou escudo sem proficiência aplicam a penalidade de armadura a todas as perícias de Força e Destreza (`nonProficiencyPenalty` em `calculateSkillBonus`, somada às perícias que já recebem a penalidade uma única vez). Armas simples e armaduras leves são de todos, menos do Machado de Pedra, que troca as duas pela categoria `stone-axe-weapons` (sete armas) e aprende outra arma no 9º nível; espada bastarda e katana contam como proficientes quem sabe usá-las em qualquer das duas categorias.
- O poder Proficiência oferece armas marciais, de fogo, armaduras pesadas, escudos e, só para quem já tem marciais, armas exóticas.
- Nada é bloqueado: o jogador pode equipar o que quiser; o criador avisa e calcula a penalidade.

## Fonte e licença

Fonte normativa desta atualização: livro básico oficial **Tormenta20 — Edição Jogo do Ano, versão 1.3**, disponibilizado pela Jambô Editora em [PDF oficial](https://jamboeditora.com.br/wp-content/uploads/2024/12/Tormenta20-Edicao-Jogo-do-Ano-v1.3.pdf).

As cópias dos livros identificadas como versão 1.2 não são fonte normativa.

Projeto não oficial. A [Licença Aberta da Jambô](https://jamboeditora.com.br/licenca-aberta/) (v1.0, de 24/06/2026) não permite publicação em sites e aplicativos, salvo fichas com campos preenchíveis; portanto, esta ferramenta **não declara** estar publicada sob ela nem usar as marcas com permissão. O aviso exibido (`components/AboutNotice`) diz apenas que a ferramenta é gratuita, não oficial, que as marcas são da Jambô Editora Ltda. e que não há afiliação; o rodapé do PDF traz a versão curta (marca da Jambô Editora e ferramenta não oficial). Veja a situação completa e os caminhos possíveis em [docs/character-creator.md](../../docs/character-creator.md#licença-e-uso-das-marcas).

## Acessibilidade

- As janelas usam `components/ui/dialog` (Base UI), que cuida do foco: foco ao abrir, Tab contido e foco devolvido ao fechar. Os assistentes `CreationWizard` e `LevelUpWizard` passam por `WizardDialog`; as janelas de consulta e de escolha, por `GuideDialog`.
- Botão que some ao ser usado (excluir, remover) precisa levar o foco a outro lugar: sem isso, ele volta ao começo da página.
- Todo botão que perde o texto visível em telas pequenas precisa de `aria-label` (por exemplo, os passos do assistente).
- Cores de texto e de fundo usam os tokens de `styles/globals.css`; o verde do texto é `--success`.
- Ao criar um componente com lista de escolhas ou diálogo, rode uma varredura com axe-core (WCAG 2.2 AA) nos temas claro e escuro, em 360 e 1280 px.

### Poderes concedidos e Heróis de Arton

- `lib/rules/data/granted-power-effects.ts` liga ao motor os efeitos numéricos e passivos dos poderes concedidos (perícias, Defesa, PM por nível, resistências, redução de dano, imunidades, bônus de armas, visão no escuro, troca de atributo de perícia e de carga). Os efeitos usam o formato de `getOriginEffects` e entram por `getGrantedPowerEffects`/`combineOriginEffects`. Poderes ativos, situacionais ou que pedem escolha seguem só descritos na ficha.
- `lib/rules/data/books/deuses-de-arton/heroes-devotees.ts` reserva os ids das raças (`duende`, `eiradaan`, `galokk`, `naidora`, `satyr`) e da classe (`trainer`) de Heróis de Arton nas listas de devotos. Todas já existem, menos `naidora`.

### Frade (Deuses de Arton)

- Classe `friar` (`data/classes.ts`, `class-progressions.ts`, `spellcasting.ts`, `class-powers/friar.ts`): 12 PV (+3), 6 PM por nível, magias divinas como o clérigo, Erudição, Versiculário, Dádiva da Fé e Solo Santificado, mais 29 poderes de frade.
- Devoção: o Frade escolhe uma divindade ou o Panteão (como o clérigo) e recebe dois poderes concedidos.
- Pré-requisitos novos: `spell:<id>` (magia conhecida) e `trained:craft-<especialização>` também na progressão, via `craftSkillIds`.

### Heranças do suraggel e Linhagem Abençoada (Deuses de Arton)

- `lib/rules/data/books/deuses-de-arton/suraggel-heritages.ts` traz as 22 heranças planares (pp. 36–37). Escolher uma (escolha opcional `heritage` da raça suraggel, com as opções em `raceSelections.heritageOptions`) substitui a Luz Sagrada/Sombra Profana: sem bônus de perícia da linhagem e sem a magia Luz/Escuridão.
- `lib/rules/suraggel-heritage.ts` valida as opções e devolve os efeitos no formato de `getOriginEffects` (`getSuraggelHeritageEffects`), somados por `combineOriginEffects` na criação, na progressão e na ficha. Ligados ao motor: +1 no atributo de Al-Gazara, perícias, Defesa, PM, RD, PV por patamar, movimento e PM do Nivenciuén, bônus de ataque e proficiências do Werra, +2 espaços de carga do Odisseia e a magia do Magika. As demais (Serena, Solaris, Sombria, Pyra, Skerry, Pelágia, Ramknal, Formas Selvagens) aparecem descritas, com as escolhas registradas.
- A magia singular `grantedSpell` do suraggel (Luz/Escuridão), que antes não era lida, agora aparece na ficha.
- Linhagem Abençoada (`sorcererBloodlines.blessed`, p. 33): deus maior, magia divina de 1º círculo, poder concedido a partir do 2º nível, magias divinas de até 1º/3º/5º círculo por patamar e +1 em Sabedoria na herança superior (`lib/rules/bloodlines.ts`). O custo –1 PM da herança aprimorada e a troca diária da superior ficam descritivos.

### Distinções (Deuses de Arton)

- `lib/rules/data/books/deuses-de-arton/distinctions/` traz as 23 distinções do capítulo 2 (pp. 66–141), um arquivo por distinção, com admissão (texto parafraseado), Marca da Distinção e poderes (115 no total). `index.ts` monta `distinctionList`, `distinctions` e o catálogo `distinctionPowers` (categoria `distinction`), já com os pré-requisitos `{distinction}` e `{minLevel: 5}` somados aos de cada poder.
- A admissão é narrativa e decidida pelo mestre: a ficha só registra a distinção conquistada. Ela é escolhida num seletor pesquisável "Distinção" no nível (a partir do 5º), tanto na lista de níveis quanto no modal de subir de nível, e fica em `levels[i].distinctionId`; vale daquele nível em diante (os níveis seguintes mostram a distinção bloqueada) e escolher num nível anterior troca a dos seguintes, limpando poderes da distinção antiga. `draft.distinctionIds` é só o reflexo da distinção vigente (e a origem de fichas antigas, que migram para o 5º nível). A lista de "Poder de distinção" traz só os poderes da distinção escolhida. Os poderes são escolhidos nos níveis como categoria "Poder de distinção" (`entry.power.type = "distinction"`).
- Requisitos novos em `choices.ts`: `distinction`, `distinctionPowers` (+ `distinctionId`), `minGrantedPowers`, `hasDeity`, `powerCategory` (+ `minimum`) e `spell`.
- `lib/rules/distinctions.ts` calcula os efeitos passivos (`getDistinctionEffects`): bônus fixos de perícia da Marca, atributo somado a perícias (Cavaleiro da Luz, Dançarino de Marah, Detectar Anticriação) e PV/PM por poder da distinção (Evolução Espiritual). `validateDistinctionPowerOptions` valida os conceitos do Exegeta do Akzath (até 3 externos adjacentes, até 2 internos, cada um com o externo correspondente).
- Habilidades ativas, companheiros e demais efeitos de jogo ficam descritivos, como nas demais regras.

### Perfis, deuses menores e dádivas (Deuses de Arton, cap. 3)

- **Perfis dos vinte deuses** (`deity-profiles.ts`): outros nomes, áreas de influência, símbolo sagrado, cores e lema, exibidos no guia da divindade. São descritivos.
- **Deuses menores** (`minor-deities.ts`): Gwendolynn, Mauziell e Tibar entram em `deities` com `minor: true`. Cada um tem um único poder concedido (ids `minorDeity` em `granted-powers.ts`) e, no lugar do segundo poder, a classe ganha PM igual a 1 + status divino do deus, limitado ao nível (`getMinorDeityMana`). Paladino só pode ser o "paladino único" listado. Linhagem Abençoada e a escolha arcana de devoção rejeitam deuses menores.
- **Jogar como deus menor** (`divine-gifts.ts`, `lib/rules/divine-gifts.ts`): `divineStatus` de 1 a 5 no rascunho, até 2 × status dádivas divinas (poder do tipo `gift`), com requisitos `divineStatus` e `divineNature`. Calculam-se Defesa, PV, PM, resistências, perícias, atributo (Aprimoramento Divino) e círculo máximo (Milagre). Um deus menor não pode ter devoção. Os desafios divinos (1d10 + status) ficam em texto e em `getDivineChallenge`.
- **Antigos Deuses** (`ancient-gods.ts`): Glórienn, Keenn, Ragnar, Tauron e Tilliann, só consulta. O livro não traz regras de devoção para eles, então não entram em `deities`.
- **Artefatos Divinos** (`artifacts.ts`): seis itens únicos (categoria `artifact`, sem preço). Só o que vale sempre é calculado (+5 nas resistências da Holy Avenger); o resto depende de condição, ação ou cena e fica no texto.

#### Limitações conhecidas (capítulo 3)

- Os avatares dos deuses são fichas de criatura. O criador não tem bestiário, então não são modelados, e o capítulo 4 (Ameaças Divinas) está fora do escopo.
- A natureza do deus jogável é fixa em "mortal ascendido". Um deus menor mantém os círculos que já lança; só a dádiva Milagre os amplia.
- Devotos de deus menor em classes divinas só lançam até o círculo máximo que o deus oferece (p. 231). Esse círculo é por deus e não está listado neste livro, então o limite não é aplicado e `maxSpellCircle` fica reservado em `minor-deities.ts`.
- A unicidade do paladino único e a condição "digno" de Rhumnam, da Toga e da Coroa ficam a critério da mesa.

## Heróis de Arton

### Raças (cap. 1, pp. 8–15)

- **Duende, eiradaan, galokk, meio-elfo e sátiro** (`data/books/herois-de-arton/races.ts`). Os ids `duende`, `eiradaan`, `galokk` e `satyr` já estavam reservados nas listas de devotos de Deuses de Arton, então as divindades passam a aceitá-los. O meio-elfo (`half-elf`) aceita qualquer devoção.
- **Duende**: natureza (animal, vegetal ou mineral), tamanho (Minúsculo a Grande, que define deslocamento, tamanho e o –1 em Força ou Destreza), dois dons de atributo, +1 em um atributo se for animal e três presentes de magia e de caos. Os 12 presentes são poderes de raça (`race-powers.ts`) e, nos níveis, entram no lugar de um poder de classe, um por patamar. O motor calcula bônus de perícia (Língua da Natureza), deslocamento de voo (Voo: base +6 m) e magias concedidas (Enfeitiçar, Invisibilidade e as da Afinidade Elemental). O resto é texto.
- **Eiradaan**: Misticismo usa Sabedoria (`traits.skillAttributes`). **Galokk**: Grande, Intimidação com Força, +1 em um atributo e uma perícia treinada. **Meio-elfo**: +1 em perícias de Carisma e +1 PM a cada nível ímpar (`traits.manaPerOddLevel`). **Sátiro**: deslocamento 12 m, Atuação e Fortitude +2 e as magias do Instrumentista Mágico na lista de magias concedidas.

#### Limitações conhecidas (raças)

- Duende: a criação aleatória ("Sonhos Malucos", +2 PM) não é modelada, e a aversão a ferro e a sinos, o tabu e a natureza vegetal ou mineral ficam descritivos.
- Eiradaan: a Magia Instintiva (Sabedoria como atributo-chave de magias arcanas) só vale para Misticismo; o +1 PM nos aprimoramentos e a Canção da Melancolia ficam descritivos.
- Meio-elfo: a Ambição Herdada escolhe só um poder geral (não um poder único de origem).

### Classe Treinador (cap. 1, pp. 16–21)

- **Classe e progressão** (`data/classes.ts`, `data/class-progressions.ts`, `data/books/herois-de-arton/class-feature-descriptions.ts`): PV 12 + 3 por nível, 4 PM por nível, Adestramento e Vontade fixos e 4 perícias a escolher. Poder de treinador a partir do 2º nível. O id `trainer` já estava reservado nas listas de devotos de Deuses de Arton, então Allihanna, Megalokk, Nimb, Oceano, Tenebra e Wynna passam a aceitá-lo.
- **Poderes** (`data/books/herois-de-arton/class-powers/trainer.ts`): os 21 poderes de treinador, com pré-requisitos de nível, de poder (Domador Lendário), do Treino Especializado (Líder da Matilha) e de melhor amigo montaria (Investida Conjunta). Aumento de Atributo funciona como nas outras classes (um por patamar para cada atributo). Convocar Enxame ensina Enxame de Pestes.
- **Melhor amigo** (`data/books/herois-de-arton/trainer.ts`, `lib/rules/trainer.ts`): tipo (animal, construto, espírito, monstro ou morto-vivo), tamanho, tipo de dano da arma natural, três perícias, energia do espírito e os 22 truques, com pré-requisitos de tipo, nível, tamanho, outros truques e número de armas naturais, além das escolhas de cada truque (manobra, magia de 1º círculo, tipo de sopro, deslocamento, atributos do Condicionamento Especial). Os truques entram na criação (2), nos níveis 4, 7, 10, 13, 16 e 19, pelo Treino Intensivo (níveis 5 e 11) e pelo poder Ensinar Truque. Condicionamento Especial e Deslocamento Especial respeitam os limites do livro.
- **Treino Especializado** (5º nível): Conquistar pelos Números cria o segundo melhor amigo; Treino Intensivo dá +4 PV por nível, RD e truques extras.
- **Ficha do melhor amigo** (aba "Melhor amigo"): atributos (base For 1, Des 1, Con 1, Int –4, Sab 1, Car 0, mais tipo, Amigão e Condicionamento), PV, Defesa (com o Carisma do treinador), RD, deslocamentos, perícias treinadas, ataque natural, truques e mascotes. Treinador Eclético usa o nível de personagem.
- **Mascotes**: poder Mascote, com os 8 mascotes do livro, sem repetir o mesmo.

#### Limitações conhecidas (Treinador)

- Os efeitos de combate dos truques, dos mascotes e das habilidades de classe (Direcionar, Domar Criatura, Sincronia) ficam descritivos; o motor não rola testes nem gasta PM.
- O aumento de passo de dano da arma natural (Amigo Feroz, Amigão) é mostrado como "+N passo(s)" sobre o 1d8 base, porque Heróis de Arton não repete a tabela de passos.
- O limite de parceiros e os bônus de parceiro veterano e mestre (Amigo Veterano e Amigo Mestre) não são calculados. Cada melhor amigo recebe o número completo de truques da classe; o livro não diz se o segundo melhor amigo divide os truques.
- Domar Criatura não controla criaturas na ficha; Convocar Enxame só registra a magia aprendida.

### Classes variantes (cap. 1, pp. 22–45)

- **Estrutura** (`data/books/herois-de-arton/class-variants.ts`, `data/class-variants.ts`): as 14 variantes (Alquimista, Atleta, Burguês, Duelista, Ermitão, Inovador, Machado de Pedra, Mago Marcial, Necromante, Santo, Seteiro, Usurpador, Vassalo e Ventanista) são classes próprias (`classes[id].baseClassId`), geradas por `createClassVariants`. Cada uma traz PV, PM, perícias, proficiências e tabela de habilidades do livro; os textos ficam em `class-variant-descriptions.ts`. Na seleção de classe aparecem como "Nome (variante de Classe)".
- **Poderes**: usam a lista da classe básica, menos o que o livro exclui (por exemplo, Forma Selvagem e dependentes no Ermitão; Conhecimento Mágico no Usurpador). O Vassalo recebe poderes de cavaleiro só nos níveis 2, 4, 6, 7, 12, 14, 16 e 18. O Necromante ganha o poder Ritual do Lich.
- **Magias**: Necromante (arcana, Inteligência, maioria de necromancia, sem encantamento), Mago Marcial (como o bardo), Ermitão (como o druida), Usurpador (divina, Carisma, nenhuma magia inicial) e Ventanista (arcana, escolas de encantamento e ilusão) têm regras próprias em `data/spellcasting.ts` e validação em `lib/rules/spellcasting.ts`. As magias simuladas do Atleta e do Burguês aparecem na ficha como magias concedidas.
- **Devoção**: o Ermitão segue as regras do druida, o Santo as do paladino e o Usurpador não admite divindade nem culto. Não é possível combinar uma variante com a classe básica dela.
- **Escolhas de classe**: Escola de Duelo (Duelista, 2º nível), Terreno Associado (Ermitão, 3º) e Caminho do Vassalo (9º) são obrigatórios e validados.

#### Limitações conhecidas (classes variantes)

- Os efeitos das habilidades das variantes ficam descritivos; o motor não rola testes nem gasta PM.
- Laboratório inicial, Ofício e poderes concedidos do Alquimista (Iniciado e Mestre) são só descritivos.
- O poder grátis do Vassalo no 9º nível (soldado ou governante), as alternativas de poder geral e o orçamento do feudo não são escolhas modeladas; o caminho fica registrado, mas o poder correspondente é escolhido à mão.
- Terrenos adicionais do Ermitão (7º nível em diante), a rolagem de Usurpar, o Poder Capturado e as etapas do Ritual do Lich são descritivos.
- A regra de escolas do Necromante é verificada apenas na validação das magias conhecidas.

### Origens e novos poderes de classe (cap. 1, pp. 46–77)

- **Origens** (`data/books/herois-de-arton/origins.ts`, `data/special-origins.ts`): as 30 novas origens (Bacharel a Suporte de Tropas) são origens especiais, com um benefício único mais itens, como as do Atlas. O motor calcula bônus de perícia, resistências, redução de dano (incluindo corte), deslocamento, PV e PM, bônus de carga (`loadCapacityBonus`, somado ao da raça), bônus de dano com armas ou por tipo de dano e atributo-chave de perícia (Espião). Espião e Menestrel têm escolhas validadas (`skillAttribute`, `musicPower`). Novos ofícios: barbeiro, coureiro e serviçal.
- **Poderes de classe** (`data/books/herois-de-arton/class-powers/*.ts`): os novos poderes das 14 classes do Livro Base (Arcanista, Bárbaro, Bardo, Bucaneiro, Caçador, Cavaleiro, Clérigo, Druida, Guerreiro, Inventor, Ladino, Lutador, Nobre e Paladino) entram na lista de cada classe, também nas variantes que a usam. Pré-requisitos de poder, nível, perícia treinada, atributo, magia conhecida, devoção e escudo são conferidos. Novos pré-requisitos no motor: `bloodline:<id>` (herança do feiticeiro), `prefix:<prefixo>:<n>` (Combinações, Posturas), `druid-of:<arton|divindade>` e `not-power:<id>`. Os efeitos adicionais de Golpe Pessoal aparecem na descrição do poder. Manto de Batalha ensina Vestimenta da Fé.

#### Limitações conhecidas (origens e poderes de classe)

- A maioria dos efeitos dos poderes é descritiva; o motor não rola testes, não gasta PM e não monta o Golpe Pessoal. Escolhas internas de poderes (elemento da Fúria Elemental, melhoria da Arma Juramentada, magias do Truque de Palco etc.) não são modeladas.
- Pré-requisitos que o motor não confere ficam no texto como "Pré-requisito (conferir)": escola de necromancia (Réquiem Sombrio), Canalizar Energia Positiva/Negativa, a condição de divindade do Cavaleiro Sagrado, Código de Honra e Duelo do Bandido, Encontrar Fraqueza, Égide Sagrada e Montaria Sagrada.
- Lendas e Histórias (Escriba), o poder de música do Menestrel e o poder temporário do Citadino são só registrados ou descritivos. Os números de página das origens são aproximados.

### Poderes gerais, da Tormenta, de raça e de grupo (cap. 1, pp. 78–95)

- **Catálogo** (`data/books/herois-de-arton/general-powers/*.ts`): 25 poderes de combate, 13 de destino, 14 de magia (incluindo os aprimoramentos Explosão Fulgente, Gênese Elemental, Magia Dividida, Miasma Tóxico, Prisão Gélida e Trovão Retumbante), 77 de raça e 20 de grupo entram em `generalPowers`, junto com os do Livro Base. Os 6 poderes da Tormenta (Bolsões Insanos a Tempo Místico) entram em `tormentaPowers`. As categorias novas são `race` e `group`.
- **Pré-requisitos** (`lib/rules/choices.ts`): além dos já existentes, o motor confere `races` (raça), `notRaces` (Tradição Perdida: não humano), `raceChoice` (linhagem do suraggel e elemento do qareen, para Criança da Luz/Trevas e Familiares) e `attributeMaximum` (Repulsivo: Carisma –1 ou menor). A raça e as escolhas dela entram no contexto da criação e dos níveis.
- **Poderes de grupo**: o livro exige outro personagem jogador com o mesmo poder na cena. O motor não confere isso; o texto de cada poder traz o aviso. Espírito de União exige Exército de Um Grupo Só e outro poder de grupo.

#### Limitações conhecidas (poderes gerais)

- Os efeitos são descritivos: o motor não aplica bônus de Defesa, dano, perícia ou PM desses poderes. Escolhas internas (habilidade do Foco em Habilidade, arma da Arma Amada, magia da Especialização em Magia, magias do Glamour, classe da Alma Livre, atributo da Tradição Perdida) não são modeladas.
- Poderes que o livro lista para “Várias” raças (Arma Natural Aprimorada e Hábil, Fúria Natural, Devoção Iluminada, Tradição Perdida) não são restritos por raça. Exigências de classe como Fúria, de sexo (Estirpe Arcana do nagah) e de linhagem do moreau ficam no texto como “Pré-requisito (conferir)”.
- Briga de Rua e Chuva de Golpes aceitam Briga (poder de lutador) ou Estilo Desarmado. Vigilância Élfica já lista o id `naidora`, mas essa raça não consta em nenhum livro do catálogo, então o poder só fica disponível para elfo e meio-elfo até a raça existir.
- As tabelas de inspiração (pp. 96–101: nomes, aparência, trejeitos, objetivos, nomes de montarias e de guildas) não foram incluídas, pois não são regras.

### Distinções (cap. 2, pp. 106–213)

- `lib/rules/data/books/herois-de-arton/distinctions/` traz as 36 distinções do capítulo, um arquivo por distinção (admissão parafraseada, Marca da Distinção e 191 poderes no total). O `index.ts` do livro as marca com `SOURCE_HEROES_OF_ARTON` e o de Deuses de Arton as une em `distinctionList`/`distinctionPowers`, com Deuses primeiro e Heróis depois, cada um por página. Toda a interface (seletor de distinções, escolha de poder no nível, ficha, arquivo salvo) usa esse catálogo e já mostra o selo do livro de cada distinção.
- As regras são as mesmas de Deuses de Arton: a admissão é narrativa (a ficha só registra a distinção conquistada, a partir do 5º nível), a Marca vale de imediato e os poderes exigem a distinção, o 5º nível e seus próprios pré-requisitos, com `{distinctionPowers: N}` para “outros poderes da distinção”.
- Requisitos novos em `choices.ts`: `classPath` (Caminho do arcanista: Mago ou Bruxo, do Bruxo da Tormenta) e `specialGroup` (povo Duyshidakk, do Caçador de Cabeças e da Predador Alfa). O contexto dos níveis passou a levar `specialDevoteeGroup`. Os bônus fixos e incondicionais de perícia (Terror de Lamnor, Membro do Conclave, Retórica Impecável, Caminhar do Dragão etc.) entram na ficha; os condicionais ou que crescem com os poderes ficam só no texto; PM por poder (Conexão Feérica, Saúde Perfeita) também.

#### Limitações conhecidas (distinções)

- Os efeitos de jogo são descritivos, como em Deuses de Arton: o motor não aplica dados de dano, PM temporários, parceiros, montarias ou condições das habilidades ativas.
- Escolhas internas não são modeladas: Dragão-Real do Dracomante Real, bebidas e goles do Mestre Bêbado, ingredientes monstruosos do Mestre Cozinheiro, mutagênicos (biochoque, exaurir, sobrecarga), implantes da Cobaia dos Médicos Monstros, pontos de insanidade do Bruxo da Tormenta e missões do Cavaleiro do Corvo. As regras desses sistemas ficam no texto da Marca ou do poder.
- Pré-requisitos narrativos (feitos como derrotar cinco aeronaves, acertos críticos em cada tipo de criatura, liderar combates, ser procurado pela lei, dez vitórias com item esotérico) ficam no texto, marcados como não verificados pelo sistema, porque o motor não guarda histórico de jogo.
- Poderes de distinção que ensinam uma magia (`grantedSpells` no terceiro elemento do poder) entram na lista de magias concedidas da ficha, fora do limite da classe: Criar Armadilha Mágica (Conjurar Armadilha, nova magia arcana de 2º círculo em `data/books/herois-de-arton/spells.ts`), Arco Arcano (Arma Mágica) e Sempre Disponível (Salto Dimensional). As demais magias novas estão em "Magias (pp. 252–255)".
- Os poderes Tormenta do Algoz contam como poder da Tormenta apenas no texto; o motor não os soma ao total de poderes da Tormenta.

### Arsenal dos Heróis (cap. 3, pp. 214–277)

- **Armas e munições (Tabela 3-1 e 3-2, pp. 216–224):** 39 armas em `data/books/herois-de-arton/weapons.ts` (habilidades novas Ocultável e Surpreendente descritas no texto; usos alternativos como arma marcial em `alternateUse`) e as munições novas (bola de ferro, flechas assobiadoras/de caça/pesadas, virotes pesados) em `data/ammunition.ts`.
- **Armaduras e escudos (Tabela 3-3, pp. 224–226):** 14 peças em `data/books/herois-de-arton/armors.ts`. A ficha aplica bônus de perícia (cota de moedas, engenhoqueiro goblin), redução de dano (armadura de pedra), resistência a magia (armadura de chumbo) e as mãos ocupadas (escudo de vime usa as duas). Efeitos condicionais (perfuração, disparo, montaria, deslocamento, PM da armadura de folhas) ficam no texto da peça; o broquel não dá bônus na Defesa.
- **Itens gerais (Tabela 3-4, pp. 227–238):** 149 itens em `data/books/herois-de-arton/items.ts` e `item-effects.ts` (equipamento de aventura, ferramentas e instrumentos, vestuário, esotéricos, alquímicos, aparatos de engenhoca, alimentação e bebidas, equipamento de montaria, veículos com estatísticas no texto, serviços e mercenários). Itens vestidos ou empunhados entram nos limites de uso; bônus fixos (Óculos de aeronauta, Apito de caça, penalidade da Casaca de apetrechos) são aplicados, o restante fica no texto. Os mercenários trazem o tipo e o nível, e os capangas (Bando de Aldeões, Arqueiros, Irregulares) as estatísticas do grupo.
- **Melhorias (Tabela 3-5, pp. 239–240):** 12 melhorias novas em `data/books/herois-de-arton/item-improvements.ts`, com os requisitos validados (`requiresAnyOf` é novo: Deslumbrante exige Banhado a Ouro ou Cravejado de Gemas).
- **Fora desta etapa:** as regras de Bases (pp. 244–251), de capangas em combate e de veículos em cena são regras de mesa e de grupo, sem ficha individual; ficam como referência no livro.
- **Magias (pp. 252–255):** 22 magias novas em `data/books/herois-de-arton/spells.ts` (as universais entram nas listas arcana e divina), incluindo Conjurar Armadilha, que Criar Armadilha Mágica concede.
- **Itens mágicos (pp. 256–268):** 76 encantos (`data/enchantments.ts`, a partir de `data/books/herois-de-arton/enchantments.ts`, com categoria, pré-requisito e texto) e 95 itens específicos: 17 armas, 5 armaduras, 5 escudos, 4 esotéricos e 64 acessórios (`magic-weapons-armors.ts` e `magic-esoterics-accessories.ts`), com classe (menor, média ou maior) e preço da tabela. Bônus fixos entram nos cálculos (Cinto da Leveza Graciosa, Colar da Perseverança); o restante, que depende de PM, ação ou cena, fica no texto. Os encantos são aplicados às armas e armaduras do inventário (veja "Encantos", abaixo).
- **Itens inteligentes, amaldiçoados e artefatos (pp. 269–277):** as tabelas 3-13 a 3-15 viram dados (`books/herois-de-arton/intelligent-items.ts`: nível e ego por categoria, capacidades por d%, poderes menores e maiores) com `calculateIntelligentItemEgo` e `calculateIntelligentItemMana`; as 31 maldições ficam em `itemCurses` (referência, até 3 por item) e os 8 artefatos entram como itens únicos sem preço (`books/herois-de-arton/artifacts.ts`), com os bônus fixos calculados (Escudo Impérvio, Monóculo da Verdade) e o restante no texto. A ficha não rola nem armazena o estado de um item inteligente.

### Regras opcionais dos Heróis (cap. 4, pp. 278–331)

- **Atributos variados — Khalmyr (p. 281):** quarto método na aba de atributos ("Khalmyr"). Distribui os valores fixos 3, 3, 2, 1, 0 e –1, um por atributo, sem rolagem. O rascunho começa numa distribuição válida e, ao escolher um valor já usado, a tela troca os dois atributos. A validação (`validateKhalmyrAttributes`) exige exatamente esses valores. Os outros métodos novos (Clássica, Épica, Valkaria, Nimb e Pontos Variados) ficaram de fora.
- **Devoções abertas (p. 281):** switch "Devoções abertas" na etapa de divindade (`openDevotions` no rascunho, preservado ao trocar de raça). Com ele ligado, `canChooseDeity` libera qualquer divindade, sem as listas de raça e de classe (inclui druida e paladino). As exigências da própria divindade continuam: gênero (Lena, Tenebra...), povo Duyshidakk e clériga de Lena. A validação da criação e a da evolução usam o mesmo parâmetro.
- **Raças abertas (p. 281):** switch "Raças abertas" na etapa de identidade e raça (`openRaces` no rascunho). Ligado, cada modificador fixo da raça (e do conjunto escolhido, como na linhagem do suraggel) vira uma "vaga" (`getRaceModifierSlots`) que o jogador aplica no atributo que quiser, no máximo um por atributo, na etapa Atributos. `applyRaceModifiers` valida a distribuição. Bônus flexíveis (humano, golem de bronze), duende animal e herança de Al-Gazara continuam como eram.
- **Idades variadas (pp. 288–291):** seção "Idade" na etapa de identidade (`ageBracket`, `ageComplications` e `agePower` no rascunho; `lib/rules/age.ts` e `data/books/herois-de-arton/ages.ts`). As sete faixas (criança a ancião) mostram os anos escalados pela raça (`getAgeRanges`). São aplicados: modificadores de atributo da Tabela 4-2, níveis extras (maduro +1, idoso +2, ancião +3, criados em `handleFinish`), +2 Defesa e +5 em resistências da criança, +3 PM do adolescente, tamanho uma categoria menor para a criança, criança sem origem (etapa oculta), adolescente com um único benefício de origem, poder "Já Vi Coisas" do adulto, complicações obrigatórias (maduro 2, idoso 3, ancião 4) e o bloqueio de Aumento de Atributo em Força, Destreza e Constituição. Das 19 complicações só os efeitos numéricos entram nas contas (–2 PV/nível, –1 PM/nível, –3 m de deslocamento, penalidades de perícia); as demais aparecem como texto na ficha. Não modelados: regional/"benefício único perde perícia de classe" do adolescente, envelhecimento durante a campanha e Fonte da Juventude.

## Deuses Menores

- **Divindades (pp. 5–51):** `data/books/deuses-menores/minor-deities.ts` traz 59 deuses menores (`minor: true`, `source: "deuses-menores"`), com natureza, status divino (1 a 5), energia, arma preferida, raças e classes devotas, crenças, símbolo sagrado, obrigações e restrições, página e um poder concedido. Os textos são paráfrases; números e listas seguem o livro. O catálogo de divindades (`data/deities.ts`) e o de poderes concedidos (`data/granted-powers.ts`) os mesclam aos de Deuses de Arton, sem alterar a lógica.
- **Regras (pp. 3–4):** todo deus menor aceita clérigos e frades; druidas e paladinos só onde o livro os lista (Anilatir e Drumak os excluem). O devoto escolhe um único poder concedido; nas classes de dois poderes, o segundo vira PM iguais a 1 + status divino, limitados ao nível (`getMinorDeityMana`). Ayllana e Gratissa não lançam Arma Espiritual (`cannotCastSpiritualWeapon`). Poderes que ensinam magias as concedem por `grantedSpells`/`spellAttribute` (Blinar, Caerdellach, Canora, Irione, Luvithy, Marina e Sunnary).

### Limitações conhecidas (Deuses Menores)

- **Sartan** (p. 41) não é permitido a jogadores: fica só como referência em `npcOnlyMinorGods`, fora do seletor.
- O livro não informa o círculo máximo de magia por deus, então `maxSpellCircle` não é preenchido.
- O id de raça `naidora` segue reservado (a raça não existe em nenhum livro do catálogo); Toris não lista raças devotas no livro.
- "Deuses Mortos e Renascidos" (pp. 52–53) é orientação de mesa, sem regra de ficha; o estado dos deuses por era não é modelado.
- Os efeitos dos poderes são descritivos. Variações "como magia divina" (Conjurar Armadilha de Canastra, magias de medo do Deus do Medo, Sabedoria como atributo de bardos de Marina e Canora) ficam só no texto.

## Parceiros e montarias

- **Catálogo** (`lib/rules/data/partners.ts`, mesclando `data/books/*/partners.ts`): cada entrada tem os três poderes (iniciante, veterano, mestre) em paráfrase com os números do livro. Livro Base (pp. 260–263): 12 tipos de parceiro, 6 montarias e o animal de estimação (só por origem). Ameaças de Arton: montarias, parceiros especiais e a besta de carga. Deuses de Arton: parceiros de divindade/paladino e montarias (pégaso, gamo). Heróis de Arton (p. 241): grupos de capangas, que contam como um parceiro. Atlas de Arton: kami e alikunhá-montaria, que só existem como parte de origens (`originOnly`). Cada entrada tem `kind` (`type`, `special`, `mount`, `group`), `source`, `sourcePage` e, quando há, `requirement` (divindade, classe, status divino).
- **Efeitos na ficha** (`lib/rules/partners.ts`): só o que muda números entra, e de forma cumulativa por nível: Defesa, testes de resistência e perícias (`effects`). O ajudante escolhe as perícias (`skillChoices`, sem Luta e Pontaria). O restante (ataques, deslocamento, habilidades) fica descritivo. Montarias só aplicam bônus com a opção "Montado".
- **Acúmulo** (Livro Base, p. 226): efeitos de uma mesma fonte (parceiros) não se acumulam entre si; para cada estatística vale o maior bônus entre os parceiros. Com habilidades, itens e magias eles acumulam.
- **Evolução do poder**: segue o companheiro animal do druida, pelo nível de personagem (iniciante; veterano a partir do 7º; mestre a partir do 15º; `getAutomaticPartnerLevel`). A montaria sagrada do paladino (5º nível de paladino) é veterano e vira mestre no 11º (`getSacredMountLevel`). Parceiros concedidos por origens ficam sempre iniciantes. O Livro Base deixa a classificação a cargo do mestre; a tela avisa disso.
- **Limite**: 1 parceiro até o 4º nível, 2 do 5º ao 16º, 3 a partir do 17º (`getPartnerLimit`). Montarias e capangas contam; "Não conta no limite" (`outsideLimit`) serve para parceiros que uma habilidade diga que não contam.
- **Origens do Atlas** (`ORIGIN_PARTNER_GRANTS`): o alikunhá (Andarilho Ubaneri, Encontrando-se Consigo Mesmo, Emissário Ubaneri) é um parceiro iniciante do tipo escolhido entre os do elemento (`ALIKUNHA_ELEMENTS`), fora do limite; o kami (Um com os Kami) também fica fora do limite; o tumarkhân (Ginete de Tumarkhân) e o cavalo (Irmão sem Esporas) contam no limite. O que as origens dão em números (+2 Adestramento e Cavalgar; +1 Reflexos) está em `effects` das origens.
- **Parceiros de poderes e habilidades** (`POWER_PARTNER_GRANTS`, `FEATURE_PARTNER_GRANTS`): viram entradas derivadas, com o tipo vindo da opção do poder e o poder do parceiro seguindo o nível da classe que o concede (7º e 15º): Companheiro Animal do druida e do caçador, Autômato do inventor (Homúnculo é ajudante iniciante fixo), poder geral Parceiro (nível de personagem), Caminho da Montaria do cavaleiro e Montaria Sagrada do paladino (cavalo veterano, mestre no 11º). O Amigo Especial (origem Amigo dos Animais) concede um animal de estimação fora do limite (+2 em uma perícia). Perícias e "montado" ficam em `draft.grantedPartners`. Bônus das próprias habilidades: escudeiro (+1 na Defesa com armadura), pajem (+2 em Diplomacia) e montaria do cavaleiro (+5 em Adestramento e Cavalgar), em `getPowerPartnerBonuses`.
- **Deuses de Arton** (`DEITY_POWER_PARTNERS`, `GIFT_PARTNERS`): os poderes concedidos Companheiro Celeste (luminar), Companheiro Silvestre (perseguidor, ou bogum com Ameaças) e Égide dos Mares (guardião, ou escudeiro com Ameaças) dão um parceiro pelo nível de personagem. As dádivas de deus menor Clero (adepto, magivocador ou médico, +2 em Religião e em uma segunda perícia), Paladino Único e Paróquia dão parceiros cujo poder segue o status divino (3 e 5, 4 e 5, 2 e 3). O paladino único e os devotos fervorosos só existem por essas dádivas (`originOnly`).
- **Rascunho e tela**: `draft.partners` (`{ id, skills, outsideLimit, mounted, sacred }`) e `draft.originPartners` (escolhas do parceiro da origem), etapa "Parceiros e montaria" do assistente (parceiros e montaria em seções separadas; no 1º nível, só para quem tem ou recebe um parceiro), o mesmo seletor na progressão e os escolhidos na lista de poderes da ficha.

### Limitações conhecidas (parceiros)

- O familiar ofídico (poder concedido) e o +ataque do paladino único ficam só como texto; Heróis de Arton (Adestrador tem sistema próprio), magias e itens continuam só como texto; poderes Companheiro Animal Aprimorado, Mágico e Lendário do druida também.
- O tipo "montaria" do druida e do autômato usa o cavalo como montaria comum.
- O +1 em ataque do Irmão sem Esporas e os bônus de Ginete e Irmão cavalo valem sempre (sem checar se está montado). Pessoas convocadas pelo Rebelde Agitador são só texto.
- A opção "montaria" do alikunhá de terra não tem números no livro; fica descritiva.

## Itens mágicos

- **Catálogo**: Livro Base (cap. 8, pp. 333–349): 65 acessórios (`data/base-magic-items.ts`), poções (Tabela 8-12), pergaminhos por círculo e 4 artefatos (`data/base-magic-gear.ts`), além de 18 armas específicas, a Espada-Deus e 13 armaduras e escudos específicos (`data/base-magic-weapons-armors.ts`). Heróis de Arton (cap. 3): 17 armas e 10 armaduras e escudos específicos agora são peças de catálogo (antes ficavam sem espaços e não podiam ser escolhidas); acessórios e esotéricos ganharam 1 espaço. Ameaças de Arton (pp. 402–403): Chifre de Unicórnio, Fragmento de Filactério, Pilão Conspurcado, Amuleto do Abutre, Pistola Demoníaca, Uyzrrak Da'ukthra, Rompedor da Realidade e Grilhão de Descrença. Deuses de Arton: Armadura dos Neladriel Muhir (os itens litúrgicos e artefatos já existiam). Atlas de Arton e Deuses Menores não trazem itens mágicos com preço.
- **Armas e armaduras específicas** viram entradas de `weapons` e `armors` (com `magic: true` e `specific: true`), partindo do item base: os encantos e melhorias do nome (por exemplo "defensora", "reforçada", "de mitral") já estão somados em Defesa, penalidade e espaços. `attackBonus` e `damageBonus` entram nos ataques do PDF. Itens específicos não recebem encantos nem material especial.
- **Encantos** (`lib/rules/enchantments.ts`, `data/base-enchantments.ts`, `data/enchantments.ts`): 28 de armas e 25 de armaduras e escudos do Livro Base, mais os 76 de Heróis de Arton. Ficam em `enchantmentIds` de cada arma ou item geral e em `armorEnchantmentIds` e `shieldEnchantmentIds` do equipamento. Máximo de 3 encantos por peça; Energética, Lancinante, Magnífica e Guardião contam como dois; o pré-requisito é validado; Animado e Esmagador só em escudos. A tela mostra o item como menor, médio ou maior e o aumento de preço e de CD da Tabela 8-7.
- **O que entra na ficha**: Defesa (Defensor +2, Guardião +4, Defensora +2 com a arma empunhada), resistência a magia, redução de dano (geral, por tipo, e Invulnerável por peça), chance de ignorar dano extra (Fortificado, por peça), bônus de perícia (Acrobático, Sombrio, Protetor e os numéricos de Heróis) e bônus de ataque e dano (Formidável, Magnífica, Energética) no PDF. Ativações, magias, dano extra e efeitos de cena ficam só como texto.
- **Acúmulo** (p. 226): bônus de itens mágicos diferentes na mesma estatística não se acumulam; vale o maior. Isso vale para perícias, atributos, Defesa de acessórios e dos encantos. Os braceletes de bronze e de ouro ocupam o lugar do bônus da armadura (não se acumulam com ela, mas somam com outros itens). Os itens não mágicos continuam somando como antes.
- **Acessórios**: bônus de atributo, de resistência e de perícia, Defesa, +PV (Anel da Vitalidade), +PM (Anel da Energia, Fragmento de Filactério, Amuleto do Abutre), capacidade de carga (Mochila de Carga) e Robe do Arquimago (Defesa 5 + o maior círculo arcano, e metade disso em resistências). Itens vestidos contam no limite de 4 e os empunhados no de 2 mãos.

### Limitações conhecidas (itens mágicos)

- A criação de itens (CD de Ofício, custo em PM, preço de poções) é só informativa. Maldições e itens inteligentes continuam como dados de consulta.
- O bônus de atributo de acessórios vale sempre; o "só após um dia de uso" está no texto do item. Os manuais e tomos (+1 permanente) e as cartas do Baralho do Caos ficam só como texto.
- Bônus condicionais (Espada Baronial com código de conduta, Vingadora Sagrada para paladino, Couraça do Comando com Comandar, etc.) ficam no texto. A Espada Baronial só soma o +1 fixo.
- Encantos que alteram perícias de forma situacional (Escorregadio, Ancorada, Enraizada) e todos os encantos de esotéricos ficam descritivos.
- Peças com material embutido (adamante, mitral) já trazem os números prontos; a opção de material especial fica oculta para elas.
