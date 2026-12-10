import { power } from "./helper.js";

// Novos poderes de caçador (Heróis de Arton, pp. 61–62).
export const heroesHunterPowers = [
  power(
    "alchemical-trap",
    "Armadilha Alquímica",
    ["power:trapper"],
    "Quando prepara uma armadilha, você pode gastar uma dose de um preparado alquímico. Se fizer isso, as criaturas afetadas pela armadilha também sofrem os efeitos desse preparado automaticamente.",
  ),
  power(
    "predator-advance",
    "Avanço do Predador",
    ["power:momentum", "class-level:11"],
    "Uma vez por rodada, quando uma criatura marcada por sua Marca da Presa se afasta voluntariamente de você, você pode gastar 1 PM para se mover na direção dela (até o limite do seu deslocamento).",
  ),
  power(
    "martial-scout",
    "Batedor Marcial",
    [],
    "Você pode usar testes de Sobrevivência no lugar de testes de Guerra. Além disso, se passar em um teste para analisar terreno, além de quaisquer benefícios encontrados, na próxima vez que usar Marca da Presa nessa cena você recupera 1 PM.",
  ),
  power(
    "wilderness-healer",
    "Curandeiro dos Ermos",
    ["power:healing-herbs"],
    "Você pode usar Ervas Curativas como uma ação de movimento e os dados de cura dessa habilidade aumentam para d8.",
  ),
  power(
    "greater-nature-bond",
    "Elo Com a Natureza Maior",
    ["power:nature-bond"],
    "Escolha duas magias entre Abençoar Alimentos, Acalmar Animal, Alarme, Aviso, Conjurar Armadilhas, Detectar Ameaças, Orientação ou Suporte Ambiental. Você aprende e pode lançar as magias escolhidas (atributo-chave Sabedoria) e pode usar seus aprimoramentos como se tivesse acesso aos mesmos círculos de magia que um druida do seu nível. Você pode escolher este poder mais vezes para magias diferentes.",
    { repeatable: true },
  ),
  power(
    "seasoned-explorer",
    "Explorador Viajado",
    ["class-level:5"],
    "Você pode escolher dois tipos de terrenos extras para sua habilidade Explorador. Você pode escolher este poder mais vezes para tipos de terrenos adicionais.",
    { repeatable: true },
  ),
  power(
    "fletcher",
    "Flecheiro",
    ["class-level:3"],
    "Você pode usar Sobrevivência no lugar de Ofício para fabricar munições e pode fabricar munições com uma melhoria.",
  ),
  power(
    "predator-strike",
    "Golpe do Predador",
    [],
    "Se você causar dano em uma criatura analisada por sua Marca da Presa, ela fica sangrando. Se ela já estiver sangrando, a perda de vida por sangramento aumenta em um passo (cumulativo até um máximo de d12) e ela falha automaticamente em seu próximo teste de Constituição para remover essa condição.",
  ),
  power(
    "hero-of-the-people",
    "Herói do Povo",
    ["class-level:5"],
    "Você recebe +2 na Defesa e em testes de resistência. Além disso, sempre que acertar um ataque em um vilão que esteja ameaçando pessoas comuns (um bandido assolando camponeses, um nobre tirano, um monstro devorando viajantes...), você recebe 2 PM temporários. Você pode receber um número máximo de PM temporários por cena igual ao seu nível e eles desaparecem no fim da cena.",
  ),
  power(
    "identify-prey",
    "Identificar Presas",
    [],
    "Você pode identificar criaturas como uma ação de movimento. Além disso, se passar nesse teste, para cada informação obtida você recebe +1 em rolagens de dano contra criaturas dessa espécie até o fim da cena.",
  ),
  power(
    "guardian-blades",
    "Lâminas Guardiãs",
    ["power:ambidexterity", "class-level:5"],
    "Enquanto você estiver empunhando duas armas corpo a corpo, recebe +2 na Defesa e em testes de resistência contra inimigos em seu alcance natural.",
  ),
  power(
    "lancer",
    "Lanceiro",
    [],
    "Você recebe +2 em testes de ataque e rolagens de dano com lanças (exceto lanças montadas e de justa). Além disso, se estiver empunhando uma dessas armas com as duas mãos, seu dano com ela aumenta em um passo e ela é considerada uma arma alongada.",
  ),
  power(
    "fetch",
    "Pega!",
    ["power:animal-companion"],
    "Você pode gastar uma ação de movimento e 1 PM para fazer a manobra agarrar contra uma criatura em alcance curto usando Adestramento em vez de Luta, usando seu companheiro animal para isso. Se o alvo estiver sob efeito de sua Marca da Presa, você soma os dados dessa habilidade como um bônus no teste. A criatura permanece agarrada até vencer um teste de manobra contra seu companheiro animal (como acima) ou até você mandar seu animal soltá-la (uma ação livre).",
  ),
  power(
    "first-blood",
    "Primeiro Sangue",
    ["power:ambush"],
    "Na primeira rodada de cada combate, você recebe +2 em testes de ataque e todos os seus dados de dano aumentam em dois passos.",
  ),
  power(
    "rending-sequence",
    "Sequência Dilaceradora",
    ["power:ambidexterity", "class-level:11"],
    "Quando usa Ambidestria, se acertar ambos os ataques, você pode gastar 1 PM para causar +2d8 pontos de dano no segundo ataque.",
  ),
  power(
    "predator-sequence",
    "Sequência do Predador",
    ["power:ambidexterity", "class-level:8"],
    "Quando usa Ambidestria com armas que causam tipos de dano diferentes, se acertar ambos os ataques, você pode gastar 1 PM para fazer uma manobra entre desarmar, derrubar ou quebrar contra o mesmo alvo.",
  ),
  power(
    "wilderness-shadow",
    "Sombra dos Ermos",
    ["power:camouflage"],
    "Você pode gastar uma ação de movimento e 1 PM para receber camuflagem leve com duração sustentada.",
  ),
  power(
    "killing-shot",
    "Tiro de Abate",
    ["attribute:wisdom:1", "power:stalk"],
    "Quando usa a ação mirar, até o fim do turno você recebe +2 em testes de ataque e na margem de ameaça com ataques à distância, e os dados extras de sua habilidade Marca da Presa também são multiplicados em caso de acerto crítico.",
  ),
  power(
    "piercing-shot",
    "Tiro Trespassante",
    ["power:archer"],
    "Quando você faz um ataque à distância com uma arma de disparo e reduz os pontos de vida do alvo a 0 ou menos, pode gastar 1 PM para fazer um ataque adicional contra outra criatura que esteja adiante na mesma linha, usando a mesma arma e munição do ataque original.",
  ),
  power(
    "blade-storm",
    "Tempestade de Lâminas",
    ["power:blade-rain", "class-level:17"],
    "Quando usa Chuva de Lâminas, você pode fazer um ataque adicional com sua arma secundária (para um total de quatro ataques na ação).",
  ),
  power(
    "skilled-ambush",
    "Tocaia Habilidosa",
    [],
    "Sua Marca da Presa também fornece +1 na CD de suas habilidades contra a criatura marcada para cada PM gasto. Esse bônus dobra com a habilidade Inimigo.",
  ),
  power(
    "last-blood",
    "Último Sangue",
    ["class-level:5"],
    "Seus ataques contra criaturas sangrando causam um dado extra de dano do mesmo tipo.",
  ),
];
