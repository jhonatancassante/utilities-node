import type { ItemEffects } from "@/features/character-sheet/lib/rules/data/items.ts";

// Efeitos dos novos itens gerais de Heróis de Arton (pp. 227–238), em texto
// parafraseado. Só itens com benefício fixo recebem `slot` e bônus numéricos;
// o restante depende de ação, cena ou situação e fica no texto.
export const heroesOfArtonItemEffects: Readonly<Record<string, ItemEffects>> =
  Object.freeze({
    abacus: {
      effect:
        "Exige treinamento em Conhecimento. Em testes de Ofício para sustento você recebe TO em vez de T$; com Poder Monetário, o limite diário de TO gastos aumenta em +2.",
    },
    hourglass: {
      effect:
        "Um ciclo equivale a uma hora. Ao escolher 10 em Ofício (alquimista), você considera o d20 como 12 automático.",
    },
    "tea-set": {
      effect:
        "Uma vez por cena, +1d4 em um teste de Diplomacia ou Enganação com alguém que esteja tomando chá com você.",
    },
    astrolabe: {
      effect:
        "Você pode usar Conhecimento no lugar de Sobrevivência para orientar-se.",
    },
    "backpack-frame": {
      effect:
        "Faz a mochila de aventureiro aumentar a capacidade de carga em 6 espaços (em vez de 2), mas a ação para sacar itens aumenta em um passo.",
    },
    "badger-wings": {
      effect:
        "Mochila com asas retráteis. Estender as asas é ação de movimento (você ocupa o espaço de uma categoria de tamanho maior). Para sair do chão, teste de Atletismo para saltar (CD 15): voo de 12m por 1 rodada, +1 rodada a cada 5 pontos acima da CD (+5 no teste ao saltar de lugar elevado). Ao fim, você plana como em Queda Suave. Voando, você fica vulnerável e em condição ruim para lançar magias (ignora com treinamento em Pilotagem).",
    },
    "ornate-scabbard": {
      effect:
        "Permite usar armas como parte de um traje da corte, sem chamar atenção em bailes, festas e encontros da nobreza.",
    },
    compass: {
      effect:
        "Em testes de Sobrevivência para orientar-se, você rola dois dados e usa o melhor.",
    },
    "utility-belt": {
      slot: "worn",
      effect:
        "Vestindo o cinto, você saca e guarda engenhocas como ação livre.",
    },
    "military-decoration": {
      slot: "worn",
      effect:
        "Preço 0: é conquistada, não comprada. Concedida por um reino ou igreja. Ostentando-a, no início de cada combate você recebe PV temporários iguais a 3x o patamar em que foi conquistada (6 PV para patamar veterano), cumulativos com outros bônus e condecorações.",
    },
    "false-tooth": {
      effect:
        "Carrega um preparado alquímico consumível ou uma poção sem ocupar espaço e permite ingeri-lo como ação de movimento. Quebrar o dente para ingerir o conteúdo o perde. Só um por vez.",
    },
    "anatomical-diagram": {
      effect: "Com Ataque Furtivo, você recebe +1 na margem de ameaça.",
    },
    "reflector-mirror": {
      effect:
        "Ação de movimento e teste de Ladinagem oposto a Reflexos de uma criatura em alcance curto: se vencer, ela fica desprevenida contra seu próximo ataque até o fim do seu próximo turno. Uma vez por cena.",
    },
    stethoscope: {
      effect:
        "Ação padrão e teste de Investigação para ajudar a si mesmo e aplicar o bônus a um teste de Cura, ou de Ladinagem para abrir fechadura ou sabotar, até o fim do seu próximo turno.",
    },
    caltrops: {
      effect:
        "Ação padrão para cobrir um quadrado de até 3m adjacente. Quem pisa sofre 1d4 de perfuração e fica lento até o fim do próximo turno.",
    },
    "beloved-favor": {
      slot: "worn",
      effect:
        "Preço 0: não pode ser comprado nem fabricado: precisa ser dado espontaneamente. Fornece +2 PM, cumulativo com outros itens. Para de funcionar se vocês se desentenderem.",
    },
    "focus-lantern": {
      effect: "Funciona como lampião, mas concentra a luz em um cone de 24m.",
    },
    fan: {
      effect:
        "Uma vez por cena, ao fazer um teste de Vontade você pode usar Carisma em vez de Sabedoria.",
    },
    "anti-nimb-book": {
      effect:
        "Gaste 1 minuto e 1 PM para substituir testes de Jogatina por testes de Conhecimento até o fim da cena. Cassinos e grupos podem bani-lo do jogo.",
    },
    "magnifying-glass": {
      effect:
        "Em testes de Investigação para procurar, rola dois dados e usa o melhor.",
    },
    map: {
      effect:
        "Mapa de uma região (definida pelo mestre). +5 em Sobrevivência para orientar-se nela.",
    },
    "spring-mechanism": {
      slot: "worn",
      effect:
        "Preso ao antebraço, guarda uma arma leve ocultável; ao ativá-lo você a saca como ação livre e ela recebe a qualidade surpreendente nesse ataque.",
    },
    "discreet-backpack": {
      slot: "worn",
      effect:
        "Compartimento oculto para 1 espaço de itens, com +5 em Ladinagem para ocultá-los. Deve ser vestida, mas não ocupa espaço de carga.",
    },
    clipboard: {
      effect:
        "Você pode fazer testes de Nobreza para etiqueta mesmo sem treinamento.",
    },
    signet: {
      effect:
        "Reduz em –1 PM o custo de Autoridade Feudal, Favor e de outras habilidades em que seu símbolo pessoal tenha peso.",
    },
    "hunting-whistle": {
      slot: "worn",
      skillBonuses: {
        animalHandling: 1,
      },
      effect:
        "+1 em Adestramento e permite usar manejar animal com um parceiro não inteligente (Int –4 ou –5) como ação livre uma vez por rodada.",
    },
    "marked-deck": {
      effect:
        "+2 em testes de Jogatina com cartas. Rolando 1 natural, você é descoberto.",
    },
    "surgical-mirror": {
      effect:
        "Você não sofre a penalidade de –5 em testes de Cura em si mesmo.",
    },
    standard: {
      slot: "held",
      hands: 1,
      effect:
        "Empunhado com uma mão: seus capangas recebem +1 na Defesa e em rolagens de dano.",
    },
    "portable-standard": {
      effect:
        "Como o estandarte, mas nas costas (penalidade de armadura –2) ou preso à montaria (conta como item vestido dela). Deixa as mãos livres.",
    },
    "prefab-mold": {
      effect:
        "Existe um molde por escola de magia. Reduz para três dias o tempo de fabricação de uma engenhoca que simule magia da escola.",
    },
    "deheoni-bugle": {
      slot: "held",
      hands: 1,
      effect:
        "Criaturas a sua escolha sob efeito de sua Inspiração recebem +1 adicional em testes de resistência.",
    },
    "heptatonic-zither": {
      slot: "held",
      hands: 2,
      effect:
        "Criaturas a sua escolha sob efeito de sua Inspiração recebem +2 na CD da primeira habilidade mágica que usarem.",
    },
    "doherimm-cornamuse": {
      slot: "worn",
      hands: 1,
      effect:
        "É vestida, não empunhada (precisa de uma mão livre). Vestindo-a, o custo de Inspiração cai –1 PM, mas você sofre –2 na Defesa.",
    },
    "sar-allan-flute": {
      slot: "held",
      hands: 1,
      effect:
        "+5 no teste de Atuação para usar uma Música de bardo contra criaturas reptilianas (cobras, nagahs, medusas, trogs etc.).",
    },
    bagpipes: {
      slot: "held",
      hands: 2,
      effect:
        "Ao usar Inspiração, teste de Atuação (CD 20 + PM gastos): se passar, o bônus aumenta em +1; se falhar, a habilidade não tem efeito (PM gastos).",
    },
    "tortoise-lyre": {
      slot: "held",
      hands: 2,
      effect:
        "Suas Músicas e magias de bardo de cura recuperam +1 PV por dado de cura.",
    },
    marionettes: {
      slot: "held",
      hands: 2,
      effect:
        "Contam como instrumento. +2 no teste oposto de Atuação para Música: Balada Fascinante e Fascinar em Massa, e na CD de Manipular e Manipular em Massa.",
    },
    "road-tambourine": {
      slot: "held",
      hands: 1,
      effect:
        "Mantenha a concentração em uma Música de bardo com ação de movimento em vez de padrão.",
    },
    "martial-drum": {
      slot: "held",
      hands: 1,
      effect:
        "Criaturas a sua escolha sob efeito de sua Inspiração recebem +3m em deslocamento.",
    },
    "tapistan-trumpet": {
      slot: "held",
      hands: 1,
      effect:
        "Cada criatura a sua escolha sob efeito de sua Inspiração recebe uma ação de movimento extra no próximo turno.",
    },
    "soprano-violin": {
      slot: "held",
      hands: 2,
      effect:
        "Cada criatura a sua escolha sob efeito de sua Inspiração recebe +1d4 em seu próximo teste de perícia (exceto ataque).",
    },
    "forge-apron": {
      slot: "worn",
      effect:
        "Você pode perder 1d6 PV para receber +1 em um teste de Ofício (cumulativo com outros itens).",
    },
    nightgown: {
      slot: "worn",
      effect:
        "Dormir com o camisolão e nenhum outro item vestido transforma descanso confortável em luxuoso.",
    },
    "epaulette-cape": {
      slot: "worn",
      effect: "Vestindo-a, sua armadura conta como traje da corte.",
    },
    "gadget-coat": {
      slot: "worn",
      armorPenalty: -2,
      effect:
        "Aumenta sua capacidade de carga em 4 espaços (ela própria não ocupa espaço). Penalidade de armadura –2 e não pode ser usada com armadura.",
    },
    "plumed-hat": {
      slot: "worn",
      effect:
        "Na primeira rodada de combate, uma ação de movimento para saudar os inimigos concede 1 PM temporário até o fim da cena.",
    },
    "light-helmet": {
      slot: "worn",
      effect:
        "Fortificação 25%, mas –2 em Iniciativa e Percepção (anulado com proficiência em armaduras pesadas).",
    },
    "heavy-helmet": {
      slot: "worn",
      effect:
        "Fortificação 50%, mas –5 em Iniciativa e Percepção (–2 com proficiência em armaduras pesadas).",
    },
    "leather-jacket": {
      slot: "worn",
      effect:
        "+1 em Investigação para interrogar, gastando metade do dinheiro (arredondado para cima).",
    },
    "falconry-glove": {
      slot: "worn",
      effect: "+2 em Adestramento com pássaros e criaturas semelhantes.",
    },
    "magnetic-glove": {
      slot: "worn",
      effect:
        "Vítima de Ladinagem para punga sofre –5 no teste de Percepção para notar.",
    },
    "mouth-mask": {
      slot: "worn",
      effect:
        "Quem a vê precisa passar em Percepção (CD 25) para descrever o usuário depois.",
    },
    "full-mask": {
      slot: "worn",
      effect:
        "Escolha uma perícia baseada em Carisma: +1 nela, de acordo com a forma da máscara.",
    },
    "ball-mask": {
      slot: "worn",
      effect:
        "Uma vez por cena, em um baile ou situação apropriada, colocar ou trocar a máscara permite repetir um teste de Diplomacia ou Enganação.",
    },
    "welding-mask": {
      slot: "worn",
      effect:
        "Ao fazer Ofício, você pode fazer um teste de Percepção para ajudar a si mesmo e aplicar o bônus.",
    },
    monocle: {
      slot: "worn",
      effect: "Ao usar Orgulho em um teste de Vontade, o bônus aumenta em +2.",
    },
    "aeronaut-goggles": {
      slot: "worn",
      skillBonuses: {
        piloting: 1,
      },
      effect: "+1 em Pilotagem (cumulativo com outros itens).",
    },
    palmars: {
      slot: "worn",
      effect:
        "Impede empunhar itens nas duas mãos, mas em testes de natação bem-sucedidos você avança o deslocamento inteiro (em vez de metade).",
    },
    wig: {
      slot: "worn",
      effect:
        "Carisma menor que 0 conta como 0 para perícias baseadas em Carisma (exceto Adestramento) durante uma cena; depois, 1 hora e T$ 10 para recolocar.",
    },
    rondel: {
      slot: "worn",
      effect:
        "Aumenta o bônus na Defesa da armadura em +1, mas impõe –2 em ataques (anulado com proficiência em armaduras pesadas).",
    },
    "elegant-robe": {
      slot: "worn",
      effect:
        "+5 em Diplomacia dentro de uma de suas estruturas (base, negócio, domínio). Sem benefício se vestir item com bônus em perícias de Força, Destreza ou Constituição, ou armadura.",
    },
    ruff: {
      slot: "worn",
      effect: "Com um traje da corte, o traje fornece +1 em Diplomacia.",
    },
    "comfortable-shoes": {
      slot: "worn",
      effect: "Você ignora o primeiro teste de Fortitude para marcha forçada.",
    },
    "high-heels": {
      slot: "worn",
      effect:
        "Deslocamento –1,5m e falha automática em marcha forçada. Uma vez por cena, caminhar na frente de uma criatura (ação completa) permite usar Atraente contra ela pelo resto da cena (ou bônus +5 se já tiver o poder).",
    },
    "padded-garment": {
      slot: "worn",
      effect:
        "Sob armadura, aumenta a penalidade de armadura em –2, mas reduz em –1 o multiplicador de crítico de ataques sofridos (mínimo x2).",
    },
    "mystic-compass": {
      slot: "held",
      hands: 1,
      effect:
        "Ao lançar magia com efeito em área, você pode excluir um alvo da área afetada.",
    },
    "summoner-flute": {
      slot: "held",
      hands: 1,
      effect:
        "Ao lançar magia que conjura capangas, você conjura um capanga adicional do mesmo tipo.",
    },
    "oneiric-mandala": {
      slot: "held",
      hands: 1,
      effect:
        "Quando ao menos um inimigo falha no teste de Vontade de uma de suas magias, você recebe 1 PM temporário (limitado pelo total de PM da magia).",
    },
    "armament-wand": {
      slot: "held",
      hands: 1,
      effect: "Aumenta em +2 o bônus de dano do poder Arcano de Batalha.",
    },
    "concentrated-acid": {
      effect:
        "Como ácido, mas o alvo sofre 4d8 de ácido e fica vulnerável até o fim da cena (Reflexos CD Des reduz à metade e evita a condição).",
    },
    analgesic: {
      effect:
        "Ação padrão; role 2d4: é o máximo de PM que você pode gastar com a dose. Até o fim da cena ou até esse máximo, ao sofrer dano você pode gastar 1 PM para reduzi-lo em 5.",
    },
    "gury-popper": {
      effect:
        "Empunhado e arremessado (ação padrão, alcance curto): criaturas a até 3m sofrem 4d6 de impacto e ficam surdas (Fortitude CD Des reduz à metade e evita a condição).",
    },
    "eternal-ice-extract": {
      effect:
        "Ação padrão, criatura em alcance curto: 2d12 de frio e lenta por 1 rodada (Reflexos CD Des reduz à metade e evita a condição).",
    },
    "oxxdon-extract": {
      effect:
        "Arremessado em quadrado de 1,5m (alcance curto): objetos não mágicos de metal na área são destruídos e criaturas de metal ficam fatigadas (Fortitude CD Des evita). Remover a fadiga exige 1 hora, T$ 50 e Ofício (artesão) CD 20.",
    },
    "abyssal-flask": {
      effect:
        "Proibido no Reinado. Criaturas a até 3m do ponto (alcance curto) sofrem 6d6 de fogo e ficam em chamas (Reflexos CD Des reduz à metade e evita). As chamas causam 2d6 por rodada e exigem ação completa e Reflexos CD 20 (ou água) para apagar.",
    },
    "ash-powder": {
      effect:
        "Uma dose dá +5 em um teste de Ladinagem para abrir fechaduras ou sabotar (cumulativo com outros itens).",
    },
    "appearing-powder": {
      effect:
        "Ação padrão, ponto em alcance curto: criaturas invisíveis a até 3m deixam de estar invisíveis e têm camuflagem leve. Removê-lo leva 1 minuto.",
    },
    "lingering-slime": {
      effect:
        "Ação padrão, criatura em alcance curto: 4d4 de ácido e enredada (Fortitude CD Des reduz à metade e evita). Soltar-se: ação padrão e Atletismo contra a CD.",
    },
    "reflective-crystal": {
      effect:
        "Ao lançar magia de adivinhação, +1 na Defesa pela duração da magia.",
    },
    "ghostly-essence": {
      effect: "A magia ignora 5 pontos da RD de todas as criaturas afetadas.",
    },
    "leaping-nut": {
      effect:
        "Após lançar a magia, você pode se teletransportar para qualquer espaço desocupado em 4,5m.",
    },
    "hyninn-fang": {
      effect:
        "25% de chance de ignorar ataques e efeitos (inclusive de área) por 1 rodada.",
    },
    "hemorrhagic-mold": {
      effect:
        "Contato: vítima fica sangrando e a CD para remover a condição aumenta em +5.",
    },
    "oneiric-smoke": {
      effect:
        "Inalação, resistido com Vontade: fascinada por 3 rodadas (ofuscada por 1 rodada), só uma vez por cena.",
    },
    "sluggish-gas": {
      effect: "Inalação: vítima fica vulnerável por 1 rodada.",
    },
    "necrotic-sap": {
      effect:
        "Contato: perde 2d6 PV por rodada durante 3 rodadas; os PV perdidos só voltam com efeitos mágicos de luz.",
    },
    "light-catcher": {
      effect:
        "Aparato de engenhoca: acoplado, não ocupa espaço (solto, ocupa 1). Usar um aparato aumenta a CD de ativação em +2 (dois aparatos, +5); cada engenhoca aceita até dois. Fabricação: Ofício (engenhoqueiro) CD 20. Toda cura de luz da engenhoca aumenta em +1 por dado (só engenhocas de cura de luz).",
    },
    switcher: {
      effect:
        "Aparato de engenhoca: acoplado, não ocupa espaço (solto, ocupa 1). Usar um aparato aumenta a CD de ativação em +2 (dois aparatos, +5); cada engenhoca aceita até dois. Fabricação: Ofício (engenhoqueiro) CD 20. Diminui em –1 PM o custo total dos aprimoramentos da engenhoca.",
    },
    "converter-feeder": {
      effect:
        "Aparato de engenhoca: acoplado, não ocupa espaço (solto, ocupa 1). Usar um aparato aumenta a CD de ativação em +2 (dois aparatos, +5); cada engenhoca aceita até dois. Fabricação: Ofício (engenhoqueiro) CD 20. Comporta três doses de essência de mana (ou preparados que deem PM): ao ativar, você gasta um e usa os PM para aprimoramentos e sustentação.",
    },
    "automation-engine": {
      effect:
        "Aparato de engenhoca: acoplado, não ocupa espaço (solto, ocupa 1). Usar um aparato aumenta a CD de ativação em +2 (dois aparatos, +5); cada engenhoca aceita até dois. Fabricação: Ofício (engenhoqueiro) CD 20. Em engenhoca de magia sustentada, ela não conta no limite de magias sustentadas (uma por vez). Pré-requisito: conversor-alimentador.",
    },
    "upgrade-hold": {
      effect:
        "Aparato de engenhoca: acoplado, não ocupa espaço (solto, ocupa 1). Usar um aparato aumenta a CD de ativação em +2 (dois aparatos, +5); cada engenhoca aceita até dois. Fabricação: Ofício (engenhoqueiro) CD 20. Permite instalar melhorias de outros itens na engenhoca, com as regras e custos normais. Cada espera instala uma melhoria.",
    },
    stabilizer: {
      effect:
        "Aparato de engenhoca: acoplado, não ocupa espaço (solto, ocupa 1). Usar um aparato aumenta a CD de ativação em +2 (dois aparatos, +5); cada engenhoca aceita até dois. Fabricação: Ofício (engenhoqueiro) CD 20. Aumenta em +2 a CD para resistir ao efeito da engenhoca.",
    },
    "overload-stimulator": {
      effect:
        "Aparato de engenhoca: acoplado, não ocupa espaço (solto, ocupa 1). Usar um aparato aumenta a CD de ativação em +2 (dois aparatos, +5); cada engenhoca aceita até dois. Fabricação: Ofício (engenhoqueiro) CD 20. Aumenta o dano da engenhoca em +1 dado (só engenhocas que causam dano).",
    },
    "rope-trigger": {
      effect:
        "Aparato de engenhoca: acoplado, não ocupa espaço (solto, ocupa 1). Usar um aparato aumenta a CD de ativação em +2 (dois aparatos, +5); cada engenhoca aceita até dois. Fabricação: Ofício (engenhoqueiro) CD 20. Só em engenhoca de execução padrão: ativa-a com ação de movimento, mas dar corda de novo é ação completa.",
    },
    gyroscope: {
      effect:
        "Aparato de engenhoca: acoplado, não ocupa espaço (solto, ocupa 1). Usar um aparato aumenta a CD de ativação em +2 (dois aparatos, +5); cada engenhoca aceita até dois. Fabricação: Ofício (engenhoqueiro) CD 20. Você não aplica a penalidade de armadura da armadura nos testes de ativação (outras fontes continuam).",
    },
    "convergence-link": {
      effect:
        "Aparato de engenhoca: acoplado, não ocupa espaço (solto, ocupa 1). Usar um aparato aumenta a CD de ativação em +2 (dois aparatos, +5); cada engenhoca aceita até dois. Fabricação: Ofício (engenhoqueiro) CD 20. Acoplada a exatamente duas engenhocas: contam como uma no limite, mas ativada uma, a outra não pode ser ativada na mesma cena; em cenas seguintes, ativar a outra dissipa o efeito da anterior.",
    },
    "portability-refit": {
      effect:
        "Aparato de engenhoca: acoplado, não ocupa espaço (solto, ocupa 1). Usar um aparato aumenta a CD de ativação em +2 (dois aparatos, +5); cada engenhoca aceita até dois. Fabricação: Ofício (engenhoqueiro) CD 20. A engenhoca se funde a um item de vestuário: não ocupa espaço e, enquanto o item está vestido, conta como vestida (sem contar no limite). Só uma por vez.",
    },
    "activation-sequencer": {
      effect:
        "Aparato de engenhoca: acoplado, não ocupa espaço (solto, ocupa 1). Usar um aparato aumenta a CD de ativação em +2 (dois aparatos, +5); cada engenhoca aceita até dois. Fabricação: Ofício (engenhoqueiro) CD 20. Acoplado a três engenhocas: uma vez por cena, ação completa; no início de cada um dos próximos turnos, uma delas é ativada como ação livre, na ordem definida. Falha em um teste encerra a sequência.",
    },
    "cooling-system": {
      effect:
        "Aparato de engenhoca: acoplado, não ocupa espaço (solto, ocupa 1). Usar um aparato aumenta a CD de ativação em +2 (dois aparatos, +5); cada engenhoca aceita até dois. Fabricação: Ofício (engenhoqueiro) CD 20. Uma vez por dia, ação completa e 1 PM reduzem em –5 a CD de ativação da engenhoca.",
    },
    "safety-suppressor": {
      effect:
        "Aparato de engenhoca: acoplado, não ocupa espaço (solto, ocupa 1). Usar um aparato aumenta a CD de ativação em +2 (dois aparatos, +5); cada engenhoca aceita até dois. Fabricação: Ofício (engenhoqueiro) CD 20. Uma vez por cena, a engenhoca não enguiça com uma falha no teste de ativação.",
    },
    "mystic-transformer": {
      effect:
        "Aparato de engenhoca: acoplado, não ocupa espaço (solto, ocupa 1). Usar um aparato aumenta a CD de ativação em +2 (dois aparatos, +5); cada engenhoca aceita até dois. Fabricação: Ofício (engenhoqueiro) CD 20. Permite acoplar um item esotérico à engenhoca, fornecendo seus benefícios à magia simulada (sem empunhar). Acoplar ou remover leva 1 hora.",
    },
    "celestial-berry-stew": {
      effect: "Todo dano de queda que você sofre é reduzido em –1d6.",
    },
    "pepper-stew": {
      effect: "+1 em Fortitude (cumulativo com bônus de outros itens).",
    },
    "shadow-delicacy": {
      effect: "Você ignora os próximos 10 pontos de dano de trevas que sofrer.",
    },
    "troll-drool": {
      effect:
        "Bebida: benefícios duram 1 dia e se acumulam com outros de alimentação. +1d4 em um teste a sua escolha até o fim do dia. Não alcoólica: sem teste de Fortitude.",
    },
    "burnt-beard": {
      effect:
        "Bebida: benefícios duram 1 dia e se acumulam com outros de alimentação. Redução de dano 2. Fortitude CD 20 se alcoólica (+5 por dose extra no dia): falha deixa embriagado (–2 em Destreza e Carisma), depois bebum (desprevenido, –5), depois inconsciente.",
    },
    "deheoni-beer": {
      effect:
        "Bebida: benefícios duram 1 dia e se acumulam com outros de alimentação. +1 em testes de resistência. Fortitude CD 15 se alcoólica (+5 por dose extra no dia): falha deixa embriagado (–2 em Destreza e Carisma), depois bebum (desprevenido, –5), depois inconsciente.",
    },
    dilinium: {
      effect:
        "Bebida: benefícios duram 1 dia e se acumulam com outros de alimentação. Seu limite de gasto de PM aumenta em +1. Não pode ser fabricado. Fortitude CD 20 se alcoólica (+5 por dose extra no dia): falha deixa embriagado (–2 em Destreza e Carisma), depois bebum (desprevenido, –5), depois inconsciente.",
    },
    "black-grog": {
      effect:
        "Bebida: benefícios duram 1 dia e se acumulam com outros de alimentação. Ao usar Audácia, o bônus aumenta em +1. Fortitude CD 15 se alcoólica (+5 por dose extra no dia): falha deixa embriagado (–2 em Destreza e Carisma), depois bebum (desprevenido, –5), depois inconsciente.",
    },
    "red-grog": {
      effect:
        "Bebida: benefícios duram 1 dia e se acumulam com outros de alimentação. Você pode usar Audácia para testes de ataque. Fortitude CD 20 se alcoólica (+5 por dose extra no dia): falha deixa embriagado (–2 em Destreza e Carisma), depois bebum (desprevenido, –5), depois inconsciente.",
    },
    "howling-mead": {
      effect:
        "Bebida: benefícios duram 1 dia e se acumulam com outros de alimentação. +2 em rolagens de dano corpo a corpo. Fortitude CD 20 se alcoólica (+5 por dose extra no dia): falha deixa embriagado (–2 em Destreza e Carisma), depois bebum (desprevenido, –5), depois inconsciente.",
    },
    "fey-liqueur": {
      effect:
        "Bebida: benefícios duram 1 dia e se acumulam com outros de alimentação. Escolha uma habilidade: o custo para ativá-la diminui –1 PM. Fortitude CD 25 se alcoólica (+5 por dose extra no dia): falha deixa embriagado (–2 em Destreza e Carisma), depois bebum (desprevenido, –5), depois inconsciente.",
    },
    "ahlenian-cider": {
      effect:
        "Bebida: benefícios duram 1 dia e se acumulam com outros de alimentação. +2 em testes de perícias originalmente baseadas em Carisma. Fortitude CD 15 se alcoólica (+5 por dose extra no dia): falha deixa embriagado (–2 em Destreza e Carisma), depois bebum (desprevenido, –5), depois inconsciente.",
    },
    "pruss-wine": {
      effect:
        "Bebida: benefícios duram 1 dia e se acumulam com outros de alimentação. 3 PM temporários. Fortitude CD 15 se alcoólica (+5 por dose extra no dia): falha deixa embriagado (–2 em Destreza e Carisma), depois bebum (desprevenido, –5), depois inconsciente.",
    },
    "elven-wine": {
      effect:
        "Bebida: benefícios duram 1 dia e se acumulam com outros de alimentação. +1 na CD para resistir a suas habilidades. Fortitude CD 20 se alcoólica (+5 por dose extra no dia): falha deixa embriagado (–2 em Destreza e Carisma), depois bebum (desprevenido, –5), depois inconsciente.",
    },
    "light-mount-armor": {
      effect:
        "Vestida pela montaria: aumenta um bônus numérico dela em +1 (fixo) ou um passo (rolado).",
    },
    "heavy-mount-armor": {
      effect:
        "Como a leve, mas +2 ou dois passos; reduz o deslocamento da montaria em –3m. Montarias voadoras não podem usá-la.",
    },
    "namalkah-harness": {
      effect:
        "Item vestido do animal de tração: aumenta em +3m o deslocamento de um veículo de tração animal.",
    },
    caparison: {
      effect:
        "A montaria que o veste fornece +1 em Diplomacia e Intimidação (além de seus benefícios).",
    },
    stirrups: {
      effect:
        "Vestido pela montaria: ao fazer uma investida montada você causa +1d8 de dano.",
    },
    "mount-ornament": {
      effect:
        "Uma vez por cena, montado e treinado em Cavalgar, você pode se exibir e receber +1d4 em um teste de perícia baseada em Carisma.",
    },
    barge: {
      effect:
        "Veículo (regras de veículos, pp. 241–243). Enorme; natação 6m; Defesa 10 (+ Des do piloto); 120 PV; RD 5; 15 criaturas Médias ou 300 espaços. Piloto e 10 tripulantes. Um mastro de vela quadrangular com remos; navega em rios e mar aberto.",
    },
    "war-chariot": {
      effect:
        "Veículo (regras de veículos, pp. 241–243). Grande; 12m; Defesa 12 (+ Des do piloto); 75 PV; RD 5; 2 criaturas Médias ou 40 espaços; cobertura leve. Puxada por dois cavalos. Conduzindo-a, você faz investidas como se montado e os tripulantes não sofrem penalidade ao atacar com armas de arremesso em movimento.",
    },
    "goblin-airship": {
      effect:
        "Veículo (regras de veículos, pp. 241–243). Enorme; voo 12m; Defesa 5 (+ Des do piloto); 180 PV; 16 criaturas Médias ou 320 espaços. Pode receber armas como balestras e canhões. Mesmas regras de queda e reparos do balão goblin.",
    },
    raft: {
      effect:
        "Veículo (regras de veículos, pp. 241–243). Grande; natação 9m; Defesa 6 (+ Des do piloto); 50 PV; RD 5; 4 criaturas Médias ou 80 espaços. Piloto e um tripulante para a vela.",
    },
    "sailing-ship": {
      effect:
        "Veículo (regras de veículos, pp. 241–243). Colossal; natação 12m; 220 PV; RD 5; 60 criaturas Médias ou 1.200 espaços. Exige piloto, navegador, capitão e 30 tripulantes.",
    },
    "hot-bath": {
      effect:
        "+1d6 no próximo teste de resistência feito até o fim do próximo dia (cumulativo com bônus de outros itens).",
    },
    "waxed-moustache": {
      effect:
        "Dura 1 dia. A primeira criatura inteligente que usar um efeito com teste de Vontade contra você em uma cena faz ela própria Vontade (CD Car); se falhar, perde sua ação. Treinado em Ofício (barbeiro) encera por T$ 2 e 1 hora.",
    },
    "martial-instruction": {
      effect:
        "Role 1d4: você recebe o resultado em d4 de auxílio até o fim da aventura, para somar a testes de ataque (cumulativo com outros itens).",
    },
    "professional-makeup": {
      effect:
        "Dura 1 dia. No primeiro teste de Diplomacia para mudar atitude de cada cena, você rola dois dados e usa o melhor.",
    },
    opera: {
      effect:
        "Se for treinado em Atuação ou Conhecimento e assistir, seu total de PM aumenta em +1d4 até o fim da aventura.",
    },
    "informative-soiree": {
      effect:
        "Role 1d4: você recebe o resultado em d4 de auxílio até o fim da aventura, para somar a testes de Conhecimento ou Nobreza.",
    },
    "mercenary-apprentice-mage": {
      effect:
        "Mercenário contratado por uma cena como parceiro (Tormenta20, p. 260): conta no limite de parceiros, só dá benefício quando você pede e vai embora depois. Triplo do preço para uma aventura inteira. Magivocador iniciante. Estudioso das artes arcanas; ajuda com magias sem lançar feitiços sozinho.",
    },
    "mercenary-herald": {
      effect:
        "Mercenário contratado por uma cena como parceiro (Tormenta20, p. 260): conta no limite de parceiros, só dá benefício quando você pede e vai embora depois. Triplo do preço para uma aventura inteira. Ajudante (Diplomacia, Intuição e Nobreza) veterano. Servo treinado para anunciá-lo.",
    },
    "mercenary-crossbowman": {
      effect:
        "Mercenário contratado por uma cena como parceiro (Tormenta20, p. 260): conta no limite de parceiros, só dá benefício quando você pede e vai embora depois. Triplo do preço para uma aventura inteira. Atirador iniciante. Combatente especializado em armas de disparo.",
    },
    "mercenary-scout": {
      effect:
        "Mercenário contratado por uma cena como parceiro (Tormenta20, p. 260): conta no limite de parceiros, só dá benefício quando você pede e vai embora depois. Triplo do preço para uma aventura inteira. Vigilante veterano. Guia acostumado aos ermos.",
    },
    "mercenary-mystic-librarian": {
      effect:
        "Mercenário contratado por uma cena como parceiro (Tormenta20, p. 260): conta no limite de parceiros, só dá benefício quando você pede e vai embora depois. Triplo do preço para uma aventura inteira. Adepto veterano. Entusiasta de magia, cheio de tomos e pergaminhos.",
    },
    "mercenary-counselor": {
      effect:
        "Mercenário contratado por uma cena como parceiro (Tormenta20, p. 260): conta no limite de parceiros, só dá benefício quando você pede e vai embora depois. Triplo do preço para uma aventura inteira. Ajudante (Conhecimento, Misticismo e Nobreza) veterano.",
    },
    "mercenary-herbalist": {
      effect:
        "Mercenário contratado por uma cena como parceiro (Tormenta20, p. 260): conta no limite de parceiros, só dá benefício quando você pede e vai embora depois. Triplo do preço para uma aventura inteira. Médico iniciante. Conhecedor de ervas e unguentos.",
    },
    "mercenary-battle-alchemist": {
      effect:
        "Mercenário contratado por uma cena como parceiro (Tormenta20, p. 260): conta no limite de parceiros, só dá benefício quando você pede e vai embora depois. Triplo do preço para uma aventura inteira. Destruidor veterano. Especializado em preparados alquímicos no combate.",
    },
    "mercenary-guild-apprentice": {
      effect:
        "Mercenário contratado por uma cena como parceiro (Tormenta20, p. 260): conta no limite de parceiros, só dá benefício quando você pede e vai embora depois. Triplo do preço para uma aventura inteira. Ajudante (Conhecimento e Ofício) iniciante.",
    },
    "mercenary-bodyguard": {
      effect:
        "Mercenário contratado por uma cena como parceiro (Tormenta20, p. 260): conta no limite de parceiros, só dá benefício quando você pede e vai embora depois. Triplo do preço para uma aventura inteira. Guardião iniciante. Protege o contratante e enfrenta seus inimigos.",
    },
    "mercenary-man-at-arms": {
      effect:
        "Mercenário contratado por uma cena como parceiro (Tormenta20, p. 260): conta no limite de parceiros, só dá benefício quando você pede e vai embora depois. Triplo do preço para uma aventura inteira. Fortão iniciante. Soldado treinado em armas corpo a corpo.",
    },
    "mercenary-hitman": {
      effect:
        "Mercenário contratado por uma cena como parceiro (Tormenta20, p. 260): conta no limite de parceiros, só dá benefício quando você pede e vai embora depois. Triplo do preço para uma aventura inteira. Assassino veterano. Assassino de aluguel, discreto e letal.",
    },
    "mercenary-shadow": {
      effect:
        "Mercenário contratado por uma cena como parceiro (Tormenta20, p. 260): conta no limite de parceiros, só dá benefício quando você pede e vai embora depois. Triplo do preço para uma aventura inteira. Ajudante (Enganação, Furtividade e Investigação) veterano. Age discretamente e desvenda segredos.",
    },
    "mercenary-villagers": {
      effect:
        "Mercenário contratado por uma cena como parceiro (Tormenta20, p. 260): conta no limite de parceiros, só dá benefício quando você pede e vai embora depois. Triplo do preço para uma aventura inteira. Capangas (p. 240): um grupo conta como um parceiro. Posicionar o grupo: ação completa, em alcance curto; mover: ação de movimento; dano automático a adjacentes: ação padrão (uma vez por rodada). Têm 1 PV, falham em testes opostos e, a 0 PV, ficam fora da cena. Você precisa ser treinado em Guerra para contratar e comandar. Turba de camponeses. Iniciante: 6 camponeses (deslocamento 9m, Defesa 10, 1d6 de perfuração cada). Veterano: 8. Mestre: 10, dano 1d6+1.",
    },
    "mercenary-archers": {
      effect:
        "Mercenário contratado por uma cena como parceiro (Tormenta20, p. 260): conta no limite de parceiros, só dá benefício quando você pede e vai embora depois. Triplo do preço para uma aventura inteira. Capangas (p. 240): um grupo conta como um parceiro. Posicionar o grupo: ação completa, em alcance curto; mover: ação de movimento; dano automático a adjacentes: ação padrão (uma vez por rodada). Têm 1 PV, falham em testes opostos e, a 0 PV, ficam fora da cena. Você precisa ser treinado em Guerra para contratar e comandar. Unidade de arqueiros veterana: 5 arqueiros (9m, Defesa 14, 1d6 de perfuração cada), que podem causar dano a inimigos em alcance curto sem cobertura. Mestre: 6 arqueiros, 1d8.",
    },
    "mercenary-irregulars": {
      effect:
        "Mercenário contratado por uma cena como parceiro (Tormenta20, p. 260): conta no limite de parceiros, só dá benefício quando você pede e vai embora depois. Triplo do preço para uma aventura inteira. Capangas (p. 240): um grupo conta como um parceiro. Posicionar o grupo: ação completa, em alcance curto; mover: ação de movimento; dano automático a adjacentes: ação padrão (uma vez por rodada). Têm 1 PV, falham em testes opostos e, a 0 PV, ficam fora da cena. Você precisa ser treinado em Guerra para contratar e comandar. Pelotão de infantaria veterano: 5 infantes (9m, Defesa 16, 2d4+1 de corte cada). Mestre: 6 infantes, Defesa 18.",
    },
  });
