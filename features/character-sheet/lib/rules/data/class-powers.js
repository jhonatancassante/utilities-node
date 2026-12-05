const classPowerCatalog = {
  arcanist: [
    {
      id: "arcane-battle",
      name: "Arcano de Batalha",
      requirements: [],
      effect: { spellDamageAttribute: "key-attribute" },
      effectDescription:
        "Soma o atributo-chave às rolagens de dano das magias.",
    },
    {
      id: "attribute-increase",
      name: "Aumento de Atributo",
      requirements: [],
      repeatable: true,
      effect: { attributeBonus: 1, limit: "once-per-tier" },
      effectDescription:
        "Aumenta um atributo em 1. O mesmo atributo só pode receber este aumento uma vez por patamar: Iniciante (1º ao 4º nível), Veterano (5º ao 10º), Campeão (11º ao 16º) e Lenda (17º ao 20º).",
    },
    {
      id: "witch-cauldron",
      name: "Caldeirão do Bruxo",
      requirements: ["path:witch", "trained:craft-alchemist"],
      effect: { grantsPower: "preparar-pocao", maximumSpellCircle: 5 },
      effectDescription:
        "Permite fabricar poções como Preparar Poção; com ambos os poderes, alcança magias de até 5º círculo.",
    },
    {
      id: "magical-knowledge",
      name: "Conhecimento Mágico",
      requirements: [],
      repeatable: true,
      effect: { additionalKnownSpells: 2 },
      effectDescription:
        "Aprende duas magias de qualquer círculo que possa lançar; pode ser escolhido várias vezes.",
    },
    {
      id: "improved-counterspell",
      name: "Contramágica Aprimorada",
      requirements: ["power:dissipar-magia"],
      effect: { counterspellAction: "reaction", frequency: "once-per-round" },
      effectDescription:
        "Permite fazer uma contramágica como reação, uma vez por rodada.",
    },
    {
      id: "mysterious-aura",
      name: "Envolto em Mistério",
      requirements: [],
      effect: {
        skillBonuses: { deception: 5, intimidation: 5 },
        targetRestriction: "not-trained-in-knowledge-or-mysticism",
      },
      effectDescription:
        "Concede +5 em Enganação e Intimidação contra pessoas não treinadas em Conhecimento ou Misticismo.",
    },
    {
      id: "arcane-scribe",
      name: "Escriba Arcano",
      requirements: ["path:wizard", "trained:craft-scribe"],
      effect: {
        learnSpellFromScroll: true,
        daysPerManaPoint: 1,
        pricePerManaPoint: 250,
      },
      effectDescription:
        "Permite aprender magias copiando pergaminhos e grimórios, ao custo de um dia e T$ 250 por PM da magia.",
    },
    {
      id: "school-specialist",
      name: "Especialista em Escola",
      requirements: ["path:witch-or-wizard"],
      effect: { selectedSchoolSaveDc: 2 },
      effectDescription:
        "Escolhe uma escola e aumenta em +2 a CD para resistir às magias dela.",
    },
    {
      id: "familiar",
      name: "Familiar",
      requirements: [],
      effect: { grantsFamiliar: true },
      effectDescription:
        "Concede um familiar mágico com benefício escolhido entre as espécies disponíveis.",
    },
    {
      id: "mana-flow",
      name: "Fluxo de Mana",
      requirements: ["class-level:10"],
      effect: { simultaneousSustainedEffects: 2, sustainAction: "free" },
      effectDescription:
        "Permite manter dois efeitos sustentados simultaneamente com uma ação livre, pagando cada custo.",
    },
    {
      id: "vital-focus",
      name: "Foco Vital",
      requirements: ["path:witch"],
      effect: { lethalDamageRedirectedToFocus: true, minimumHitPoints: 1 },
      effectDescription:
        "Enquanto segura o foco, pode transferir para ele o dano que o reduziria a 0 PV ou menos; o foco pode ser destruído.",
    },
    {
      id: "arcane-strengthening",
      name: "Fortalecimento Arcano",
      requirements: ["class-level:5"],
      effect: { spellSaveDc: 1, spellSaveDcAtCircle4: 2 },
      effectDescription:
        "Aumenta em +1 a CD das magias; quando puder lançar magias de 4º círculo, o bônus passa a +2.",
    },
    {
      id: "improved-heritage",
      name: "Herança Aprimorada",
      requirements: ["path:sorcerer", "class-level:6"],
      effect: { bloodlineTier: "improved" },
      effectDescription:
        "Concede a herança aprimorada da linhagem sobrenatural.",
    },
    {
      id: "superior-heritage",
      name: "Herança Superior",
      requirements: ["power:improved-heritage", "class-level:11"],
      effect: { bloodlineTier: "superior" },
      effectDescription: "Concede a herança superior da linhagem sobrenatural.",
    },
    {
      id: "potent-magic",
      name: "Magia Pungente",
      requirements: [],
      effect: { spellSaveDcBonus: 2, manaCost: 1 },
      effectDescription:
        "Ao lançar uma magia, pode gastar 1 PM para aumentar em +2 a CD para resistir a ela.",
    },
    {
      id: "school-master",
      name: "Mestre em Escola",
      requirements: ["power:school-specialist", "class-level:8"],
      effect: { selectedSchoolManaCost: -1 },
      effectDescription:
        "Reduz em 1 PM o custo das magias da escola escolhida em Especialista em Escola.",
    },
    {
      id: "magical-power",
      name: "Poder Mágico",
      requirements: [],
      repeatable: true,
      effect: { manaPerArcanistLevel: 1 },
      effectDescription:
        "Concede +1 PM por nível de arcanista, retroativo e crescente com novos níveis.",
    },
    {
      id: "arcane-ray",
      name: "Raio Arcano",
      requirements: [],
      effect: {
        action: "standard",
        range: "short",
        damage: "1d8 essence",
        damagePerCircleAboveFirst: "1d8",
        save: "reflex-half",
        countsAsSpell: true,
      },
      effectDescription:
        "Dispara energia de essência em alcance curto; o dano cresce em 1d8 por círculo acima do primeiro e pode ser reduzido à metade por Reflexos.",
    },
    {
      id: "elemental-ray",
      name: "Raio Elemental",
      requirements: ["power:arcane-ray"],
      effect: {
        manaCost: 1,
        damageTypes: ["acid", "electricity", "fire", "cold", "darkness"],
        failedSaveConditions: true,
      },
      effectDescription:
        "Permite alterar o dano do Raio Arcano para um tipo elemental ou trevas e aplicar a condição correspondente se o alvo falhar em Reflexos.",
    },
    {
      id: "powerful-ray",
      name: "Raio Poderoso",
      requirements: ["power:arcane-ray"],
      effect: { damageDie: "d12", range: "medium" },
      effectDescription:
        "Aumenta os dados do Raio Arcano para d12 e seu alcance para médio.",
    },
    {
      id: "wizard-ink",
      name: "Tinta do Mago",
      requirements: ["path:wizard", "trained:craft-scribe"],
      effect: {
        grantsPower: "escrever-pergaminho",
        scrollCraftingCostMultiplier: 0.5,
      },
      effectDescription:
        "Permite fabricar pergaminhos como Escrever Pergaminho; se possuir ambos, reduz o custo de fabricação pela metade.",
    },
  ],
  bard: [
    {
      id: "magical-art",
      name: "Arte Mágica",
      requirements: [],
      effect: { bardAbilitySaveDc: 2, whileInspired: true },
      effectDescription:
        "Enquanto estiver sob Inspiração, aumenta em +2 a CD para resistir às habilidades de bardo.",
    },
    {
      id: "expanded-repertoire",
      name: "Aumentar Repertório",
      requirements: [],
      repeatable: true,
      effect: { additionalKnownSpells: 2 },
      effectDescription:
        "Aprende duas magias adicionais de escolas que possa usar; podem ser arcanas ou divinas.",
    },
    {
      id: "attribute-increase",
      name: "Aumento de Atributo",
      requirements: [],
      repeatable: true,
      effect: { attributeBonus: 1, limit: "once-per-tier" },
      effectDescription:
        "Aumenta um atributo em 1. O mesmo atributo só pode receber este aumento uma vez por patamar: Iniciante (1º ao 4º nível), Veterano (5º ao 10º), Campeão (11º ao 16º) e Lenda (17º ao 20º).",
    },
    {
      id: "blade-dance",
      name: "Dança das Lâminas",
      requirements: ["power:magical-fencing", "class-level:10"],
      effect: { afterStandardActionSpell: "free-melee-attack", manaCost: 1 },
      effectDescription:
        "Após lançar magia com execução padrão, pode gastar 1 PM para fazer um ataque corpo a corpo como ação livre.",
    },
    {
      id: "magical-fencing",
      name: "Esgrima Mágica",
      requirements: [],
      effect: {
        attackSkill: "performance",
        onlyWeapons: "light-or-one-handed-melee",
        whileInspired: true,
      },
      effectDescription:
        "Sob Inspiração, pode usar Atuação no lugar de Luta para atacar com armas corpo a corpo leves ou de uma mão.",
    },
    {
      id: "star-power",
      name: "Estrelato",
      requirements: ["class-level:6"],
      effect: { charismaSkillBonusWhenImpressingAudience: 5 },
      effectDescription:
        "Ao impressionar uma plateia com Atuação, recebe +5 nos testes de perícias baseadas em Carisma.",
    },
    {
      id: "mass-fascination",
      name: "Fascinar em Massa",
      requirements: ["power:music-fascinating-ballad"],
      effect: { manaCost: 2, target: "chosen-creatures-in-music-range" },
      effectDescription:
        "Amplia Balada Fascinante para afetar criaturas escolhidas na área, com um teste contra cada alvo.",
    },
    {
      id: "elemental-strike",
      name: "Golpe Elemental",
      requirements: ["power:magic-strike"],
      effect: {
        damage: "1d6",
        damageType: ["acid", "electricity", "fire", "cold"],
        whileInspired: true,
        scalableEveryFourLevels: true,
      },
      effectDescription:
        "Sob Inspiração, ao acertar ataque corpo a corpo, pode gastar 1 PM para causar +1d6 de dano elemental; a cada quatro níveis pode gastar +1 PM para +1d6.",
    },
    {
      id: "magic-strike",
      name: "Golpe Mágico",
      requirements: ["power:magical-fencing"],
      effect: {
        temporaryManaOnMeleeHit: 2,
        temporaryManaPerSceneCap: "character-level",
      },
      effectDescription:
        "Sob Inspiração, ao acertar ataque corpo a corpo, recebe 2 PM temporários; o total por cena não pode superar o nível.",
    },
    {
      id: "restorative-melody",
      name: "Melodia Restauradora",
      requirements: ["power:music-healing-melody"],
      effect: { manaCost: 2, removesOneCondition: true },
      effectDescription:
        "Ao usar Melodia Curativa, pode gastar +2 PM para remover uma condição da lista prevista na regra.",
    },
    {
      id: "martial-inspiration",
      name: "Inspiração Marcial",
      requirements: [],
      effect: { inspirationBonusAlsoAppliesToDamage: true },
      effectDescription:
        "O bônus da Inspiração também se aplica às rolagens de dano.",
    },
    {
      id: "legends-and-stories",
      name: "Lendas e Histórias",
      requirements: ["attribute:intelligence:1"],
      effect: { rerollLoreCheck: true, manaCost: 1 },
      effectDescription:
        "Gasta 1 PM para rolar novamente teste recém-realizado de Conhecimento, Misticismo, Nobreza ou Religião para informação, identificação de criatura ou item mágico.",
    },
    {
      id: "whispers-master",
      name: "Mestre dos Sussurros",
      requirements: [
        "attribute:charisma:1",
        "trained:deception",
        "trained:investigation",
      ],
      effect: {
        rollTwoUseBest: ["investigation-interrogate", "deception-intrigue"],
        socialTimeHours: 1,
        noCostInSocialEnvironment: true,
      },
      effectDescription:
        "Rola dois dados e usa o melhor em interrogação por Investigação ou intriga por Enganação; pode fazer isso em ambientes sociais em uma hora, sem custo.",
    },
    {
      id: "manipulate",
      name: "Manipular",
      requirements: ["power:music-fascinating-ballad"],
      effect: {
        manaCost: 1,
        fascinatedTargetBecomes: "charmed",
        duration: "scene",
        save: "will-negates",
      },
      effectDescription:
        "Gasta 1 PM para enfeitiçar até o fim da cena uma criatura fascinada; Vontade contra CD de Carisma anula.",
    },
    {
      id: "mass-manipulate",
      name: "Manipular em Massa",
      requirements: [
        "power:mass-fascination",
        "power:manipulate",
        "class-level:10",
      ],
      effect: {
        additionalManaCost: 2,
        targets: "chosen-creatures-in-short-range",
      },
      effectDescription:
        "Amplia Manipular para afetar todas as criaturas escolhidas em alcance curto, com +2 PM.",
    },
    {
      id: "parody",
      name: "Paródia",
      requirements: [],
      effect: {
        copyObservedSpell: true,
        manaCost: 1,
        testDc: "15 + spellManaCost",
        duration: "until-end-of-next-turn",
      },
      effectDescription:
        "Uma vez por rodada, ao ver magia lançada em alcance médio, pode pagar 1 PM e passar em Atuação contra CD 15 + custo em PM para lançá-la até o fim do próximo turno.",
    },
    {
      id: "music-fascinating-ballad",
      name: "Música: Balada Fascinante",
      requirements: ["trained:performance", "musical-instrument"],
      effect: {
        action: "standard",
        opposedTest: "performance-vs-will",
        sustainedBy: "standard-action",
        targetCondition: "fascinated",
      },
      effectDescription:
        "Fascina uma criatura em alcance curto enquanto mantiver concentração; alvos hostis ou em combate recebem +5 no teste e repetem-no ao se concentrar.",
    },
    {
      id: "prestidigitation",
      name: "Prestidigitação",
      requirements: ["class-level:6"],
      effect: {
        castFullActionSpellAsFree: true,
        testDc: "15 + spellManaCost",
        detectionCheckDc: 20,
      },
      effectDescription:
        "Pode tentar lançar magia de execução completa ou menor como ação livre com Atuação contra CD 15 + custo em PM; falha gasta os PM e não conjura.",
    },
    {
      id: "music-frightening-song",
      name: "Música: Canção Assustadora",
      requirements: ["trained:performance", "musical-instrument"],
      effect: {
        action: "standard",
        opposedTest: "single-performance-vs-each-will",
        targetCondition: "shaken",
      },
      effectDescription:
        "Faz um único teste de Atuação oposto à Vontade de cada criatura escolhida em alcance curto; quem falhar fica abalado até o fim da cena.",
    },
    {
      id: "music-healing-melody",
      name: "Música: Melodia Curativa",
      requirements: ["trained:performance", "musical-instrument"],
      effect: {
        action: "standard",
        healing: "1d6",
        scalableByMana: "1d6-per-additional-mana",
      },
      effectDescription:
        "Recupera 1d6 PV de criaturas escolhidas em alcance curto; cada PM adicional aumenta a cura em +1d6.",
    },
  ],
  cleric: [
    {
      id: "attribute-increase",
      name: "Aumento de Atributo",
      requirements: [],
      repeatable: true,
      effect: { attributeBonus: 1, limit: "once-per-tier" },
      effectDescription:
        "Aumenta um atributo em 1. O mesmo atributo só pode receber este aumento uma vez por patamar: Iniciante (1º ao 4º nível), Veterano (5º ao 10º), Campeão (11º ao 16º) e Lenda (17º ao 20º).",
    },
    {
      id: "ecclesiastical-authority",
      name: "Autoridade Eclesiástica",
      requirements: ["class-level:5", "major-deity-devotee"],
      effect: {
        diplomacyOrIntimidationBonus: 5,
        templeAlchemicalPriceMultiplier: 0.5,
      },
      effectDescription:
        "Concede +5 em Diplomacia ou Intimidação contra devotos da divindade e metade do preço em itens alquímicos, poções e serviços nos templos dela.",
    },
    {
      id: "bless-weapon",
      name: "Abençoar Arma",
      requirements: [],
      effect: {
        deityFavoredWeaponProficiency: true,
        action: "movement",
        manaCost: 3,
        duration: "scene",
        weaponIsMagic: true,
        weaponDamageStep: 1,
        attackAndDamageAttribute: "wisdom",
      },
      effectDescription:
        "Concede proficiência na arma preferida da divindade e pode imbuí-la para torná-la mágica, aumentar o dano em um passo e usar Sabedoria em ataques e dano.",
    },
    {
      id: "channel-positive-negative",
      name: "Canalizar Energia Positiva/Negativa",
      requirements: [],
      effect: {
        action: "standard",
        targetRange: "short",
        healingOrDamagePerMana: "1d6",
        save: "will-half",
      },
      effectDescription:
        "Libera energia em alcance curto; cada PM cura vivos e fere mortos-vivos, ou faz o inverso se canalizar energia negativa.",
    },
    {
      id: "channel-wide",
      name: "Canalizar Amplo",
      requirements: ["power:channel-positive-negative"],
      effect: { additionalManaCost: 2, range: "medium" },
      effectDescription:
        "Aumenta o alcance de Canalizar Energia para médio mediante +2 PM.",
    },
    {
      id: "vital-communion",
      name: "Comunhão Vital",
      requirements: [],
      effect: {
        healingSpellSecondaryTarget: "short",
        secondaryHealingFraction: 0.5,
        additionalManaCost: 2,
      },
      effectDescription:
        "Ao lançar magia de cura, pode gastar +2 PM para curar outra criatura em alcance curto em metade do valor original.",
    },
    {
      id: "magical-knowledge",
      name: "Conhecimento Mágico",
      requirements: [],
      repeatable: true,
      effect: { additionalKnownSpells: 2, spellType: "divine" },
      effectDescription:
        "Aprende duas magias divinas de qualquer círculo que possa lançar; pode ser escolhido várias vezes.",
    },
    {
      id: "turn-or-command-undead",
      name: "Expulsar/Comandar Mortos-Vivos",
      requirements: ["power:channel-positive-negative"],
      effect: {
        action: "standard",
        manaCost: 3,
        range: "short",
        save: "will-negates",
        positiveEnergy: "frightened-1d6-rounds",
        negativeEnergy: "command-nonintelligent-or-fascinate-intelligent",
      },
      effectDescription:
        "Expulsa mortos-vivos com energia positiva ou comanda-os com energia negativa; Vontade contra CD de Sabedoria evita o efeito.",
    },
    {
      id: "magic-liturgy",
      name: "Liturgia Mágica",
      requirements: [],
      effect: { action: "movement", increasesNextClericAbilitySaveDc: 2 },
      effectDescription:
        "Executa uma breve liturgia para aumentar em +2 a CD da próxima habilidade de clérigo usada até o fim do próximo turno.",
    },
    {
      id: "holy-profane-magic",
      name: "Magia Sagrada/Profana",
      requirements: [],
      effect: {
        divineDamageSpellType: "positive-energy-type",
        additionalManaCost: 1,
      },
      effectDescription:
        "Ao lançar magia divina que causa dano, pode gastar +1 PM para mudar o dano para luz ou trevas, conforme a energia canalizada.",
    },
    {
      id: "master-celebrant",
      name: "Mestre Celebrante",
      requirements: ["any-mass-power", "class-level:12"],
      effect: { massParticipantsMultiplier: 10, massBenefitsMultiplier: 2 },
      effectDescription:
        "Multiplica por dez o número de participantes de suas Missas e dobra os benefícios.",
    },
    {
      id: "mass-life-blessing",
      name: "Missa: Bênção da Vida",
      requirements: [],
      effect: { temporaryHitPoints: "class-level + wisdom" },
      effectDescription:
        "Concede PV temporários iguais ao nível do clérigo + Sabedoria aos participantes.",
    },
    {
      id: "mass-call-to-arms",
      name: "Missa: Chamado às Armas",
      requirements: [],
      effect: { attackAndDamageBonus: 1 },
      effectDescription:
        "Concede +1 em testes de ataque e rolagens de dano aos participantes.",
    },
    {
      id: "mass-spirit-elevation",
      name: "Missa: Elevação do Espírito",
      requirements: [],
      effect: { temporaryMana: "wisdom" },
      effectDescription:
        "Concede PM temporários iguais à Sabedoria aos participantes.",
    },
    {
      id: "mass-divine-shield",
      name: "Missa: Escudo Divino",
      requirements: [],
      effect: { defenseAndSavingThrowBonus: 1 },
      effectDescription:
        "Concede +1 na Defesa e nos testes de resistência aos participantes.",
    },
    {
      id: "mass-overcome-limitations",
      name: "Missa: Superar as Limitações",
      requirements: [],
      effect: { oneTestBonus: "1d6", canApplyAfterRoll: true },
      effectDescription:
        "Concede +1d6 a um teste escolhido e permite aplicar o bônus depois de rolar o dado.",
    },
    {
      id: "combat-prayer",
      name: "Prece de Combate",
      requirements: [],
      effect: {
        selfTargetStandardDivineSpellAsMovement: true,
        additionalManaCost: 2,
      },
      effectDescription:
        "Permite lançar em si mesmo como ação de movimento uma magia divina de execução padrão, pagando +2 PM.",
    },
    {
      id: "energized-holy-symbol",
      name: "Símbolo Sagrado Energizado",
      requirements: [],
      effect: {
        action: "movement",
        manaCost: 1,
        duration: "scene",
        divineSpellCostReduction: 1,
      },
      effectDescription:
        "Energiza o símbolo sagrado e reduz em 1 PM o custo das magias divinas enquanto o empunhar.",
    },
  ],
  druid: [
    {
      id: "spring-aspect",
      name: "Aspecto da Primavera",
      requirements: [],
      effect: {
        learnSpell: {
          school: ["enchantment", "illusion"],
          type: ["arcane", "divine"],
        },
        selectedSpellCostReduction: 1,
        selectedSpellCount: "charisma-minimum-1",
      },
      effectDescription:
        "Aprende uma magia de Encantamento ou Ilusão e escolhe magias em quantidade igual ao Carisma (mínimo 1) que custam –1 PM.",
    },
    {
      id: "summer-aspect",
      name: "Aspecto do Verão",
      requirements: [],
      effect: {
        learnSpell: { school: "transmutation", type: ["arcane", "divine"] },
        weaponFireDamage: "1d6",
        temporaryManaOnHit: 1,
      },
      effectDescription:
        "Aprende uma magia de Transmutação e pode gastar 1 PM para cobrir arma de chamas, causando +1d6 de fogo e gerando 1 PM temporário por acerto, limitado ao nível por cena.",
    },
    {
      id: "winter-aspect",
      name: "Aspecto do Inverno",
      requirements: [],
      effect: {
        learnSpell: {
          school: ["conjuration", "evocation"],
          type: ["arcane", "divine"],
        },
        coldResistance: 5,
        coldSpellDamagePerDie: 1,
      },
      effectDescription:
        "Aprende uma magia de Convocação ou Evocação, recebe resistência a frio 5 e suas magias de dano por frio causam +1 por dado.",
    },
    {
      id: "autumn-aspect",
      name: "Aspecto do Outono",
      requirements: [],
      effect: {
        learnSpell: { school: "necromancy", type: ["arcane", "divine"] },
        enemySavingThrowPenalty: 2,
        range: "short",
        duration: "until-next-turn",
      },
      effectDescription:
        "Aprende uma magia de Necromancia e pode gastar 1 PM para impor –2 nos testes de resistência de inimigos em alcance curto até o início do próximo turno.",
    },
    {
      id: "attribute-increase",
      name: "Aumento de Atributo",
      requirements: [],
      repeatable: true,
      effect: { attributeBonus: 1, limit: "once-per-tier" },
      effectDescription:
        "Aumenta um atributo em 1. O mesmo atributo só pode receber este aumento uma vez por patamar: Iniciante (1º ao 4º nível), Veterano (5º ao 10º), Campeão (11º ao 16º) e Lenda (17º ao 20º).",
    },
    {
      id: "animal-companion",
      name: "Companheiro Animal",
      requirements: ["attribute:charisma:1", "trained:animalHandling"],
      repeatable: true,
      effect: { companion: "beginner", differentTypesRequired: true },
      effectDescription:
        "Recebe um parceiro animal iniciante; pode escolher novamente para companheiros diferentes, respeitando o limite de parceiros.",
    },
    {
      id: "magical-animal-companion",
      name: "Companheiro Animal Mágico",
      requirements: ["power:animal-companion", "class-level:8"],
      effect: {
        addCompanionType: true,
        types: ["adept", "destroyer", "spellcaster", "doctor"],
      },
      effectDescription: "Adiciona um segundo tipo a um companheiro animal.",
    },
    {
      id: "improved-animal-companion",
      name: "Companheiro Animal Aprimorado",
      requirements: ["power:animal-companion", "class-level:6"],
      effect: { addCompanionType: true },
      effectDescription: "Adiciona um segundo tipo a um companheiro animal.",
    },
    {
      id: "legendary-animal-companion",
      name: "Companheiro Animal Lendário",
      requirements: ["power:animal-companion", "class-level:18"],
      effect: { doubleOriginalTypeBonuses: true },
      effectDescription:
        "Dobra os bônus concedidos pelo tipo original de um companheiro animal.",
    },
    {
      id: "heart-of-wild",
      name: "Coração da Selva",
      requirements: [],
      effect: { poisonSaveDc: 2, poisonDamagePerDie: 1 },
      effectDescription:
        "Aumenta em +2 a CD para resistir a seus venenos e em +1 a perda de vida por dado desses efeitos.",
    },
    {
      id: "equinox-spirit",
      name: "Espírito dos Equinócios",
      requirements: [
        "power:spring-aspect",
        "power:autumn-aspect",
        "class-level:10",
      ],
      effect: { manaCost: 4, rerollDieResults: [1], duration: "scene" },
      effectDescription:
        "Gasta 4 PM para poder rolar novamente resultados 1 em dados até o fim da cena.",
    },
    {
      id: "solstice-spirit",
      name: "Espírito dos Solstícios",
      requirements: [
        "power:winter-aspect",
        "power:summer-aspect",
        "class-level:10",
      ],
      effect: { additionalManaCost: 4, maximizeVariableNumericalEffects: true },
      effectDescription:
        "Ao lançar magia, pode gastar +4 PM para maximizar seus efeitos numéricos variáveis.",
    },
    {
      id: "cliff-strength",
      name: "Força dos Penhascos",
      requirements: ["class-level:4"],
      effect: {
        fortitudeBonus: 2,
        damageReductionPerMana: 10,
        maximumMana: "wisdom",
      },
      effectDescription:
        "Concede +2 em Fortitude e permite gastar PM até o limite da Sabedoria para reduzir em 10 o dano por PM quando em contato com o solo ou pedra.",
    },
    {
      id: "primal-form",
      name: "Forma Primal",
      requirements: ["class-level:18"],
      effect: { simultaneousWildShapeForms: 2 },
      effectDescription:
        "Permite combinar os benefícios de dois tipos de forma selvagem, sem acumular bônus iguais.",
    },
    {
      id: "wild-shape",
      name: "Forma Selvagem",
      requirements: [],
      effect: {
        action: "full",
        manaCost: 3,
        forms: ["agile", "ferocious", "resistant", "sneaky", "swift"],
        cannotSpeakOrUseItemsOrCastSpells: true,
      },
      effectDescription:
        "Transforma o druida em uma forma animal escolhida, com seus modificadores; impede falar, empunhar itens e lançar magias.",
    },
    {
      id: "improved-wild-shape",
      name: "Forma Selvagem Aprimorada",
      requirements: ["power:wild-shape", "class-level:6"],
      effect: { totalManaCost: 6 },
      effectDescription:
        "Permite assumir uma forma selvagem aprimorada por custo total de 6 PM.",
    },
    {
      id: "superior-wild-shape",
      name: "Forma Selvagem Superior",
      requirements: ["power:improved-wild-shape", "class-level:12"],
      effect: { totalManaCost: 10 },
      effectDescription:
        "Permite assumir uma forma selvagem superior por custo total de 10 PM.",
    },
    {
      id: "prairie-freedom",
      name: "Liberdade da Pradaria",
      requirements: [],
      effect: {
        reflexesBonus: 2,
        outdoorSpellRangeStepIncrease: 1,
        manaCost: 1,
      },
      effectDescription:
        "Concede +2 em Reflexos e, ao lançar magia ao ar livre, pode gastar 1 PM para aumentar o alcance em uma categoria.",
    },
    {
      id: "natural-magic",
      name: "Magia Natural",
      requirements: ["power:wild-shape"],
      effect: {
        castSpellsWhileWildShaped: true,
        useCatalystsAndEsotericsWhileWildShaped: true,
      },
      effectDescription:
        "Permite lançar magias e empunhar catalisadores e itens esotéricos em forma selvagem.",
    },
    {
      id: "sharp-fangs",
      name: "Presas Afiadas",
      requirements: [],
      effect: { naturalWeaponThreatRangeBonus: 2 },
      effectDescription: "Aumenta em +2 a margem de ameaça das armas naturais.",
    },
    {
      id: "nature-secrets",
      name: "Segredos da Natureza",
      requirements: [],
      repeatable: true,
      effect: { additionalKnownSpells: 2, schoolsMustBeSelected: true },
      effectDescription:
        "Aprende duas magias de escolas que possa usar, arcanas ou divinas; pode ser escolhido várias vezes.",
    },
    {
      id: "lake-tranquility",
      name: "Tranquilidade dos Lagos",
      requirements: [],
      effect: {
        willBonus: 2,
        rerollSavingThrow: true,
        manaCost: 1,
        requiresWaterContainer: true,
        frequency: "once-per-round",
      },
      effectDescription:
        "Concede +2 em Vontade; com recipiente de água, uma vez por rodada pode gastar 1 PM para rolar novamente um teste de resistência.",
    },
  ],

  knight: [
    {
      id: "honor-armor",
      name: "Armadura da Honra",
      requirements: [],
      effect: {
        temporaryHitPoints: "class-level + charisma",
        duration: "scene",
      },
      effectDescription:
        "No início de cada cena, recebe PV temporários iguais ao nível de cavaleiro + Carisma.",
    },
    {
      id: "attribute-increase",
      name: "Aumento de Atributo",
      requirements: [],
      repeatable: true,
      effect: { attributeBonus: 1, limit: "once-per-tier" },
      effectDescription:
        "Aumenta um atributo em 1. O mesmo atributo só pode receber este aumento uma vez por patamar: Iniciante (1º ao 4º nível), Veterano (5º ao 10º), Campeão (11º ao 16º) e Lenda (17º ao 20º).",
    },
    {
      id: "feudal-authority",
      name: "Autoridade Feudal",
      requirements: ["class-level:6"],
      effect: {
        action: "one-hour",
        manaCost: 2,
        recruitsBeginnerPartners: true,
        duration: "adventure",
      },
      effectDescription:
        "Conclama pessoas sem título ou cargo religioso a ajudá-lo como parceiros iniciantes até o fim da aventura, em locais onde sua posição tenha influência.",
    },
    {
      id: "despise-cowards",
      name: "Desprezar os Covardes",
      requirements: [],
      effect: {
        damageReduction: 5,
        onlyWhen: ["prone", "flat-footed", "flanked"],
      },
      effectDescription:
        "Recebe RD 5 quando está caído, desprevenido ou flanqueado.",
    },
    {
      id: "squire",
      name: "Escudeiro",
      requirements: [],
      effect: {
        weaponDamageBonus: 1,
        armorDefenseBonus: 1,
        combatAssistance: true,
      },
      effectDescription:
        "Recebe um escudeiro que melhora armas e armadura e pode ajudá-lo em combate com uma ação de movimento.",
    },
    {
      id: "armor-specialization",
      name: "Especialização em Armadura",
      requirements: ["class-level:12"],
      effect: { damageReduction: 5, requiresHeavyArmor: true },
      effectDescription:
        "Recebe RD 5 enquanto usa armadura pesada, cumulativa com Bastião.",
    },
    {
      id: "banner",
      name: "Estandarte",
      requirements: ["power:noble-title", "class-level:14"],
      effect: {
        temporaryMana: "charisma-minimum-1",
        affectsVisibleAllies: true,
        duration: "scene",
      },
      effectDescription:
        "No início da cena, você e aliados que vejam seu estandarte recebem PM temporários iguais ao Carisma, mínimo 1.",
    },
    {
      id: "etiquette",
      name: "Etiqueta",
      requirements: [],
      effect: {
        diplomacyOrNobilityBonus: 2,
        manaCost: 1,
        rerollSocialSkill: true,
      },
      effectDescription:
        "Recebe +2 em Diplomacia ou Nobreza e pode gastar 1 PM para rolar novamente um teste recém-realizado de uma dessas perícias.",
    },
    {
      id: "destructive-charge",
      name: "Investida Destruidora",
      requirements: [],
      effect: {
        manaCost: 2,
        extraDamage: "2d8",
        declareBeforeAttackRoll: true,
      },
      effectDescription:
        "Ao fazer uma investida, pode gastar 2 PM antes do ataque para causar +2d8 de dano.",
    },
    {
      id: "brave-mount",
      name: "Montaria Corajosa",
      requirements: ["class-feature:knight:knightPath:mount"],
      effect: {
        mountMeleeDamageBonus: "1d6",
        cumulativeWithPartnerBonuses: true,
      },
      effectDescription:
        "Sua montaria concede +1d6 nas rolagens de dano corpo a corpo, cumulativo com qualquer bônus que já forneça como parceiro.",
    },
    {
      id: "page",
      name: "Pajem",
      requirements: [],
      effect: {
        diplomacyBonus: 2,
        improvedRestCondition: true,
        partnerDoesNotCountAgainstLimit: true,
      },
      effectDescription:
        "Recebe um pajem que executa pequenas tarefas, concede +2 em Diplomacia e melhora uma categoria sua condição de descanso.",
    },
    {
      id: "stance-immovable-ram",
      name: "Postura de Combate: Aríete Implacável",
      requirements: [],
      effect: {
        action: "movement",
        manaCost: 2,
        chargeAttackBonus: 2,
        extraManaAttackBonus: 1,
        extraDamageAgainstConstructs: "2d8",
      },
      effectDescription:
        "Aumenta o bônus de ataque em investidas e causa +2d8 contra construtos e objetos; exige deslocamento a cada turno.",
    },
    {
      id: "stance-iron-punishment",
      name: "Postura de Combate: Castigo de Ferro",
      requirements: [],
      effect: {
        adjacentAllyMeleeAttackTriggersCounterattack: true,
        manaCostPerCounterattack: 1,
      },
      effectDescription:
        "Quando um aliado adjacente sofre ataque corpo a corpo, pode gastar 1 PM para atacar o agressor.",
    },
    {
      id: "stance-battle-focus",
      name: "Postura de Combate: Foco de Batalha",
      requirements: [],
      effect: {
        temporaryManaWhenEnemyAttacks: 1,
        maximumTemporaryManaPerScene: "class-level",
      },
      effectDescription:
        "Recebe 1 PM temporário sempre que um inimigo o ataca, limitado ao nível por cena.",
    },
    {
      id: "stance-impassable-wall",
      name: "Postura de Combate: Muralha Intransponível",
      requirements: ["shield-proficiency"],
      effect: {
        defenseBonus: 1,
        reflexesBonus: 1,
        reflexesSuccessNegatesDamage: true,
        movement: 3,
      },
      effectDescription:
        "Com escudo, recebe +1 na Defesa e Reflexos, evita todo o dano ao passar em Reflexos e tem deslocamento reduzido a 3 m.",
    },
    {
      id: "stance-petulant-provocation",
      name: "Postura de Combate: Provocação Petulante",
      requirements: [],
      effect: {
        shortRangeWillSave: true,
        saveAttribute: "charisma",
        failedSaveMustTargetKnightWithHostileActions: true,
      },
      effectDescription:
        "Inimigos em alcance curto que falhem em Vontade contra sua CD de Carisma devem direcionar ações hostis contra você.",
    },
    {
      id: "stance-unshakable-tower",
      name: "Postura de Combate: Torre Inabalável",
      requirements: [],
      effect: { defenseAndResistanceBonus: true },
      effectDescription:
        "Assume postura defensiva que aumenta sua capacidade de resistir a ataques e efeitos.",
    },
    {
      id: "solidity",
      name: "Solidez",
      requirements: ["shield-proficiency"],
      effect: { shieldDefenseBonusAlsoAppliesToSavingThrows: true },
      effectDescription:
        "Aplica o bônus de Defesa do escudo também aos testes de resistência.",
    },
    {
      id: "noble-title",
      name: "Título",
      requirements: ["power:feudal-authority", "class-level:10"],
      effect: {
        nobleTitle: true,
        requiresLandsOrServiceToNoble: true,
      },
      effectDescription:
        "Adquire um título de nobreza. No início de cada aventura, recebe 20 TO por nível de cavaleiro ou a ajuda de um parceiro veterano. Exige ter conquistado terras ou realizado um serviço para um nobre que possa se tornar seu suserano.",
    },
    {
      id: "armed-tower",
      name: "Torre Armada",
      requirements: [],
      effect: { enemyMissTriggersCounterattack: true },
      effectDescription:
        "Permite aproveitar erros de inimigos para contra-atacar.",
    },
  ],
  warrior: [
    {
      id: "ambidexterity",
      name: "Ambidestria",
      requirements: ["attribute:dexterity:2"],
      effect: { offHandPenaltyReduction: 2 },
      effectDescription: "Reduz as penalidades por lutar com duas armas.",
    },
    {
      id: "fencer",
      name: "Esgrimista",
      requirements: ["attribute:intelligence:1"],
      effect: {
        intelligenceToDamage: true,
        meleeWeaponRestriction: "light-or-agile",
        maximumBonus: "class-level",
      },
      effectDescription:
        "Soma Inteligência ao dano com armas corpo a corpo leves ou ágeis, limitado ao nível de guerreiro.",
    },
    {
      id: "archer",
      name: "Arqueiro",
      requirements: ["attribute:wisdom:1"],
      effect: { wisdomToRangedDamage: true, maximumBonus: "class-level" },
      effectDescription:
        "Soma Sabedoria ao dano com armas de ataque à distância, limitado ao nível de guerreiro.",
    },
    {
      id: "weapon-specialization",
      name: "Especialização em Arma",
      requirements: [],
      repeatable: true,
      effect: { selectedWeaponDamageBonus: 2 },
      effectDescription:
        "Escolhe uma arma e recebe +2 no dano com ela; pode escolher novamente para outras armas.",
    },
    {
      id: "reflex-attack",
      name: "Ataque Reflexo",
      requirements: ["attribute:dexterity:1"],
      effect: {
        immediateAttackWhenTargetLeavesReach: true,
        oncePerTargetPerRound: true,
      },
      effectDescription:
        "Ataca imediatamente uma criatura em seu alcance que saia voluntariamente dele.",
    },
    {
      id: "armor-specialization",
      name: "Especialização em Armadura",
      requirements: ["class-level:12"],
      effect: { heavyArmorDefenseBonus: 2 },
      effectDescription: "Aprimora a proteção obtida com armadura pesada.",
    },
    {
      id: "grazing-blow",
      name: "Golpe de Raspão",
      requirements: [],
      effect: { oncePerRound: true, manaCost: 2, damageOnMiss: 0.5 },
      effectDescription:
        "Uma vez por rodada, ao errar ataque, pode gastar 2 PM para causar metade do dano que causaria.",
    },
    {
      id: "attribute-increase",
      name: "Aumento de Atributo",
      requirements: [],
      repeatable: true,
      effect: { attributeBonus: 1, limit: "once-per-tier" },
      effectDescription:
        "Aumenta um atributo em 1. O mesmo atributo só pode receber este aumento uma vez por patamar: Iniciante (1º ao 4º nível), Veterano (5º ao 10º), Campeão (11º ao 16º) e Lenda (17º ao 20º).",
    },
    {
      id: "run-and-hit",
      name: "Bater e Correr",
      requirements: [],
      effect: {
        afterChargeAttackMayContinueMovement: true,
        manaCost: 2,
        chargeIgnoresDifficultTerrainAndDefensePenalty: true,
      },
      effectDescription:
        "Após investir, pode continuar se movendo até o limite do deslocamento; com +2 PM, pode investir em terreno difícil sem a penalidade na Defesa.",
    },
    {
      id: "demolishing-blow",
      name: "Golpe Demolidor",
      requirements: [],
      effect: { manaCost: 2, ignoreObjectDamageReduction: true },
      effectDescription:
        "Ao quebrar ou atacar um objeto, gasta 2 PM para ignorar sua redução de dano.",
    },
    {
      id: "personal-blow",
      name: "Golpe Pessoal",
      requirements: ["class-level:5"],
      effect: { customizableAttack: true, effectsAndCostsDefinedByBuild: true },
      effectDescription:
        "Cria um ataque especial combinando efeitos positivos e negativos, com custo mínimo de 1 PM; pode ser reconstruído ao subir de nível.",
    },
    {
      id: "destroyer",
      name: "Destruidor",
      requirements: ["attribute:strength:1"],
      effect: {
        rerollWeaponDamageResults: [1, 2],
        weaponRestriction: "two-handed-melee",
      },
      effectDescription:
        "Com arma corpo a corpo de duas mãos, pode rolar novamente resultados 1 ou 2 nos dados de dano.",
    },
    {
      id: "momentum",
      name: "Ímpeto",
      requirements: [],
      effect: { manaCost: 1, movementBonus: 6, durationRounds: 1 },
      effectDescription:
        "Gasta 1 PM para aumentar o deslocamento em 6 m por uma rodada.",
    },
    {
      id: "weapon-master",
      name: "Mestre em Arma",
      requirements: ["power:weapon-specialization", "class-level:12"],
      effect: { selectedWeaponDamageStep: 1, manaCost: 2, rerollAttack: true },
      effectDescription:
        "Com a arma escolhida em Especialização em Arma, aumenta o dano em um passo e pode gastar 2 PM para rolar novamente um ataque.",
    },
    {
      id: "martial-planning",
      name: "Planejamento Marcial",
      requirements: ["trained:war", "class-level:10"],
      effect: {
        oncePerDay: true,
        preparationHours: 1,
        manaCost: 3,
        temporarilyGainEligiblePower: true,
      },
      effectDescription:
        "Uma vez por dia, prepara-se por uma hora e 3 PM para receber temporariamente um poder de guerreiro ou combate cujos requisitos cumpra.",
    },
    {
      id: "break-resistance",
      name: "Romper Resistências",
      requirements: [],
      effect: { specialAttackAdditionalMana: 1, ignoreDamageReduction: 10 },
      effectDescription:
        "Ao usar Ataque Especial, pode gastar +1 PM para ignorar 10 pontos de redução de dano.",
    },
    {
      id: "solidity",
      name: "Solidez",
      requirements: ["shield-proficiency"],
      effect: { shieldDefenseBonusAlsoAppliesToSavingThrows: true },
      effectDescription:
        "Aplica o bônus de Defesa do escudo também aos testes de resistência.",
    },
    {
      id: "pain-tornado",
      name: "Tornado de Dor",
      requirements: ["class-level:6"],
      effect: {
        action: "standard",
        manaCost: 2,
        attackAllEnemiesInNaturalReach: true,
        damageBonusPerHit: 2,
      },
      effectDescription:
        "Faz um ataque contra cada inimigo em alcance natural e aplica dano com +2 cumulativo por acerto.",
    },
    {
      id: "bully",
      name: "Valentão",
      requirements: [],
      effect: {
        attackAndDamageBonus: 2,
        againstConditions: ["prone", "flat-footed", "flanked", "helpless"],
      },
      effectDescription:
        "Recebe +2 em ataques e dano contra oponentes caídos, desprevenidos, flanqueados ou indefesos.",
    },
  ],

  inventor: [
    {
      id: "shake-before-use",
      name: "Agite Antes de Usar",
      requirements: [],
      effect: { alchemicalPreparedItemBonusDamage: true },
      effectDescription:
        "Aprimora o dano causado por preparados alquímicos usados em combate.",
    },
    {
      id: "aim-adjustment",
      name: "Ajuste de Mira",
      requirements: ["power:ballistics"],
      effect: {
        action: "movement",
        attackBonusWithRangedWeapon: 2,
        duration: "scene",
      },
      effectDescription:
        "Ajusta a mira para melhorar ataques à distância durante a cena.",
    },
    {
      id: "battle-alchemist",
      name: "Alquimista de Batalha",
      requirements: ["trained:craft-alchemist"],
      effect: { intelligenceToAlchemicalDamage: true },
      effectDescription: "Soma Inteligência ao dano de preparados alquímicos.",
    },
    {
      id: "alchemist-initiate",
      name: "Alquimista Iniciado",
      requirements: ["attribute:intelligence:1", "trained:craft-alchemist"],
      effect: { alchemyFormulaBook: true, craftPotions: true },
      effectDescription:
        "Recebe um livro de fórmulas e aprende a fabricar poções e itens alquímicos.",
    },
    {
      id: "armorer",
      name: "Armeiro",
      requirements: ["trained:fight", "trained:craft-armorer"],
      effect: {
        martialMeleeWeaponProficiency: true,
        weaponDamageStepWithCraftedWeapons: 1,
      },
      effectDescription:
        "Concede proficiência com armas marciais corpo a corpo e aprimora armas fabricadas por você.",
    },
    {
      id: "quick-activation",
      name: "Ativação Rápida",
      requirements: ["power:engineer", "class-level:7"],
      effect: { gadgetActivationAction: "movement" },
      effectDescription: "Reduz o tempo necessário para ativar engenhocas.",
    },
    {
      id: "automaton",
      name: "Autômato",
      requirements: ["power:engineer"],
      effect: {
        grantsConstructPartner: true,
        partnerAdvancesAtLevels: [7, 15],
      },
      effectDescription:
        "Fabrica um construto parceiro que evolui com seus níveis de inventor.",
    },
    {
      id: "engineer",
      name: "Engenhoqueiro",
      requirements: [],
      effect: { craftGadgets: true },
      effectDescription:
        "Permite fabricar engenhocas que simulam efeitos de magias.",
    },
    {
      id: "pharmacist",
      name: "Farmacêutico",
      requirements: ["attribute:wisdom:1", "trained:craft-alchemist"],
      effect: { alchemicalHealingExtraDie: true },
      effectDescription: "Aprimora a cura de itens alquímicos usados por você.",
    },
    {
      id: "blacksmith",
      name: "Ferreiro",
      requirements: ["power:armorer", "class-level:5"],
      effect: { meleeWeaponDamageStep: 1 },
      effectDescription:
        "Aumenta em um passo o dano de armas corpo a corpo que utiliza.",
    },
    {
      id: "grenadier",
      name: "Granadeiro",
      requirements: ["trained:craft-alchemist"],
      effect: {
        alchemicalItemRange: "medium",
        savingThrowDcAttribute: "intelligence",
      },
      effectDescription:
        "Arremessa itens alquímicos e poções em alcance médio e usa Inteligência para calcular a CD.",
    },
    {
      id: "homunculus",
      name: "Homúnculo",
      requirements: ["power:alchemist-initiate"],
      effect: { grantsHomunculusPartner: true },
      effectDescription:
        "Cria um homúnculo parceiro que o acompanha e obedece a seus comandos.",
    },
    {
      id: "ballistics",
      name: "Balística",
      requirements: ["trained:aim"],
      effect: { firearmProficiency: true, rangedAttackAndDamageBonus: 1 },
      effectDescription:
        "Concede proficiência com armas de disparo e bônus com ataques à distância.",
    },
    {
      id: "armor-plating",
      name: "Blindagem",
      requirements: ["power:automaton"],
      effect: { intelligenceToAutomatonDefense: true },
      effectDescription:
        "Permite usar Inteligência para melhorar a Defesa do autômato.",
    },
    {
      id: "potent-invention",
      name: "Invenção Potente",
      requirements: ["class-level:5"],
      effect: { gadgetOrAlchemySaveDcBonus: 2 },
      effectDescription:
        "Aumenta a CD para resistir a efeitos de engenhocas ou itens alquímicos.",
    },
    {
      id: "prototype-automaton",
      name: "Autômato Prototipado",
      requirements: ["power:automaton"],
      effect: {
        action: "standard",
        manaCost: 2,
        roll: "1d6",
        successRange: [2, 6],
        increasesPartnerLevelOrGrantsTypeAbility: true,
        failureOn: 1,
      },
      effectDescription:
        "Gasta uma ação padrão e 2 PM; com resultado 2–6 no d6, melhora o nível de parceiro ou concede habilidade de outro tipo até o fim da cena; com 1, enguiça.",
    },
    {
      id: "rifled-barrel",
      name: "Cano Raiado",
      requirements: ["power:ballistics", "class-level:5"],
      effect: { selfMadeRangedWeaponThreatRangeBonus: 1 },
      effectDescription:
        "Armas de disparo fabricadas por você recebem +1 na margem de ameaça.",
    },
    {
      id: "unstable-catalyst",
      name: "Catalisador Instável",
      requirements: ["power:alchemist-initiate"],
      effect: {
        action: "full",
        manaCost: 3,
        craftKnownFormulaInstantly: true,
        craftingCostMultiplier: 0.5,
        duration: "scene",
        noCraftCheck: true,
      },
      effectDescription:
        "Fabrica instantaneamente um preparado ou poção de fórmula conhecida por metade do custo; dura até o fim da cena.",
    },
    {
      id: "kicks-and-curses",
      name: "Chutes e Palavrões",
      requirements: ["power:engineer"],
      effect: {
        oncePerRound: true,
        manaCost: 1,
        rerollGadgetActivationCheck: true,
      },
      effectDescription:
        "Uma vez por rodada, gasta 1 PM para repetir um teste recém-realizado de Ofício (engenhoqueiro) para ativar uma engenhoca.",
    },
    {
      id: "master-cook",
      name: "Mestre Cuca",
      requirements: ["trained:craft-cook"],
      effect: { foodNumericalBonus: 1 },
      effectDescription:
        "Aumenta em +1 o bônus numérico de todas as comidas que cozinha.",
    },
    {
      id: "boiling-mixture",
      name: "Mistura Fervilhante",
      requirements: ["power:alchemist-initiate", "class-level:5"],
      effect: { manaCost: 2, doublesAlchemyOrPotionArea: true },
      effectDescription:
        "Gasta 2 PM ao usar item alquímico ou poção para dobrar sua área de efeito.",
    },
    {
      id: "skill-mastery",
      name: "Maestria em Perícia",
      requirements: [],
      effect: {
        selectedSkillCount: "intelligence",
        skillTestOption: "choose-10",
        manaCost: 1,
        excludesAttackTests: true,
      },
      effectDescription:
        "Escolha um número de perícias treinadas igual à sua Inteligência (sem contar bônus temporários). Quando faz um teste de uma delas, pode gastar 1 PM para escolher 10 em qualquer situação, exceto testes de ataque.",
    },
    {
      id: "efficient-maintenance",
      name: "Manutenção Eficiente",
      requirements: ["power:engineer", "class-level:5"],
      effect: { gadgetUsesIncrease: true },
      effectDescription:
        "Aumenta a quantidade de usos disponíveis de suas engenhocas.",
    },
    {
      id: "master-alchemist",
      name: "Mestre Alquimista",
      requirements: [
        "attribute:intelligence:3",
        "attribute:wisdom:3",
        "power:alchemist-initiate",
        "class-level:10",
      ],
      effect: { craftPotionsWithKnownFormulasOfAnyCircle: true },
      effectDescription:
        "Permite fabricar poções com fórmulas que conheça de qualquer círculo.",
    },
    {
      id: "formula-knowledge",
      name: "Conhecimento de Fórmulas",
      requirements: ["power:alchemist-initiate"],
      repeatable: true,
      effect: { additionalAlchemyFormulas: 3 },
      effectDescription:
        "Aprende três fórmulas alquímicas adicionais; pode ser escolhido novamente.",
    },
    {
      id: "heavy-armor-crafter",
      name: "Couraceiro",
      requirements: ["trained:craft-armorer"],
      effect: {
        heavyArmorAndShieldProficiency: true,
        intelligenceMayReplaceDexterityInDefense: true,
      },
      effectDescription:
        "Concede proficiência com armaduras pesadas e escudos e permite usar Inteligência na Defesa com armadura.",
    },
    {
      id: "field-workshop",
      name: "Oficina de Campo",
      requirements: ["trained:craft"],
      effect: { fieldCrafting: true, temporaryItemBenefits: true },
      effectDescription:
        "Permite improvisar reparos e fabricar itens simples durante uma aventura.",
    },
    {
      id: "whetstone",
      name: "Pedra de Amolar",
      requirements: ["power:armorer"],
      effect: { weaponDamageBonus: 1, action: "movement", duration: "scene" },
      effectDescription:
        "Prepara uma arma para melhorar seu dano durante a cena.",
    },
    {
      id: "rapid-synthesis",
      name: "Síntese Rápida",
      requirements: ["power:alchemist-initiate"],
      effect: { alchemicalCraftingTimeReduction: true },
      effectDescription:
        "Reduz o tempo necessário para fabricar preparados alquímicos.",
    },
    {
      id: "attribute-increase",
      name: "Aumento de Atributo",
      requirements: [],
      repeatable: true,
      effect: { attributeBonus: 1, limit: "once-per-tier" },
      effectDescription:
        "Aumenta um atributo em 1. O mesmo atributo só pode receber este aumento uma vez por patamar: Iniciante (1º ao 4º nível), Veterano (5º ao 10º), Campeão (11º ao 16º) e Lenda (17º ao 20º).",
    },
  ],
  rogue: [
    {
      id: "underworld-contacts",
      name: "Contatos no Submundo",
      requirements: [],
      effect: { criminalContactInCommunity: true },
      effectDescription:
        "Encontra contatos e informações no submundo quando chega a uma comunidade.",
    },
    {
      id: "ambush",
      name: "Emboscar",
      requirements: ["trained:stealth"],
      effect: { firstRoundOnly: true, manaCost: 2, extraStandardAction: 1 },
      effectDescription:
        "Na primeira rodada do combate, gasta 2 PM para realizar uma ação padrão adicional.",
    },
    {
      id: "assassinate",
      name: "Assassinar",
      requirements: ["class-level:5"],
      effect: { attackAgainstUnawareTarget: true, extraDamage: true },
      effectDescription:
        "Aprimora o ataque furtivo contra um alvo que ainda não percebeu sua presença.",
    },
    {
      id: "escapist",
      name: "Escapista",
      requirements: [],
      effect: { acrobaticsBonus: 5, escapeManeuversBonus: 5 },
      effectDescription:
        "Recebe +5 em testes para escapar de amarras, agarrões e situações semelhantes.",
    },
    {
      id: "formidable-escape",
      name: "Fuga Formidável",
      requirements: ["attribute:intelligence:1"],
      effect: {
        action: "full",
        manaCost: 1,
        movementBonus: 3,
        acrobaticsBonus: 5,
        athleticsBonus: 5,
        ignoresDifficultTerrainMovementPenalty: true,
        duration: "scene",
        restrictedToEscapeActions: true,
        mayAttackOnlyToClearEscapePath: true,
        mayAidOnlyAlliesEscaping: true,
      },
      effectDescription:
        "Após analisar o local com uma ação completa e 1 PM, recebe +3m de deslocamento, +5 em Acrobacia e Atletismo e ignora penalidades de terreno difícil até o fim da cena. Os benefícios cessam se fizer ações sem relação direta com fugir; pode atacar apenas quem bloqueia sua fuga e ajudar aliados que também estejam fugindo.",
    },
    {
      id: "attribute-increase",
      name: "Aumento de Atributo",
      requirements: [],
      repeatable: true,
      effect: { attributeBonus: 1, limit: "once-per-tier" },
      effectDescription:
        "Aumenta um atributo em 1. O mesmo atributo só pode receber este aumento uma vez por patamar: Iniciante (1º ao 4º nível), Veterano (5º ao 10º), Campeão (11º ao 16º) e Lenda (17º ao 20º).",
    },
    {
      id: "tomb-raider",
      name: "Saqueador de Tumbas",
      requirements: [],
      effect: {
        investigationAndThieveryBonus: 5,
        trapAndMechanismResistance: true,
      },
      effectDescription:
        "Recebe +5 para localizar e desarmar armadilhas e lidar com mecanismos de tumbas.",
    },
    {
      id: "thief",
      name: "Gatuno",
      requirements: [],
      effect: { athleticsBonus: 2, climbingMobility: true },
      effectDescription:
        "Recebe +2 em Atletismo e melhora sua mobilidade em escaladas e deslocamentos difíceis.",
    },
    {
      id: "shadow",
      name: "Sombra",
      requirements: ["trained:stealth"],
      effect: { stealthBonus: 2, stealthPenaltyForActionsReduced: true },
      effectDescription:
        "Recebe +2 em Furtividade e reduz penalidades por realizar ações chamativas enquanto furtivo.",
    },
    {
      id: "arcane-thief",
      name: "Ladrão Arcano",
      requirements: ["power:mana-theft", "class-level:13"],
      effect: {
        stealSpellOnSneakAttack: true,
        spellcastingAttribute: "intelligence",
      },
      effectDescription:
        "Ao causar dano com ataque furtivo contra conjurador, rouba uma magia e pode lançá-la até o fim da cena.",
    },
    {
      id: "magic-trick",
      name: "Truque Mágico",
      requirements: ["attribute:intelligence:1"],
      repeatable: true,
      effect: {
        learnOneSpell: { circles: [1, 2] },
        spellcastingAttribute: "intelligence",
      },
      effectDescription:
        "Aprende uma magia de 1º ou 2º círculo; pode ser escolhido para magias diferentes.",
    },
    {
      id: "rogue-speed",
      name: "Velocidade Ladina",
      requirements: ["attribute:dexterity:2", "trained:initiative"],
      effect: { oncePerRound: true, manaCost: 2, extraMovementAction: 1 },
      effectDescription:
        "Uma vez por rodada, gasta 2 PM para realizar uma ação de movimento adicional.",
    },
    {
      id: "hand-over-mouth",
      name: "Mão na Boca",
      requirements: ["trained:fight"],
      effect: { grappleBonus: 2, sneakAttackCanSilenceTarget: true },
      effectDescription:
        "Recebe +2 em agarrar e pode silenciar uma criatura ao acertá-la com ataque furtivo e agarrá-la.",
    },
    {
      id: "persistent-poison",
      name: "Veneno Persistente",
      requirements: ["power:potent-poison", "class-level:8"],
      effect: { poisonDurationOrRepeat: true },
      effectDescription:
        "Aumenta a persistência dos venenos aplicados aos ataques.",
    },
    {
      id: "quick-hands",
      name: "Mãos Rápidas",
      requirements: ["attribute:dexterity:2", "trained:thievery"],
      effect: {
        oncePerRound: true,
        manaCost: 1,
        thieveryActionAsFree: true,
        eligibleActions: ["open-lock", "hide-item", "pickpocket", "sabotage"],
      },
      effectDescription:
        "Uma vez por rodada, ao abrir fechaduras, ocultar item, fazer punga ou sabotar com Ladinagem, pode gastar 1 PM para realizar a ação como livre.",
    },
    {
      id: "potent-poison",
      name: "Veneno Potente",
      requirements: ["trained:craft-alchemist"],
      effect: { poisonSaveDcBonus: 5 },
      effectDescription: "Aumenta em +5 a CD dos venenos que utiliza.",
    },
    {
      id: "criminal-mind",
      name: "Mente Criminosa",
      requirements: ["attribute:intelligence:1"],
      effect: { intelligenceToSkills: ["thievery", "stealth"] },
      effectDescription:
        "Soma Inteligência aos testes de Ladinagem e Furtividade.",
    },
    {
      id: "opportunism",
      name: "Oportunismo",
      requirements: ["class-level:6"],
      effect: {
        oncePerRound: true,
        immediateMeleeAttackAgainstMarkedTarget: true,
      },
      effectDescription:
        "Uma vez por rodada, aproveita uma abertura para atacar imediatamente um inimigo vulnerável.",
    },
    {
      id: "defensive-roll",
      name: "Rolamento Defensivo",
      requirements: ["trained:reflexes"],
      effect: { reduceDamageWithReflexes: true, avoidsProne: true },
      effectDescription:
        "Usa uma esquiva acrobática para reduzir dano recebido e evitar cair.",
    },
    {
      id: "mana-theft",
      name: "Roubo de Mana",
      requirements: [],
      effect: {
        temporaryManaPerSneakDamageDie: 1,
        targetLosesManaPerDie: 1,
        oncePerScene: true,
      },
      effectDescription:
        "Uma vez por cena, ao causar dano com ataque furtivo, recebe 1 PM temporário e o alvo perde 1 PM para cada dado de ataque furtivo.",
    },
  ],
  fighter: [
    {
      id: "improvised-weapon",
      name: "Arma Improvisada",
      requirements: [],
      effect: { improvisedWeaponPenaltyReduction: true },
      effectDescription:
        "Reduz penalidades e melhora o uso de armas improvisadas.",
    },
    {
      id: "until-hit",
      name: "Até Acertar",
      requirements: [],
      effect: { attackRerollOrPersistence: true },
      effectDescription:
        "Permite insistir em ataques até acertar, conforme a condição do poder.",
    },
    {
      id: "attribute-increase",
      name: "Aumento de Atributo",
      requirements: [],
      repeatable: true,
      effect: { attributeBonus: 1, limit: "once-per-tier" },
      effectDescription:
        "Aumenta um atributo em 1. O mesmo atributo só pode receber este aumento uma vez por patamar: Iniciante (1º ao 4º nível), Veterano (5º ao 10º), Campeão (11º ao 16º) e Lenda (17º ao 20º).",
    },
    {
      id: "calloused-arms",
      name: "Braços Calejados",
      requirements: [],
      effect: { unarmedDamageBonus: true },
      effectDescription:
        "Aprimora o dano e a resistência dos ataques desarmados.",
    },
    {
      id: "headbutt",
      name: "Cabeçada",
      requirements: [],
      effect: { unarmedAttackOption: true, stunOrCondition: true },
      effectDescription:
        "Adiciona uma cabeçada como opção de ataque desarmado.",
    },
    {
      id: "grapple",
      name: "Chave",
      requirements: [],
      effect: { grappleBonus: true, controlGrappledTarget: true },
      effectDescription:
        "Aprimora manobras de agarrar e o controle de criaturas agarradas.",
    },
    {
      id: "ring-confidence",
      name: "Confiança dos Ringues",
      requirements: [],
      effect: { arenaReputationBonus: true },
      effectDescription:
        "A experiência nos ringues concede benefícios em combates e apresentações em arenas.",
    },
    {
      id: "cocky",
      name: "Convencido",
      requirements: [],
      effect: { charismaOrIntimidationCombatBonus: true },
      effectDescription:
        "Usa sua confiança e presença para obter vantagem em confrontos.",
    },
    {
      id: "low-blow",
      name: "Golpe Baixo",
      requirements: [],
      effect: { unarmedAttackImposesCondition: true },
      effectDescription:
        "Aplica uma condição debilitante ao acertar um ataque desarmado.",
    },
    {
      id: "reckless-blow",
      name: "Golpe Imprudente",
      requirements: [],
      effect: { tradeDefenseForDamage: true },
      effectDescription:
        "Troca proteção por maior potencial de dano em ataques desarmados.",
    },
    {
      id: "immobilization",
      name: "Imobilização",
      requirements: [],
      effect: { grappleTargetMovementDenied: true },
      effectDescription: "Impede o deslocamento de uma criatura agarrada.",
    },
    {
      id: "toughened",
      name: "Trincado",
      requirements: [],
      effect: { hitPointsBonus: true },
      effectDescription:
        "Aumenta sua resistência física e capacidade de suportar dano.",
    },
    {
      id: "brawling",
      name: "Trocação",
      requirements: [],
      effect: { extraUnarmedAttack: true },
      effectDescription: "Permite encadear ataques desarmados adicionais.",
    },
    {
      id: "street-talk",
      name: "Língua dos Becos",
      requirements: ["attribute:strength:1"],
      effect: { manaCost: 1, charismaSkillBonus: true },
      effectDescription:
        "Gasta 1 PM para somar Força a um teste de perícia baseado em Carisma.",
    },
    {
      id: "chaotic-brawling",
      name: "Trocação Tumultuosa",
      requirements: ["power:brawling"],
      effect: { manaCost: 2, attackAllAdjacentCreatures: true },
      effectDescription:
        "Ao agredir desarmado, gasta 2 PM para atacar todas as criaturas adjacentes.",
    },
    {
      id: "ground-fighter",
      name: "Lutador de Chão",
      requirements: [],
      effect: { grappleAndTripAttackBonus: 2 },
      effectDescription:
        "Recebe +2 em ataques para agarrar e derrubar e melhora seus ataques contra criaturas agarradas.",
    },
    {
      id: "arena-name",
      name: "Nome na Arena",
      requirements: ["class-level:11"],
      effect: { arenaReputationAndSocialAttitude: true },
      effectDescription:
        "Sua fama nos ringues melhora a reação de pessoas que conhecem sua reputação.",
    },
    {
      id: "bully",
      name: "Valentão",
      requirements: [],
      effect: {
        attackAndDamageBonus: 2,
        againstConditions: ["prone", "flat-footed", "flanked", "helpless"],
      },
      effectDescription:
        "Recebe +2 em ataques e dano contra oponentes caídos, desprevenidos, flanqueados ou indefesos.",
    },
    {
      id: "flying-kick",
      name: "Voadora",
      requirements: [],
      effect: { chargeUnarmedDamageBonus: true },
      effectDescription:
        "Aprimora o dano de um ataque desarmado realizado durante uma investida.",
    },
    {
      id: "adamant-fists",
      name: "Punhos de Adamante",
      requirements: ["class-level:8"],
      effect: { unarmedDamageCountsAsAdamant: true },
      effectDescription:
        "Seus ataques desarmados recebem propriedades de adamante para superar reduções de dano.",
    },
    {
      id: "trip",
      name: "Rasteira",
      requirements: [],
      effect: { unarmedHitKnocksProne: true },
      effectDescription:
        "Ao acertar um ataque desarmado, pode deixar o alvo caído.",
    },
    {
      id: "fit",
      name: "Sarado",
      requirements: ["attribute:strength:3"],
      effect: { strengthToHitPointsAndFortitude: true },
      effectDescription:
        "Soma Força aos PV e à Fortitude; também pode usar Força em Diplomacia com pessoas impressionadas por seu físico.",
    },
    {
      id: "devastating-sequence",
      name: "Sequência Destruidora",
      requirements: ["class-level:6"],
      effect: { consecutiveUnarmedAttacksIncreaseDamage: true },
      effectDescription:
        "Aumenta o dano de ataques desarmados consecutivos durante a mesma sequência.",
    },
  ],
  noble: [
    {
      id: "privileged-education",
      name: "Educação Privilegiada",
      requirements: [],
      effect: { trainedSkill: true },
      effectDescription:
        "Recebe treinamento adicional em uma perícia ligada à sua educação nobre.",
    },
    {
      id: "strategist",
      name: "Estrategista",
      requirements: ["attribute:intelligence:1", "trained:war"],
      effect: { allyExtraMovementAction: true },
      effectDescription:
        "Coordena um aliado para que ele realize uma ação de movimento adicional no próximo turno.",
    },
    {
      id: "shining-armor",
      name: "Armadura Brilhante",
      requirements: ["class-level:8"],
      effect: { charismaReplacesDexterityInDefenseWithArmor: true },
      effectDescription:
        "Permite usar Carisma no lugar de Destreza na Defesa enquanto usa armadura.",
    },
    {
      id: "favor",
      name: "Favor",
      requirements: [],
      effect: { manaCost: 5, socialRequest: true },
      effectDescription:
        "Usa influência para pedir favores a pessoas poderosas, com custo e dificuldade definidos pelo mestre.",
    },
    {
      id: "attribute-increase",
      name: "Aumento de Atributo",
      requirements: [],
      repeatable: true,
      effect: { attributeBonus: 1, limit: "once-per-tier" },
      effectDescription:
        "Aumenta um atributo em 1. O mesmo atributo só pode receber este aumento uma vez por patamar: Iniciante (1º ao 4º nível), Veterano (5º ao 10º), Campeão (11º ao 16º) e Lenda (17º ao 20º).",
    },
    {
      id: "feudal-authority",
      name: "Autoridade Feudal",
      requirements: ["class-level:6"],
      effect: {
        action: "one-hour",
        manaCost: 2,
        recruitsBeginnerPartners: true,
      },
      effectDescription:
        "Conclama pessoas comuns a ajudá-lo como parceiros iniciantes até o fim da aventura.",
    },
    {
      id: "general",
      name: "General",
      requirements: ["power:strategist", "class-level:12"],
      effect: { strategistAffectsMultipleAllies: true },
      effectDescription:
        "Amplia os benefícios de Estrategista para coordenar vários aliados.",
    },
    {
      id: "tyrant-shout",
      name: "Grito Tirânico",
      requirements: ["class-level:8"],
      effect: {
        action: "standard",
        manaCost: 2,
        area: "short",
        intimidationAffectsAllEnemies: true,
      },
      effectDescription:
        "Usa uma ordem intimidadora para afetar todos os inimigos em alcance curto.",
    },
    {
      id: "powerful-voice",
      name: "Voz Poderosa",
      requirements: [],
      effect: { diplomacyAndIntimidationBonus: 2, nobleAbilityRange: "medium" },
      effectDescription:
        "Recebe +2 em Diplomacia e Intimidação e aumenta o alcance curto de suas habilidades de nobre para médio.",
    },
    {
      id: "inspire-confidence",
      name: "Inspirar Confiança",
      requirements: [],
      effect: { allySkillBonus: true },
      effectDescription:
        "Sua presença melhora o desempenho dos aliados em testes de perícia.",
    },
    {
      id: "inspire-glory",
      name: "Inspirar Glória",
      requirements: ["power:inspire-confidence", "class-level:8"],
      effect: { allyCombatBonus: true },
      effectDescription:
        "Aprimora a inspiração para beneficiar os aliados em combate.",
    },
    {
      id: "court-game",
      name: "Jogo da Corte",
      requirements: [],
      effect: { manaCost: 1, rerollInsightOrNobility: true },
      effectDescription:
        "Gasta 1 PM para rolar novamente um teste de Intuição ou Nobreza.",
    },
    {
      id: "lead-by-example",
      name: "Liderar pelo Exemplo",
      requirements: ["class-level:6"],
      effect: { manaCost: 2, alliesRepeatSuccessfulSkillCheck: true },
      effectDescription:
        "Quando passa em um teste de perícia, gasta 2 PM para permitir que aliados repitam o mesmo teste.",
    },
    {
      id: "golden-tongue",
      name: "Língua de Ouro",
      requirements: ["power:silver-tongue", "class-level:8"],
      effect: {
        action: "standard",
        manaCost: 4,
        charmEffect: "enfeitiçar",
        enhancements: ["sugerir-acao", "afetar-todas-as-criaturas-no-alcance"],
        save: "will",
        difficultyClass: "charisma",
        isMagical: false,
      },
      effectDescription:
        "Gasta uma ação padrão e 4 PM para reproduzir Enfeitiçar com os aprimoramentos de sugerir ação e afetar todas as criaturas no alcance (CD Car); não é uma habilidade mágica.",
    },
    {
      id: "silver-tongue",
      name: "Língua de Prata",
      requirements: [],
      effect: { skillCheckBonus: true },
      effectDescription: "Aprimora testes sociais com sua eloquência.",
    },
    {
      id: "quick-tongue",
      name: "Língua Rápida",
      requirements: [],
      effect: { diplomacyActionReduction: true },
      effectDescription:
        "Permite realizar determinadas interações sociais com maior rapidez.",
    },
    {
      id: "majestic-presence",
      name: "Presença Majestosa",
      requirements: ["class-level:16"],
      effect: { hostileActionWillSave: true, saveAttribute: "charisma" },
      effectDescription:
        "Sua presença intimida criaturas inteligentes que tentem agir hostilmente contra você.",
    },
    {
      id: "noble-title",
      name: "Título",
      requirements: ["power:feudal-authority", "class-level:10"],
      effect: {
        nobleTitle: true,
        requiresLandsOrServiceToNoble: true,
      },
      effectDescription:
        "Adquire um título de nobreza. No início de cada aventura, recebe 20 TO por nível de nobre ou a ajuda de um parceiro veterano. Exige ter conquistado terras ou realizado um serviço para um nobre que possa se tornar seu suserano.",
    },
  ],
  paladin: [
    {
      id: "sacred-weapon",
      name: "Arma Sagrada",
      requirements: ["devotee-except:lena,marah"],
      effect: {
        divineStrikeDamageDie: "d12",
        requiresDeityFavoredWeapon: true,
      },
      effectDescription:
        "Quando usa Golpe Divino com a arma preferida da divindade, o dado de dano do Golpe Divino aumenta para d12.",
    },
    {
      id: "attribute-increase",
      name: "Aumento de Atributo",
      requirements: [],
      repeatable: true,
      effect: { attributeBonus: 1, limit: "once-per-tier" },
      effectDescription:
        "Aumenta um atributo em 1. O mesmo atributo só pode receber este aumento uma vez por patamar: Iniciante (1º ao 4º nível), Veterano (5º ao 10º), Campeão (11º ao 16º) e Lenda (17º ao 20º).",
    },
    {
      id: "anti-magic-aura",
      name: "Aura Antimagia",
      requirements: ["class-level:14"],
      effect: { auraSuppressesMagic: true },
      effectDescription:
        "Enquanto a aura estiver ativa, interfere em efeitos mágicos próximos.",
    },
    {
      id: "burning-aura",
      name: "Aura Ardente",
      requirements: ["class-level:10"],
      effect: { auraDamage: "5 + charisma", damageType: "light" },
      effectDescription: "A aura causa dano de luz a inimigos próximos.",
    },
    {
      id: "healing-aura",
      name: "Aura de Cura",
      requirements: ["class-level:6"],
      effect: { auraHealing: "charisma" },
      effectDescription: "A aura restaura PV de aliados próximos.",
    },
    {
      id: "invincibility-aura",
      name: "Aura de Invencibilidade",
      requirements: ["class-level:18"],
      effect: { auraDamageReduction: true },
      effectDescription: "A aura protege você e seus aliados contra dano.",
    },
    {
      id: "powerful-aura",
      name: "Aura Poderosa",
      requirements: ["class-level:6"],
      effect: { auraRadius: 30 },
      effectDescription: "Aumenta o raio da aura para 30 m.",
    },
    {
      id: "judgment-salvation",
      name: "Julgamento Divino: Salvação",
      requirements: [],
      effect: { manaCost: 2, markEnemy: true, allyProtection: true },
      effectDescription:
        "Marca um inimigo e protege aliados contra seus ataques.",
    },
    {
      id: "divine-glow",
      name: "Fulgor Divino",
      requirements: [],
      effect: { divineStrikeAffectsNearbyEnemies: true },
      effectDescription:
        "Amplia o efeito do Golpe Divino para atingir inimigos próximos.",
    },
    {
      id: "judgment-remorse",
      name: "Julgamento Divino: Arrependimento",
      requirements: [],
      effect: { markedEnemyNextAttackPenalty: true },
      effectDescription: "Marca um inimigo e pune sua próxima agressão.",
    },
    {
      id: "judgment-vindication",
      name: "Julgamento Divino: Vindicação",
      requirements: [],
      effect: { markedEnemyDamageRetaliation: true },
      effectDescription:
        "Retalia contra inimigo marcado quando ele causa dano a você ou aliados.",
    },
    {
      id: "judgment-authority",
      name: "Julgamento Divino: Autoridade",
      requirements: [],
      effect: { willSaveOrObey: true },
      effectDescription:
        "Pode compelir um inimigo a obedecer a uma ordem simples após falhar em Vontade.",
    },
    {
      id: "judgment-zeal",
      name: "Julgamento Divino: Zelo",
      requirements: [],
      effect: { doubleMovementTowardMarkedTarget: true },
      effectDescription:
        "Dobra o deslocamento ao se mover na direção do alvo marcado.",
    },
    {
      id: "judgment-courage",
      name: "Julgamento Divino: Coragem",
      requirements: [],
      effect: {
        manaCost: 2,
        fearImmunity: true,
        attackBonusAgainstHighestNdEnemy: 2,
      },
      effectDescription:
        "Inspira uma criatura, tornando-a imune a medo e concedendo +2 em ataques contra o inimigo de maior ND.",
    },
    {
      id: "judgment-illumination",
      name: "Julgamento Divino: Iluminação",
      requirements: [],
      effect: { temporaryManaOnHitMarkedTarget: 2, oncePerScene: true },
      effectDescription:
        "Marca inimigo e concede 2 PM temporários ao acertá-lo em combate corpo a corpo.",
    },
    {
      id: "judgment-justice",
      name: "Julgamento Divino: Justiça",
      requirements: [],
      effect: {
        manaCost: 2,
        markedEnemyRetaliationDamage: "half-damage-as-light",
      },
      effectDescription:
        "Marca inimigo; se ele causar dano a você ou aliado, pode sofrer dano de luz equivalente à metade do dano causado.",
    },
    {
      id: "judgment-liberation",
      name: "Julgamento Divino: Libertação",
      requirements: [],
      effect: { manaCost: 5, removeNegativeCondition: true },
      effectDescription:
        "Remove uma condição negativa de uma criatura em alcance curto.",
    },
    {
      id: "prayer",
      name: "Orar",
      requirements: [],
      repeatable: true,
      effect: { learnOneDivineSpell: 1, spellcastingAttribute: "wisdom" },
      effectDescription:
        "Aprende uma magia divina de 1º círculo; pode ser escolhido novamente.",
    },
    {
      id: "virtue-charity",
      name: "Virtude Paladinesca: Caridade",
      requirements: [],
      effect: { allyTargetedPaladinAbilityCostReduction: 1 },
      effectDescription:
        "Reduz em 1 PM o custo de habilidades de paladino que tenham um aliado como alvo.",
    },
    {
      id: "virtue-chastity",
      name: "Virtude Paladinesca: Castidade",
      requirements: [],
      effect: { immunityToEnchantment: true, insightBonusToDetectBluff: 5 },
      effectDescription:
        "Torna-se imune a encantamento e recebe +5 em Intuição para perceber blefes.",
    },
    {
      id: "virtue-compassion",
      name: "Virtude Paladinesca: Compaixão",
      requirements: [],
      effect: { layOnHandsRange: "short", healingPerMana: "2d6+1" },
      effectDescription:
        "Permite usar Cura pelas Mãos em alcance curto e cura 2d6+1 por PM.",
    },
    {
      id: "virtue-humility",
      name: "Virtude Paladinesca: Humildade",
      requirements: [],
      effect: { firstRoundPrayerTemporaryMana: "charisma" },
      effectDescription:
        "Na primeira rodada, pode rezar para receber PM temporários iguais ao Carisma até o fim da cena.",
    },
    {
      id: "virtue-temperance",
      name: "Virtude Paladinesca: Temperança",
      requirements: [],
      effect: { consumableItemsProvideTwoUses: true },
      effectDescription:
        "Alimentos, itens alquímicos e poções consumidos por você rendem duas doses.",
    },
  ],

  barbarian: [
    {
      id: "bronze-soul",
      name: "Alma de Bronze",
      requirements: [],
      effect: { temporaryHitPointsOnRage: "class-level + strength" },
      effectDescription:
        "Ao entrar em Fúria, recebe PV temporários iguais ao nível de bárbaro + Força.",
    },
    {
      id: "attribute-increase",
      name: "Aumento de Atributo",
      requirements: [],
      repeatable: true,
      effect: { attributeBonus: 1, limit: "once-per-tier" },
      effectDescription:
        "Aumenta um atributo em 1. O mesmo atributo só pode receber este aumento uma vez por patamar: Iniciante (1º ao 4º nível), Veterano (5º ao 10º), Campeão (11º ao 16º) e Lenda (17º ao 20º).",
    },
    {
      id: "frightening-shout",
      name: "Brado Assustador",
      requirements: ["trained:intimidation"],
      effect: {
        action: "movement",
        manaCost: 1,
        range: "short",
        condition: "vulnerable",
        duration: "scene",
      },
      effectDescription:
        "Gasta 1 PM para deixar inimigos em alcance curto vulneráveis até o fim da cena.",
    },
    {
      id: "brutal-critical",
      name: "Crítico Brutal",
      requirements: ["class-level:6"],
      effect: { meleeAndThrownCriticalMultiplier: 1 },
      effectDescription:
        "Aumenta em +1 o multiplicador de crítico com armas corpo a corpo e de arremesso.",
    },
    {
      id: "destroyer",
      name: "Destruidor",
      requirements: ["attribute:strength:1"],
      effect: {
        rerollWeaponDamageResults: [1, 2],
        weaponRestriction: "two-handed-melee",
      },
      effectDescription:
        "Com arma corpo a corpo de duas mãos, pode rolar novamente resultados 1 ou 2 nos dados de dano.",
    },
    {
      id: "unbreakable-spirit",
      name: "Espírito Inquebrável",
      requirements: ["power:bronze-soul"],
      effect: { ragePreventsUnconsciousnessAtZero: true },
      effectDescription:
        "Durante a Fúria, não fica inconsciente ao chegar a 0 PV ou menos; ainda morre ao atingir metade dos PV máximos em negativo.",
    },
    {
      id: "powerful-blow",
      name: "Golpe Poderoso",
      requirements: [],
      effect: { manaCost: 1, extraWeaponDamageDie: 1 },
      effectDescription:
        "Ao acertar ataque corpo a corpo ou de arremesso, gasta 1 PM para causar um dado extra de dano da arma.",
    },
    {
      id: "momentum",
      name: "Ímpeto",
      requirements: [],
      effect: { manaCost: 1, movementBonus: 6, durationRounds: 1 },
      effectDescription:
        "Gasta 1 PM para aumentar o deslocamento em 6 m por uma rodada.",
    },
    {
      id: "reckless-charge",
      name: "Investida Imprudente",
      requirements: [],
      effect: { chargeDefensePenalty: -5, extraDamage: "1d12" },
      effectDescription:
        "Ao investir, pode aumentar a penalidade na Defesa para –5 e causar +1d12 de dano.",
    },
    {
      id: "iron-skin",
      name: "Pele de Ferro",
      requirements: [],
      effect: { defenseBonus: 4, noHeavyArmor: true },
      effectDescription:
        "Recebe +4 na Defesa se não estiver usando armadura pesada.",
    },
    {
      id: "steel-skin",
      name: "Pele de Aço",
      requirements: ["power:iron-skin", "class-level:8"],
      effect: { ironSkinDefenseBonus: 8 },
      effectDescription: "Aumenta para +8 o bônus de Defesa de Pele de Ferro.",
    },
    {
      id: "enemy-blood",
      name: "Sangue dos Inimigos",
      requirements: [],
      effect: {
        rageCriticalOrDefeatStackingBonus: 1,
        maximum: "class-level",
        appliesTo: ["attack", "damage"],
      },
      effectDescription:
        "Durante a Fúria, críticos ou reduzir inimigo a 0 PV concedem +1 cumulativo em ataques e dano, limitado ao nível.",
    },
    {
      id: "superstition",
      name: "Superstição",
      requirements: [],
      effect: { magicResistance: 5 },
      effectDescription: "Recebe resistência a magia +5.",
    },
    {
      id: "spirit-totem",
      name: "Totem Espiritual",
      requirements: ["attribute:wisdom:1", "class-level:4"],
      effect: {
        manaBonus: "wisdom",
        learnTotemSpell: true,
        castWhileRaging: true,
      },
      effectDescription:
        "Soma Sabedoria aos PM e aprende a magia do animal totêmico escolhido, podendo conjurá-la durante a Fúria.",
    },
    {
      id: "uncanny-dodge",
      name: "Esquiva Sobrenatural",
      requirements: [],
      effect: { cannotBeSurprised: true },
      effectDescription: "Nunca fica surpreendido.",
    },
    {
      id: "indomitable-strength",
      name: "Força Indomável",
      requirements: [],
      effect: {
        manaCost: 1,
        addClassLevelToCheck: ["strength", "athletics"],
        canUseAfterRoll: true,
      },
      effectDescription:
        "Gasta 1 PM para somar o nível de bárbaro a um teste de Força ou Atletismo, após rolar e antes do resultado ser declarado.",
    },
    {
      id: "frenzy",
      name: "Frenesi",
      requirements: [],
      effect: {
        oncePerRound: true,
        whileRaging: true,
        manaCost: 2,
        extraMeleeOrThrownAttack: 1,
      },
      effectDescription:
        "Uma vez por rodada durante a Fúria, gasta 2 PM ao agredir para fazer um ataque adicional.",
    },
    {
      id: "savanna-rage",
      name: "Fúria da Savana",
      requirements: [],
      effect: { movementBonus: 3, rageBonusesApplyToThrownWeapons: true },
      effectDescription:
        "Aumenta o deslocamento em 3 m e aplica os bônus da Fúria também a armas de arremesso.",
    },
    {
      id: "raging-fury",
      name: "Fúria Raivosa",
      requirements: [],
      effect: { manaCost: 1, extendRageWhenNoHostileEffect: true },
      effectDescription:
        "Paga 1 PM para manter a Fúria por mais uma rodada quando ela terminaria por falta de ataque ou efeito hostil.",
    },
    {
      id: "primal-vigor",
      name: "Vigor Primal",
      requirements: [],
      effect: {
        action: "movement",
        manaLimit: "constitution",
        healingPerMana: "1d12",
      },
      effectDescription:
        "Gasta uma ação de movimento e até uma quantidade de PM igual à Constituição para recuperar 1d12 PV por PM.",
    },
  ],
  buccaneer: [
    {
      id: "gambler",
      name: "Apostador",
      requirements: ["trained:gambling"],
      effect: { downtimeGambling: true },
      effectDescription:
        "Permite apostar em jogos de azar durante um dia, com ganhos e perdas definidos por apostas e CDs crescentes.",
    },
    {
      id: "abuse-the-weak",
      name: "Abusar dos Fracos",
      requirements: ["power:sea-scourge"],
      effect: { damageStepAgainstFear: 1 },
      effectDescription:
        "Aumenta em um passo o dano contra criaturas sob condição de medo.",
    },
    {
      id: "friends-at-port",
      name: "Amigos no Porto",
      requirements: ["attribute:charisma:1", "class-level:6"],
      effect: { portCommunityContact: true, partnerDurationDays: 1 },
      effectDescription:
        "Em comunidade portuária, pode encontrar um contato que concede favor ou atua como parceiro veterano por um dia.",
    },
    {
      id: "parry",
      name: "Aparar",
      requirements: ["power:fencer"],
      effect: {
        oncePerRound: true,
        manaCost: 1,
        attackCheckBonus: "class-level",
        weaponRestriction: "light-or-agile-melee",
      },
      effectDescription:
        "Uma vez por rodada, gasta 1 PM para testar ataque com bônus igual ao nível; se superar o ataque adversário, evita-o.",
    },
    {
      id: "acrobatic-attack",
      name: "Ataque Acrobático",
      requirements: [],
      effect: { attackAndDamageBonus: 2 },
      effectDescription:
        "Recebe +2 no ataque e no dano ao se aproximar com salto ou pirueta e atacar no mesmo turno.",
    },
    {
      id: "attribute-increase",
      name: "Aumento de Atributo",
      requirements: [],
      repeatable: true,
      effect: { attributeBonus: 1, limit: "once-per-tier" },
      effectDescription:
        "Aumenta um atributo em 1. O mesmo atributo só pode receber este aumento uma vez por patamar: Iniciante (1º ao 4º nível), Veterano (5º ao 10º), Campeão (11º ao 16º) e Lenda (17º ao 20º).",
    },
    {
      id: "eager-adventurer",
      name: "Aventureiro Ávido",
      requirements: [],
      effect: {
        oncePerRound: true,
        manaCost: 5,
        extraAction: ["standard", "movement"],
        surtoHeroicoDiscount: 2,
      },
      effectDescription:
        "Uma vez por rodada, gasta 5 PM para uma ação padrão ou de movimento adicional; Surto Heroico reduz o custo em 2 PM.",
    },
    {
      id: "partygoer",
      name: "Folião",
      requirements: ["attribute:charisma:1"],
      effect: { charismaSkillBonus: 2, socialAttitudeImprovement: 1 },
      effectDescription:
        "Em festas e ambientes sociais, recebe +2 em perícias de Carisma e melhora em uma categoria a atitude das pessoas.",
    },
    {
      id: "point-blank-shot",
      name: "Grudar o Cano",
      requirements: ["trained:fight", "power:gunfighter"],
      effect: {
        removesAdjacentFirearmPenalty: true,
        damageStepAgainstAdjacentTarget: 1,
      },
      effectDescription:
        "Remove a penalidade de –5 ao disparar arma de fogo contra inimigo adjacente e aumenta o dano em um passo.",
    },
    {
      id: "sea-legs",
      name: "Pernas do Mar",
      requirements: [],
      effect: {
        skillBonuses: { acrobatics: 2, athletics: 2 },
        noFlatFootedWhileBalancingOrClimbing: true,
      },
      effectDescription:
        "Recebe +2 em Acrobacia e Atletismo e mantém mobilidade ao se equilibrar ou escalar.",
    },
    {
      id: "gunfighter",
      name: "Pistoleiro",
      requirements: [],
      effect: { firearmProficiency: true, firearmDamageBonus: 2 },
      effectDescription:
        "Concede proficiência com armas de fogo e +2 nas rolagens de dano com elas.",
    },
    {
      id: "paralyzing-presence",
      name: "Presença Paralisante",
      requirements: ["attribute:charisma:1", "class-level:4"],
      effect: {
        initiativeAddsCharisma: true,
        firstInitiativeGetsExtraStandardAction: true,
      },
      effectDescription:
        "Soma Carisma à Iniciativa e, se for o primeiro, recebe uma ação padrão adicional na primeira rodada.",
    },
    {
      id: "riposte",
      name: "Ripostar",
      requirements: ["power:parry", "class-level:12"],
      effect: {
        manaCost: 1,
        immediateMeleeCounterattackOnSuccessfulParry: true,
      },
      effectDescription:
        "Quando Aparar evita um ataque, pode gastar 1 PM para contra-atacar imediatamente se o inimigo estiver ao alcance.",
    },
    {
      id: "audacious-bravado",
      name: "Bravata Audaz",
      requirements: [],
      effect: { adventureManaBonusPerBuccaneerLevel: 2 },
      effectDescription:
        "Ao cumprir um desafio público específico, recebe +2 PM por nível de bucaneiro até o fim da aventura.",
    },
    {
      id: "reckless-bravado",
      name: "Bravata Imprudente",
      requirements: [],
      effect: {
        firstRoundRestriction: true,
        victoryAttackBonus: 2,
        victoryThreatRangeBonus: 2,
      },
      effectDescription:
        "Assume uma restrição real durante o combate; se vencer, recebe +2 em ataques e margem de ameaça até o fim da aventura.",
    },
    {
      id: "en-garde",
      name: "En Garde",
      requirements: ["power:fencer"],
      effect: {
        action: "movement",
        manaCost: 1,
        threatRangeBonus: 2,
        defenseBonus: 2,
      },
      effectDescription:
        "Assume postura com arma leve ou ágil, recebendo +2 na margem de ameaça e na Defesa.",
    },
    {
      id: "fencer",
      name: "Esgrimista",
      requirements: ["attribute:intelligence:1"],
      effect: { intelligenceToMeleeDamage: true, maximumBonus: "class-level" },
      effectDescription:
        "Soma Inteligência ao dano com armas corpo a corpo leves ou ágeis, limitado ao nível de bucaneiro.",
    },
    {
      id: "sea-scourge",
      name: "Flagelo dos Mares",
      requirements: ["trained:intimidation"],
      effect: {
        learnNonMagicalSpellLikeAbility: "amedrontar",
        keyAttribute: "charisma",
      },
      effectDescription:
        "Aprende a causar medo por presença e intimidação; não é uma habilidade mágica.",
    },
    {
      id: "touche",
      name: "Touché",
      requirements: ["power:fencer", "class-level:10"],
      effect: { manaCost: 2, damageStep: 1, threatRangeBonus: 5 },
      effectDescription:
        "Ao se aproximar e atacar com arma corpo a corpo leve ou ágil, pode gastar 2 PM para aumentar o dano em um passo e a margem de ameaça em +5.",
    },
  ],
  hunter: [
    {
      id: "ambidexterity",
      name: "Ambidestria",
      requirements: ["attribute:dexterity:2"],
      effect: { offHandPenaltyReduction: 2 },
      effectDescription: "Reduz as penalidades por lutar com duas armas.",
    },
    {
      id: "trap-spikes",
      name: "Armadilha: Espinhos",
      requirements: [],
      effect: {
        trap: true,
        damage: "6d6",
        area: "3m-square",
        reflexesSave: "wisdom",
        successDamageFraction: 0.5,
      },
      effectDescription:
        "Prepara armadilha que causa 6d6 de dano à primeira criatura que entrar na área; Reflexos reduz o dano à metade.",
    },
    {
      id: "trap-net",
      name: "Armadilha: Rede",
      requirements: [],
      effect: {
        trap: true,
        area: "3m-square",
        entanglesCreatures: true,
        movementDeniedUntilEscape: true,
      },
      effectDescription:
        "Prepara armadilha que deixa todas as criaturas na área enredadas e incapazes de sair até escapar.",
    },
    {
      id: "trap-arataca",
      name: "Armadilha: Arataca",
      requirements: [],
      effect: { trap: true, damage: "2d6-piercing", condition: "grappled" },
      effectDescription:
        "A vítima sofre 2d6 de dano de perfuração e fica agarrada; escapa com ação padrão e teste de Força ou Acrobacia contra CD de Sabedoria.",
    },
    {
      id: "trap-loop",
      name: "Armadilha: Laço",
      requirements: [],
      effect: {
        trap: true,
        reflexesSave: true,
        successCondition: "prone",
        failureCondition: "grappled",
      },
      effectDescription:
        "A vítima faz Reflexos contra CD de Sabedoria; se passar, fica caída, se falhar, fica agarrada.",
    },
    {
      id: "trapper",
      name: "Armadilheiro",
      requirements: [
        "power:trap-arataca-or-trap-spikes-or-trap-loop-or-trap-net",
        "class-level:5",
      ],
      effect: { trapSearchAndSaveDcBonus: 5, wisdomToTrapDamage: true },
      effectDescription:
        "Aumenta em +5 a CD para encontrar e resistir às suas armadilhas e soma Sabedoria ao dano delas.",
    },
    {
      id: "archer",
      name: "Arqueiro",
      requirements: ["attribute:wisdom:1"],
      effect: { wisdomToRangedWeaponDamage: true, maximumBonus: "class-level" },
      effectDescription:
        "Soma Sabedoria ao dano com armas de ataque à distância, limitado ao nível de caçador.",
    },
    {
      id: "ambush",
      name: "Emboscar",
      requirements: ["trained:stealth"],
      effect: { firstRoundOnly: true, manaCost: 2, extraStandardAction: 1 },
      effectDescription:
        "Na primeira rodada do combate, gasta 2 PM para realizar uma ação padrão adicional.",
    },
    {
      id: "wild-empathy",
      name: "Empatia Selvagem",
      requirements: [],
      effect: {
        communicateWithAnimals: true,
        useAnimalHandlingForDiplomacy: true,
      },
      effectDescription:
        "Comunica-se com animais por linguagem corporal e vocalizações e usa Adestramento para mudar atitude e persuadir.",
    },
    {
      id: "skirmish",
      name: "Escaramuça",
      requirements: ["attribute:dexterity:2", "class-level:6"],
      effect: {
        afterMovement: 6,
        defenseBonus: 2,
        reflexesBonus: 2,
        damageBonus: "1d8",
        noHeavyArmor: true,
      },
      effectDescription:
        "Após mover-se pelo menos 6 m, recebe +2 na Defesa e Reflexos e +1d8 no dano até o próximo turno; não funciona com armadura pesada.",
    },
    {
      id: "improved-skirmish",
      name: "Escaramuça Superior",
      requirements: ["power:skirmish", "class-level:12"],
      effect: { defenseBonus: 5, reflexesBonus: 5, damageBonus: "1d12" },
      effectDescription:
        "Aumenta os bônus de Escaramuça para +5 na Defesa e Reflexos e +1d12 no dano.",
    },
    {
      id: "stalk",
      name: "Espreitar",
      requirements: [],
      effect: {
        markedTargetSkillBonus: 1,
        bonusPerAdditionalMana: 1,
        doublesWithEnemy: true,
      },
      effectDescription:
        "Ao usar Marca da Presa, recebe bônus em perícias contra o alvo, aumentado por PM adicional e dobrado contra seu Inimigo.",
    },
    {
      id: "healing-herbs",
      name: "Ervas Curativas",
      requirements: [],
      effect: {
        action: "full",
        manaLimit: "wisdom",
        healingPerMana: "2d6",
        orRemovesPoisoned: true,
        adjacentTarget: true,
      },
      effectDescription:
        "Usa ervas para curar 2d6 PV por PM ou remover envenenado, em si ou aliado adjacente.",
    },
    {
      id: "momentum",
      name: "Ímpeto",
      requirements: [],
      effect: { manaCost: 1, movementBonus: 6, durationRounds: 1 },
      effectDescription:
        "Gasta 1 PM para aumentar o deslocamento em 6 m por uma rodada.",
    },
    {
      id: "favored-enemy",
      name: "Inimigo de (Criatura)",
      requirements: [],
      repeatable: true,
      effect: { selectedCreatureTypeDamageDiceDouble: true },
      effectDescription:
        "Escolhe um tipo de criatura ou duas raças humanoides; dobra os dados de dano adicional de Marca da Presa contra elas.",
    },
    {
      id: "falcon-eye",
      name: "Olho do Falcão",
      requirements: [],
      effect: { preyMarkRange: "long" },
      effectDescription:
        "Permite usar Marca da Presa contra criaturas em alcance longo.",
    },
    {
      id: "weak-point",
      name: "Ponto Fraco",
      requirements: [],
      effect: { markedTargetThreatRangeBonus: 2, doublesWithEnemy: true },
      effectDescription:
        "Concede +2 na margem de ameaça contra a criatura marcada; o bônus dobra contra seu Inimigo.",
    },
    {
      id: "animal-companion",
      name: "Companheiro Animal",
      requirements: ["attribute:charisma:1", "trained:animalHandling"],
      repeatable: true,
      effect: { grantsAnimalPartner: true },
      effectDescription:
        "Recebe um companheiro animal como parceiro; pode escolher novamente, respeitando o limite de parceiros.",
    },
    {
      id: "attribute-increase",
      name: "Aumento de Atributo",
      requirements: [],
      repeatable: true,
      effect: { attributeBonus: 1, limit: "once-per-tier" },
      effectDescription:
        "Aumenta um atributo em 1. O mesmo atributo só pode receber este aumento uma vez por patamar: Iniciante (1º ao 4º nível), Veterano (5º ao 10º), Campeão (11º ao 16º) e Lenda (17º ao 20º).",
    },
    {
      id: "ambush-pounce",
      name: "Bote",
      requirements: [
        "power:ambidexterity",
        "attribute:dexterity:2",
        "class-level:6",
      ],
      effect: { chargeWithTwoWeaponsExtraOffhandAttack: true, manaCost: 1 },
      effectDescription:
        "Ao investir empunhando duas armas, gasta 1 PM para fazer um ataque adicional com a arma secundária.",
    },
    {
      id: "camouflage",
      name: "Camuflagem",
      requirements: ["class-level:6"],
      effect: { manaCost: 2, hideWithoutCover: true },
      effectDescription:
        "Gasta 2 PM para se esconder mesmo sem camuflagem ou cobertura disponível.",
    },
    {
      id: "blade-rain",
      name: "Chuva de Lâminas",
      requirements: [
        "attribute:dexterity:4",
        "power:ambidexterity",
        "class-level:12",
      ],
      effect: {
        oncePerRound: true,
        manaCost: 2,
        extraPrimaryWeaponAttack: true,
      },
      effectDescription:
        "Uma vez por rodada, ao usar Ambidestria, gasta 2 PM para fazer um ataque adicional com a arma primária.",
    },
    {
      id: "nature-bond",
      name: "Elo com a Natureza",
      requirements: ["attribute:wisdom:1", "class-level:3"],
      effect: {
        manaBonus: "wisdom",
        learnSpell: "caminhos-da-natureza",
        spellcastingAttribute: "wisdom",
      },
      effectDescription:
        "Soma Sabedoria aos PM e aprende Caminhos da Natureza como magia divina.",
    },
  ],
};

export const classPowers = Object.freeze(
  Object.fromEntries(
    Object.entries(classPowerCatalog).map(([classId, powers]) => [
      classId,
      powers.map((power) => ({
        ...power,
        description: power.effectDescription,
      })),
    ]),
  ),
);

export function getClassPowers(classId) {
  const powers = classPowers[classId];

  if (!powers) {
    throw new Error(
      `Catálogo de poderes de classe não encontrado: ${classId}.`,
    );
  }

  return powers;
}

export const clericMassRules = Object.freeze({
  durationHours: 1,
  baseMaterialCost: 25,
  additionalMassPowerCost: 25,
  maximumParticipants: "1 + wisdom",
  participantsMustRemainPresent: true,
  effectDurationDays: 1,
  sameMassPerCreaturePerDay: 1,
});

export const arcanistFamiliarOptions = Object.freeze({
  butterfly: { name: "Borboleta", effect: { spellSaveDc: { will: 1 } } },
  snake: { name: "Cobra", effect: { spellSaveDc: { fortitude: 1 } } },
  owl: { name: "Coruja", effect: { touchSpellRange: "short", manaCost: 1 } },
  raven: {
    name: "Corvo",
    effect: { rerollBest: ["mysticism", "will"], manaCost: 1 },
  },
  falcon: {
    name: "Falcão",
    effect: { cannotBeSurprised: true, cannotBeFlatFooted: true },
  },
  cat: { name: "Gato", effect: { darkvision: true, stealthBonus: 2 } },
  lizard: { name: "Lagarto", effect: { spellSaveDc: { reflexes: 1 } } },
  bat: { name: "Morcego", effect: { blindsight: "short" } },
  rat: {
    name: "Rato",
    effect: { keyAttributeReplacesConstitutionForFortitude: true },
  },
  toad: { name: "Sapo", effect: { keyAttributeAddsToMaximumHitPoints: true } },
});

export const barbarianTotems = Object.freeze({
  owl: { name: "Coruja", spell: "orientacao" },
  raven: { name: "Corvo", spell: "visao-mistica" },
  falcon: { name: "Falcão", spell: "detectar-ameacas" },
  griffin: { name: "Grifo", spell: "primor-atletico" },
  wolf: { name: "Lobo", spell: "concentracao-de-combate" },
  fox: { name: "Raposa", spell: "imagem-espelhada" },
  turtle: { name: "Tartaruga", spell: "armadura-arcana" },
  bear: {
    name: "Urso",
    spell: "vitalidade-fantasma",
    spellEnhancementsUseDruidLevel: true,
  },
});

export const hunterTrapRules = Object.freeze({
  preparationAction: "full",
  manaCost: 3,
  area: "3m-square-adjacent",
  trigger: "first-creature-entering-area",
  visiblePreparationRevealsTrap: true,
  hiddenTrapSearch: {
    action: "standard",
    skill: "investigation",
    difficulty: "wisdom",
  },
  canApplyPoison: true,
  requiresSuitableEnvironment: true,
});

export const druidAnimalCompanionTypes = Object.freeze({
  helper: {
    name: "Ajudante",
    examples: ["Corvo", "Macaco", "Raposa"],
    role: "agile-or-clever",
  },
  assassin: {
    name: "Assassino",
    examples: ["Lince", "Onça"],
    role: "predator",
  },
  shooter: {
    name: "Atirador",
    examples: ["Águia", "Falcão"],
    role: "ranged-dive-attacker",
  },
  combatant: {
    name: "Combatente",
    examples: ["Cão de guerra", "Lobo"],
    role: "melee-combat",
  },
  strong: {
    name: "Fortão",
    examples: ["Crocodilo", "Javali", "Leão", "Lobo"],
    role: "strong-melee-combat",
  },
  guardian: {
    name: "Guardião",
    examples: ["Alce", "Cão", "Coruja", "Tartaruga", "Urso"],
    role: "heavy-or-alert",
  },
  tracker: {
    name: "Perseguidor",
    examples: ["Gambá", "Sabujo"],
    role: "scent-tracker",
  },
  mount: {
    name: "Montaria",
    examples: ["Cavalo", "Pônei", "Trobo"],
    role: "mount",
  },
});

export const druidWildShapeForms = Object.freeze({
  agile: {
    name: "Ágil",
    basic: {
      dexterity: 2,
      naturalWeapons: 2,
      damage: "1d6",
      threatRange: 19,
      dualAttackPenalty: -2,
    },
    improved: {
      dexterity: 4,
      movementBonus: 3,
      naturalWeapons: 2,
      damage: "1d8",
      size: "large",
      stealthPenalty: -2,
      maneuverBonus: 2,
    },
    superior: {
      dexterity: 6,
      movementBonus: 6,
      naturalWeapons: 2,
      damage: "1d10",
      size: "large",
      stealthPenalty: -2,
      maneuverBonus: 2,
    },
  },
  ferocious: {
    name: "Feroz",
    basic: { strength: 3, defense: 2, naturalWeapons: 1, damage: "1d8" },
    improved: {
      strength: 5,
      defense: 4,
      naturalWeapons: 1,
      damage: "2d6",
      size: "large",
      stealthPenalty: -2,
      maneuverBonus: 2,
    },
    superior: {
      strength: 10,
      defense: 6,
      naturalWeapons: 1,
      damage: "4d6",
      size: "huge",
      stealthPenalty: -5,
      maneuverBonus: 5,
    },
  },
  resistant: {
    name: "Resistente",
    basic: { defense: 5, damageReduction: 5, naturalWeapons: 1, damage: "1d6" },
    improved: {
      strength: 3,
      defense: 8,
      damageReduction: 8,
      naturalWeapons: 1,
      damage: "1d8",
      size: "large",
      stealthPenalty: -2,
      maneuverBonus: 2,
    },
    superior: {
      strength: 5,
      defense: 10,
      damageReduction: 10,
      naturalWeapons: 1,
      damage: "2d6",
      size: "huge",
      stealthPenalty: -5,
      maneuverBonus: 5,
    },
  },
  sneaky: {
    name: "Sorrateira",
    basic: {
      dexterity: 2,
      naturalWeapons: 1,
      damage: "1d4",
      size: "small",
      stealthBonus: 2,
      maneuverPenalty: -2,
    },
    improved: {
      dexterity: 4,
      size: "tiny",
      stealthBonus: 5,
      maneuverPenalty: -5,
    },
    superior: {
      dexterity: 6,
      flight: 18,
      size: "tiny",
      stealthBonus: 5,
      maneuverPenalty: -5,
    },
  },
  swift: {
    name: "Veloz",
    basic: {
      dexterity: 2,
      naturalWeapons: 1,
      damage: "1d6",
      movementOptions: { land: 15, climb: 9, swim: 9 },
    },
    improved: {
      dexterity: 4,
      naturalWeapons: 1,
      damage: "1d6",
      movementOptions: { land: 18, climb: 12, swim: 12 },
    },
    superior: {
      dexterity: 6,
      naturalWeapons: 1,
      damage: "1d6",
      movementOptions: { swim: 18, flight: 24 },
    },
  },
});

export const sorcererBloodlines = Object.freeze({
  draconic: {
    name: "Dracônica",
    damageTypes: ["acid", "electricity", "fire", "cold"],
    basic: {
      initialHitPointsCharisma: true,
      damageResistance: 5,
    },
    improved: {
      spellManaCostReduction: 1,
      damageBonusPerDie: 1,
    },
    superior: {
      initialHitPointsCharismaMultiplier: 2,
      damageImmunity: true,
      temporaryManaOnSpellKill: "spell-circle",
    },
  },
  fey: {
    name: "Feérica",
    basic: {
      trainedSkill: "deception",
      spellCircle: 1,
      spellSchools: ["enchantment", "illusion"],
      spellTypes: ["arcane", "divine"],
    },
    improved: {
      spellSaveDcBonus: 2,
      spellManaCostReduction: 1,
      spellSchools: ["enchantment", "illusion"],
    },
    superior: {
      charismaBonus: 2,
      failedSpellSaveCondition: "weakened",
      spellSchools: ["enchantment", "illusion"],
    },
  },
  red: {
    name: "Rubra",
    basic: {
      tormentaPowerBonus: 1,
      alternativeAttributeLoss: true,
    },
    improved: {
      spellManaCostReduction: 1,
      spellsPerTormentaPower: true,
      countsAsTormentaPower: true,
      excludedFromCharismaLoss: true,
    },
    superior: {
      manaPerTormentaPower: 4,
      countsAsTormentaPower: true,
      excludedFromCharismaLoss: true,
    },
  },
});
