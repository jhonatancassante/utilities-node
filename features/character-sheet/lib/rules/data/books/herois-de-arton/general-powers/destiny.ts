import { entry } from "./helper.js";

// Poderes de destino (Heróis de Arton, pp. 80–82).
export const heroesDestinyPowers = [
  entry(
    "alma-livre",
    "Alma Livre",
    "destiny",
    {},
    "Arton tem muitas maravilhas a serem exploradas, muitos caminhos a serem percorridos — e você não é louco de se prender a um só. Escolha uma classe. Você pode escolher um poder dessa classe como se pertencesse a ela (para efeitos de nível na classe desse poder, considere seu nível de personagem −4). Note que você não recebe o poder, apenas o direito de escolhê-lo mais tarde. A classe e o poder escolhidos mais tarde não são modelados pelo motor; anote-os à mão.",
    80,
  ),
  entry(
    "andarilho-urbano",
    "Andarilho Urbano",
    "destiny",
    {},
    "Nas tavernas mais sujas e nos becos mais escuros... você está em casa. Se estiver em uma cidade, você recebe +2 na Defesa, em Enganação e em Investigação.",
    80,
  ),
  entry(
    "caricias-revigorantes",
    "Carícias Revigorantes",
    "destiny",
    {
      all: [
        { attribute: "charisma", minimum: 2 },
        { power: "seducao-lasciva" },
      ],
    },
    "Você sabe como aliviar as dores e tristezas de uma pessoa. Você pode gastar 1 minuto e 2 PM para recuperar 2d4 PM de uma criatura adjacente. Uma mesma criatura só pode receber os benefícios deste poder uma vez por dia.",
    80,
  ),
  entry(
    "diligente",
    "Diligente",
    "destiny",
    {},
    "Você pode gastar uma ação de movimento para se concentrar na tarefa à frente. Se fizer isso, recebe +2 em um teste de perícia (exceto testes de ataque) que exija no máximo uma ação completa para ser realizado e que seja realizado até o fim do seu próximo turno.",
    80,
  ),
  entry(
    "foco-em-habilidade",
    "Foco em Habilidade",
    "destiny",
    {},
    "Escolha uma habilidade. A CD para resistir a essa habilidade aumenta em +2. Você pode escolher este poder outras vezes para habilidades diferentes. Este poder não pode ser aplicado a magias (mas veja Foco em Magia e Especialização em Magia). A habilidade escolhida não é modelada pelo motor; anote-a à mão.",
    80,
    { repeatable: true },
  ),
  entry(
    "grandao",
    "Grandão",
    "destiny",
    { attribute: "constitution", minimum: 2 },
    "Você conta como uma categoria de tamanho maior para propósitos do modificador de Furtividade e manobras, espaço ocupado e alcance natural. Além disso, sua capacidade de carga aumenta em 5 espaços.",
    80,
  ),
  entry(
    "heroi-dos-sete-instrumentos",
    "Herói dos Sete Instrumentos",
    "destiny",
    {},
    "Você aprendeu de tudo um pouco e um pouco de tudo. Você recebe um bônus de +1 em testes de perícias nas quais não é treinado. No 7º nível esse bônus aumenta para +2 e, no 15º nível, aumenta para +3.",
    80,
  ),
  entry(
    "impostor",
    "Impostor",
    "destiny",
    {
      all: [
        { attribute: "charisma", minimum: 3 },
        { power: "foco-em-pericia" },
      ],
    },
    "Graças a seu extremo charme e autoconfiança, você consegue convencer outras pessoas — e você mesmo! — de que tem certas habilidades que, na verdade, não possui. Uma vez por cena, quando faz um teste de perícia que exija no máximo uma ação completa para ser realizado, você pode gastar 2 PM para usar Enganação no lugar dessa perícia. Pré-requisito (conferir): Foco em Perícia (Enganação); o motor confere apenas Foco em Perícia.",
    81,
  ),
  entry(
    "lideranca-inspiradora",
    "Liderança Inspiradora",
    "destiny",
    { attribute: "charisma", minimum: 1 },
    "Seu magnetismo pessoal deixa seus seguidores ávidos para ajudá-lo. Você gasta uma ação padrão (em vez de completa) para posicionar seus capangas em combate. Além disso, uma vez por rodada, pode gastar uma ação livre para fazê-los movimentar-se ou causar dano (mas continua só podendo fazê-los causar dano uma vez por rodada; veja p. 240).",
    81,
  ),
  entry(
    "meditacao-autoafirmativa",
    "Meditação Autoafirmativa",
    "destiny",
    {
      all: [
        { attribute: "wisdom", minimum: 1 },
        { attribute: "charisma", minimum: 1 },
        { minLevel: 5 },
      ],
    },
    "Você pode entrar em um transe hipnótico no qual convence a si mesmo de que possui certas habilidades. Para usar este poder, você deve escolher um benefício e meditar por 1 dia. No fim do dia, faça um teste de Carisma (CD conforme o benefício escolhido). Se passar, você adquire esse benefício por uma semana ou até usar este poder novamente. Benefícios: “Eu sei lutar” (+1 em testes de ataque, CD 15); “Eu sei lutar muito bem” (+2 em testes de ataque, CD 20); “Por Anilatir, como eu luto bem!” (+3 em testes de ataque, CD 25); “Ninguém toca em mim” (+2 na Defesa, CD 20); “Nada me afeta” (+5 em testes de resistência, CD 20); “Eu sei fazer isso” (torna-se treinado em uma perícia, CD 17); “Eu sou bom demais!” (pode usar um poder cujos pré-requisitos você cumpra, CD 22). Enquanto medita, você fica fascinado. Você pode meditar por mais de um dia; nesse caso, cada dia fornece um bônus de +1 no teste de Carisma, até um máximo de +7 para uma semana. Mestres malvados podem exigir testes de Fortitude para personagens que passem vários dias sem se alimentar (veja “Fome e Sede”, Tormenta20, p. 319).",
    81,
  ),
  entry(
    "pose-assustadora",
    "Pose Assustadora",
    "destiny",
    {
      all: [
        { attribute: "charisma", minimum: 1 },
        { trainedSkill: "intimidation" },
      ],
    },
    "Você recebe +2 em Intimidação e pode gastar 1 PM para assustar como uma ação de movimento.",
    81,
  ),
  entry(
    "seducao-lasciva",
    "Sedução Lasciva",
    "destiny",
    {
      all: [
        { attribute: "charisma", minimum: 1 },
        { trainedSkill: "deception" },
      ],
    },
    "Você pode seduzir pessoas com olhares, palavras, dança… Faça um teste de Enganação oposto pelo teste de Vontade de seu alvo. Se você vencer, o alvo fica enfeitiçado por 1 dia (se você falhar, não pode mais tentar com esse alvo nessa cena). Usar este poder gasta alguns minutos de interação e 3 PM.",
    82,
  ),
  entry(
    "ventriloquismo",
    "Ventriloquismo",
    "destiny",
    { all: [{ trainedSkill: "performance" }, { trainedSkill: "deception" }] },
    "Você pode gastar 1 PM para fazer sua voz parecer vir de outro lugar (como de outra criatura, de uma estátua, de trás de uma porta, do fim de um corredor...) por 1 rodada. De acordo com o mestre, se um uso deste poder gerar uma situação muito suspeita, você precisará fazer um teste de Enganação oposto pela Intuição de quem está tentando enganar. Se a criatura vencê-lo, percebe que o som vem de você.",
    82,
  ),
];
