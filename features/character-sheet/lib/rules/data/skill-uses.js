// Usos das perícias, em resumo próprio (não é o texto do livro). `cd` é a
// dificuldade típica; "varia" quando depende da situação. Serve de consulta
// durante a criação; consulte o livro para as regras completas.

const uses = (...items) =>
  items.map(([name, cd, trainedOnly, summary]) => ({
    name,
    cd,
    trainedOnly,
    summary,
  }));

export const skillUses = Object.freeze({
  acrobatics: uses(
    [
      "Amortecer Queda",
      "15",
      true,
      "Gasta uma reação para reduzir o dano de queda em 1d6, mais 1d6 para cada 5 pontos acima da CD. Se o dano chegar a zero, você cai de pé.",
    ],
    [
      "Equilíbrio",
      "10",
      false,
      "Atravessar superfícies estreitas ou escorregadias; a CD sobe conforme a dificuldade do piso.",
    ],
    [
      "Levantar-se Rápido",
      "20",
      true,
      "Levanta-se do chão como ação livre em vez de ação de movimento.",
    ],
    [
      "Passar por Espaço Apertado",
      "25",
      true,
      "Espremer-se por uma passagem estreita demais para o seu tamanho.",
    ],
  ),
  animalHandling: uses(
    [
      "Acalmar Animal",
      "25",
      true,
      "Acalma um animal agitado ou hostil, tornando-o indiferente.",
    ],
    [
      "Manejar Animal",
      "15",
      true,
      "Faz um animal domesticado executar uma tarefa que ele conhece.",
    ],
  ),
  athletics: uses(
    [
      "Corrida",
      "varia",
      false,
      "Correr com testes opostos ou contra uma CD para ganhar distância.",
    ],
    [
      "Escalar",
      "varia",
      false,
      "Subir paredes, cordas e rochas; a CD depende da superfície.",
    ],
    [
      "Natação",
      "varia",
      false,
      "Nadar ou manter-se na superfície em água agitada.",
    ],
    [
      "Saltar",
      "varia",
      false,
      "Saltar distâncias horizontais ou verticais; quanto maior o resultado, mais longe.",
    ],
  ),
  performance: uses(
    [
      "Apresentação",
      "varia",
      true,
      "Entreter uma plateia com música, dança, poesia ou outra arte.",
    ],
    [
      "Dissimular com Arte",
      "varia",
      true,
      "Usar a atuação para disfarçar mensagens ou intenções.",
    ],
  ),
  ride: uses(
    ["Montar Rápido", "20", false, "Montar ou desmontar como ação livre."],
    [
      "Manobras",
      "varia",
      false,
      "Manter o controle da montaria em situações difíceis.",
    ],
  ),
  knowledge: uses(
    [
      "Informação",
      "varia",
      true,
      "Responder perguntas sobre história, geografia, nobreza ou criaturas. Perguntas mais obscuras têm CD maior.",
    ],
    [
      "Identificar Criatura",
      "varia",
      true,
      "Reconhecer um monstro e suas fraquezas.",
    ],
  ),
  medicine: uses(
    [
      "Primeiros Socorros",
      "15",
      false,
      "Estabilizar um personagem que esteja morrendo.",
    ],
    [
      "Tratamento",
      "varia",
      true,
      "Cuidar de doenças, venenos e condições que exigem atenção prolongada.",
    ],
    [
      "Cuidados Prolongados",
      "15",
      true,
      "Dobrar a recuperação de PV em descanso para um aliado.",
    ],
  ),
  diplomacy: uses(
    [
      "Persuasão",
      "varia",
      false,
      "Convencer alguém de forma amigável; a atitude do alvo altera a CD.",
    ],
    [
      "Mudar Atitude",
      "varia",
      false,
      "Melhorar a atitude de um alvo em relação a você.",
    ],
    ["Barganha", "varia", false, "Negociar preços ou termos de um acordo."],
  ),
  deception: uses(
    ["Disfarce", "20", true, "Mudar a aparência para passar por outra pessoa."],
    ["Falsificação", "varia", true, "Criar documentos falsos convincentes."],
    ["Mentir", "varia", false, "Enganar com palavras; resistido por Intuição."],
    [
      "Fintar",
      "varia",
      false,
      "Distrair o inimigo em combate para ganhar vantagem no próximo ataque.",
    ],
  ),
  fortitude: uses([
    "Resistência",
    "varia",
    false,
    "Resistir a doenças, venenos, fadiga e efeitos que atingem o corpo.",
  ]),
  stealth: uses(
    [
      "Esconder-se",
      "varia",
      false,
      "Evitar ser visto; resistido pela Percepção de quem procura.",
    ],
    ["Seguir", "varia", false, "Acompanhar alguém sem ser notado."],
    ["Ocultar Objeto", "varia", false, "Esconder um objeto pequeno no corpo."],
  ),
  war: uses(
    [
      "Analisar Terreno",
      "varia",
      true,
      "Avaliar um campo de batalha e achar vantagens táticas.",
    ],
    [
      "Plano de Ação",
      "varia",
      true,
      "Ajudar aliados a se organizarem antes de um combate.",
    ],
  ),
  initiative: uses([
    "Iniciativa",
    "varia",
    false,
    "Define a ordem de ação no início do combate.",
  ]),
  intimidation: uses(
    [
      "Assustar",
      "varia",
      false,
      "Deixar um alvo abalado ou amedrontado por um momento.",
    ],
    [
      "Coagir",
      "varia",
      false,
      "Forçar alguém a obedecer ou revelar algo por medo.",
    ],
  ),
  insight: uses(
    [
      "Perceber Mentira",
      "varia",
      false,
      "Resiste a Enganação e percebe quando alguém mente.",
    ],
    [
      "Pressentimento",
      "20",
      false,
      "Ter uma intuição sobre as intenções de alguém ou uma situação.",
    ],
  ),
  investigation: uses(
    [
      "Interrogar",
      "varia",
      false,
      "Obter informações conversando com pessoas ou observando reações.",
    ],
    [
      "Procurar",
      "varia",
      false,
      "Examinar um local atrás de pistas e objetos ocultos.",
    ],
    [
      "Descobrir Armadilhas",
      "varia",
      true,
      "Achar armadilhas e mecanismos escondidos.",
    ],
  ),
  gambling: uses([
    "Apostar",
    "varia",
    true,
    "Jogos de azar e de habilidade, geralmente resolvidos em testes opostos.",
  ]),
  thievery: uses(
    ["Abrir Fechadura", "varia", true, "Arrombar fechaduras sem a chave."],
    ["Furtar", "varia", true, "Tirar um objeto de alguém sem ser notado."],
    [
      "Desarmar Armadilha",
      "varia",
      true,
      "Desativar uma armadilha já descoberta.",
    ],
    [
      "Sabotar",
      "varia",
      true,
      "Danificar um mecanismo ou objeto de forma discreta.",
    ],
  ),
  fight: uses([
    "Ataque Corpo a Corpo",
    "varia",
    false,
    "Atacar com armas de combate corporal ou desarmado.",
  ]),
  mysticism: uses(
    [
      "Identificar Magia",
      "varia",
      true,
      "Reconhecer uma magia sendo lançada ou um efeito mágico ativo.",
    ],
    [
      "Informação",
      "varia",
      true,
      "Responder perguntas sobre magia, itens e criaturas mágicas.",
    ],
    [
      "Lançar Magia com Armadura",
      "varia",
      true,
      "Conjurar magia arcana usando armadura pesada exige teste.",
    ],
  ),
  nobility: uses(
    [
      "Etiqueta",
      "varia",
      true,
      "Comportar-se corretamente em ambientes nobres.",
    ],
    ["Informação", "varia", true, "Conhecer linhagens, brasões e política."],
  ),
  craft: uses(
    [
      "Fabricar",
      "varia",
      true,
      "Criar itens da especialidade escolhida (por exemplo, armeiro ou alquimista).",
    ],
    [
      "Consertar",
      "varia",
      true,
      "Reparar um item quebrado da sua especialidade.",
    ],
    [
      "Identificar Item",
      "varia",
      true,
      "Reconhecer a qualidade e o valor de itens da especialidade.",
    ],
  ),
  perception: uses(
    [
      "Observar",
      "varia",
      false,
      "Notar criaturas, detalhes e perigos à vista.",
    ],
    [
      "Ouvir",
      "varia",
      false,
      "Perceber sons, conversas e aproximação de criaturas.",
    ],
    [
      "Farejar",
      "varia",
      false,
      "Usar o olfato para detectar substâncias ou criaturas próximas.",
    ],
  ),
  piloting: uses([
    "Pilotar",
    "varia",
    true,
    "Conduzir veículos como carroças, barcos e outros meios.",
  ]),
  aim: uses([
    "Ataque à Distância",
    "varia",
    false,
    "Atacar com arcos, bestas, armas de arremesso e de fogo.",
  ]),
  reflexes: uses([
    "Esquiva",
    "varia",
    false,
    "Evitar efeitos de área e armadilhas com agilidade.",
  ]),
  religion: uses(
    ["Informação", "varia", true, "Conhecer divindades, dogmas e ritos."],
    [
      "Identificar Criatura",
      "varia",
      true,
      "Reconhecer mortos-vivos, espíritos e outras criaturas ligadas à fé.",
    ],
  ),
  survival: uses(
    [
      "Acampamento",
      "15",
      false,
      "Montar abrigo e achar comida e água na natureza.",
    ],
    [
      "Orientar-se",
      "varia",
      false,
      "Não se perder e seguir na direção certa em terreno selvagem.",
    ],
    [
      "Rastrear",
      "varia",
      true,
      "Seguir pegadas e outros sinais deixados por criaturas.",
    ],
  ),
  will: uses([
    "Resistência Mental",
    "varia",
    false,
    "Resistir a efeitos que atingem a mente e o espírito.",
  ]),
});

export function getSkillUses(skillId) {
  return skillUses[skillId] || [];
}
