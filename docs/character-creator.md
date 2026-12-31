# Criador de personagens de Tormenta20

Guia de uso, regras de uso, acessibilidade, verificação final e situação de licença do criador de personagens (`/entertainment/character-sheet`). Para a organização do código, consulte o [README da feature](../features/character-sheet/README.md); para os endpoints, o [guia da API](api/README.md).

## Como usar

1. **Criar ficha**: o passo a passo tem as etapas Identidade e raça, Atributos, Origem, Divindade, Escolhas da raça, Perícias, Equipamento, Parceiros e montaria e Revisão. Etapas que não se aplicam à raça ou à idade escolhida não aparecem. A etapa só avança quando não há pendências nela; é possível voltar e refazer qualquer etapa liberada. A perícia obrigatória da classe (Luta ou Pontaria, no guerreiro) é escolhida junto da classe, e os bônus de atributo da raça, na etapa Atributos: assim, a origem já mostra os poderes que o personagem pode ter. Dá para começar em um nível maior que 1.
2. **Ficha pronta**: abas Defesa, Poderes, Magias, Melhor amigo (só treinador) e Equipamento, perícias, parceiros e montarias, o nível, a experiência (que se edita ali mesmo), PV, PM e Defesa em destaque e a carga com o dinheiro. Na aba Equipamento, "Adicionar ou remover itens" abre o inventário para pôr, tirar, vestir e mudar quantidades sem voltar à criação; o dinheiro se edita ali mesmo. Cada poder, magia ou item abre no próprio lugar. Em "PV e PM", digitar `-5` ou `+3` e teclar Enter desconta ou soma, e um número sem sinal troca o valor (na experiência e no dinheiro também); atacar, lançar magias e ligar habilidades desconta os PM sozinho.
3. **Evoluir**: "Subir de nível" ou "Ver e editar todos os níveis", inclusive multiclasse.
4. **Levar a ficha**: "Exportar JSON", "Baixar PDF" (resumido, só nomes) e "Baixar PDF Completo" (com descrições).
5. **Importar**: "Importar ficha" (ou "Importar JSON", com uma ficha aberta) aceita só o JSON exportado pela própria ferramenta.
6. **Salvar** (só com conta): "Salvar" (depois da primeira vez, "Salvar alterações"); "Meus personagens" abre ou exclui os salvos. Numa ficha já salva, os PV, os PM, os efeitos ligados, a experiência, o equipamento e o dinheiro se salvam sozinhos.

## Regras de uso

| Regra                          | Valor                                                                                                    |
| ------------------------------ | -------------------------------------------------------------------------------------------------------- |
| Conta necessária               | Só para salvar. Criar, exportar, importar e baixar o PDF funcionam sem conta.                            |
| Personagens salvos por conta   | 10. Excluir um libera uma vaga.                                                                          |
| Tamanho de uma ficha           | Até 1 MB de JSON (arquivo importado ou salvo).                                                           |
| Quem vê os personagens salvos  | Só o dono. Outra conta recebe 404, igual a um personagem que não existe.                                 |
| Exclusão                       | Lógica (`deleted_at`): a ficha some da conta e deixa de contar no limite.                                |
| Rascunho de quem não tem conta | A ficha pronta fica no `localStorage` do navegador e pode ser retomada ou descartada.                    |
| Formato do arquivo             | `format: "tormenta20-character"` com `schemaVersion`; versão desconhecida é recusada.                    |
| Permissões                     | Toda conta ativada recebe `create/read/update/delete:character` (ver [autenticação](authentication.md)). |

O servidor revalida toda ficha com o mesmo schema da importação e recalcula `sources` e `summary`; campos enviados a mais são ignorados. `sources` lista cada livro cujas regras a ficha usa (raça, classe, poderes, magias, itens e materiais); veja [livros e suplementos](../features/character-sheet/README.md#livros-e-suplementos).

## Acessibilidade e responsividade

Verificado na revisão final:

- **Teclado**: os assistentes (criação e evolução) e os modais recebem o foco ao abrir, mantêm o Tab dentro deles e devolvem o foco a quem os abriu. Depois de excluir um personagem ou remover um parceiro, o foco vai para a lista. Uma área de texto que rola também recebe o foco, com contorno visível. `Esc` pede a confirmação de descarte nos assistentes e fecha uma lista aberta antes de qualquer outra coisa. As listas de escolha abrem pelo teclado, as setas percorrem as opções e o foco volta ao botão ao escolher.
- **Leitor de tela**: os passos do assistente têm nome ("Etapa 3: Origem (concluída)"), inclusive no celular, onde a lista de passos rola para o lado; a revisão é uma região rolável com foco; as pendências aparecem no topo da revisão.
- **Contraste**: botões e textos, inclusive os de sucesso, atingem 4,5:1 nos temas claro e escuro.
- **Alvos de toque**: os botões de seta do menu do cabeçalho passaram a ter ao menos 24 px.
- **Responsivo**: sem rolagem horizontal em 320, 360, 768 e 1280 px. Até 1280 px, a barra de ações da ficha vira o botão "Nova" e o menu "Ações" (as demais ações, inclusive "Salvar"). Até 900 px, a ficha se divide nas abas "Informações" e "Perícias". Quando os nomes das abas Defesa, Poderes, Magias, Melhor amigo e Equipamento não cabem no cartão, só a aberta mostra o nome; as outras mostram o ícone, e o nome continua disponível para o leitor de tela. O menu abre por clique ou Enter, fecha com `Esc` (que devolve o foco ao botão), clique fora ou ao escolher um item.
- Uma varredura com o axe-core (WCAG 2.2 AA) das telas vazia, assistente, ficha (todas as abas), "Meus personagens", evolução e modais, nos dois temas, não encontrou violações.

O que uma varredura automática não cobre e continua sendo conferido à mão: ordem de leitura com NVDA/VoiceOver e uso real em celular.

## Roteiro de verificação de ponta a ponta

Visitante:

1. Abrir `/entertainment/character-sheet`, importar um JSON e conferir o nível com a experiência, as abas e, na aba Equipamento, a barra de carga (amarela perto do limite, vermelha quando passa) e o dinheiro.
2. Baixar o JSON, o PDF resumido e o PDF completo.
3. Rolar um atributo, uma perícia, um ataque (o mesmo botão rola o dano), lançar uma magia e abrir as "Ferramentas de mesa". Conferir que os PM caem, que "Desfazer" volta e que "Descansar" recupera.
4. Conferir que não há botão "Salvar" e que recarregar a página mostra "Retomar" e "Descartar" (a ficha fica guardada como rascunho no navegador).
5. "Nova" limpa o rascunho.

Logado:

1. Usar "Salvar", alterar a ficha e usar "Salvar alterações" (atualiza o mesmo personagem, sem duplicar).
2. Tirar PV de uma ficha salva, esperar uns segundos e recarregar: o valor continua.
3. "Meus personagens": abrir restaura a ficha; excluir pede confirmação.
4. Chegar a 10 personagens: o 11º é recusado com a mensagem do limite.
5. Trocar a classe de uma ficha aberta e concluir a revisão sem pendências.

Os testes automatizados ficam em `tests/unit/features/character-sheet` e `tests/integration/api/v1/characters`.

## Licença e uso das marcas

**Situação a resolver antes de divulgar o site.** A Jambô passou a licenciar Tormenta20 pela [Licença Aberta da Jambô](https://jamboeditora.com.br/licenca-aberta/) (versão 1.0, atualizada em 24/06/2026), que substitui o uso da OGL do d20. Pelo texto da licença (cláusula 2.2.1), ela "não permite publicações em aplicativos, sites e plataformas de jogo virtuais (VTTs)"; as exceções da cláusula 5 são trechos em redes sociais e vídeos, e fichas de personagem com campos preenchíveis em mídias virtuais, sem reproduzir trechos do material oficial. Como o criador é um site que aplica as regras e exibe descrições de poderes e magias, ele não parece coberto por essa licença. A licença também exige o aviso "publicado sob a Licença Aberta da Jambô" e o selo, o que só pode ser usado por quem está de fato licenciado.

Por isso, o texto atual da ferramenta **não afirma** que ela é publicada sob a Licença Aberta nem que usa as marcas com permissão. Ele diz apenas que é uma ferramenta gratuita e não oficial, que Tormenta20 e Jambô Editora são marcas da Jambô Editora Ltda. e que não há afiliação ou endosso. O PDF traz um aviso curto no rodapé: "Tormenta20 é marca da Jambô Editora. Ficha gerada por ferramenta não oficial."

Caminhos possíveis: pedir à Jambô uma autorização específica para esta ferramenta; ou reduzir o escopo ao que a licença permite (ficha com campos preenchíveis, sem as descrições do livro). Esta seção descreve o que o texto da licença diz e não é parecer jurídico.
