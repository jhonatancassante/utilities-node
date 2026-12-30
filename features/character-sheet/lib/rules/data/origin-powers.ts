import type { Power } from "./general-powers.ts";
import { specialOrigins } from "./special-origins.ts";
import { SOURCE_BASE_BOOK } from "./sources.ts";

const originPowerDescriptions: Record<string, string> = {
  "special-friend":
    "Concede +5 em Adestramento com animais e um animal de estimação que atua como parceiro, fornecendo +2 em uma perícia escolhida (exceto Luta ou Pontaria, conforme aprovação do mestre). Esse parceiro não conta no limite de parceiros.",
  "gradual-memories":
    "Em momentos determinados pelo mestre, permite fazer um teste de Sabedoria contra CD 10 para reconhecer pessoas, criaturas ou lugares encontrados antes da perda de memória.",
  "church-member":
    "Você e seus aliados conseguem hospedagem confortável e informações em templos de sua divindade.",
  "blue-blood":
    "Sua influência política permite obter tratamento mais leniente da guarda e conseguir audiências com nobres locais.",
  "fruits-of-labor":
    "No início de cada aventura, recebe até cinco itens gerais que possa fabricar, com valor total de até T$ 50. O limite aumenta para T$ 100 no patamar Veterano, T$ 300 no Campeão e T$ 500 no Lenda.",
  "artistic-gift":
    "Concede +2 em Atuação e dobra o dinheiro recebido por suas apresentações.",
  "that-smell":
    "Concede +2 em Fortitude e detecta automaticamente a presença de itens alquímicos em alcance curto, sem revelar sua localização ou natureza.",
  weatherproof:
    "Você não sofre penalidades de deslocamento ou em Sobrevivência causadas por clima ruim ou terreno difícil natural.",
  confession:
    "Permite usar Intimidação para interrogar sem custo e concluir o interrogatório em um minuto, conforme as regras de Investigação.",
  "social-climber":
    "Permite substituir testes de Diplomacia por testes de Enganação.",
  "magic-trick":
    "Permite produzir os efeitos de Explosão de Chamas, Hipnotismo e Queda Suave, mas somente com o aprimoramento Truque. Esses efeitos vêm de prestidigitação, não são habilidades mágicas.",
  pickpocket:
    "Permite fazer testes de Ladinagem para obter sustento como se fossem testes de Ofício, mas em apenas um dia. Se passar, recebe o dobro do dinheiro; se falhar, pode ter problemas com a lei, a critério do mestre.",
  "field-medic":
    "Você soma sua Sabedoria aos pontos de vida restaurados por suas habilidades e itens mundanos de cura.",
  "inner-search":
    "Quando você e seus companheiros não conseguem avançar diante de um mistério, permite gastar 1 PM para meditar sozinho e receber uma pista do mestre.",
  "desire-for-freedom":
    "Concede +5 nos testes para resistir à manobra agarrar e a efeitos que restrinjam ou impeçam seu movimento.",
  "educated-guess":
    "Ao fazer um teste de perícia originalmente baseado em Inteligência ou Sabedoria, permite gastar 2 PM para substituí-lo por um teste de Conhecimento.",
  "hearty-meal":
    "Você não sofre a penalidade de –5 nem precisa gastar matéria-prima adicional para fabricar pratos especiais destinados a cinco pessoas.",
  "exotic-culture":
    "Ao fazer um teste de perícia que normalmente exige treinamento, permite gastar 1 PM para ignorar essa exigência naquele teste.",
  "bread-and-circuses":
    "Permite escolher causar dano não letal sem sofrer a penalidade de –5 no teste de ataque.",
  detective:
    "Ao gastar 1 PM, permite substituir testes de Percepção e Intuição por testes de Investigação até o fim da cena.",
  inheritance:
    "Você herdou um item que custa até T$ 1.000. Pode escolher este poder uma segunda vez para receber um item de até T$ 2.000.",
  "heroic-heart":
    "Concede +3 PM. Ao alcançar um novo patamar, nos níveis 5, 11 e 17, recebe mais 3 PM.",
  "passage-by-ship":
    "Consegue transporte marítimo gratuito para você e seus aliados, desde que cada viajante contribua com pelo menos um teste de perícia adequado durante a viagem.",
  "carcass-seller":
    "Permite extrair recursos de criaturas em um minuto, em vez de uma hora, e concede +5 no teste.",
  "contact-network":
    "Permite usar Diplomacia para interrogar sem custo e concluir o interrogatório em um minuto, conforme as regras de Investigação.",
  negotiation:
    "Permite vender itens por 10% acima do preço normal. Esse benefício não se acumula com barganha.",
  excavator:
    "Concede proficiência com picaretas, +1 de dano com elas e imunidade aos efeitos de terreno difícil em masmorras e subterrâneos.",
  backpacker: "Aumenta em 5 espaços seu limite de carga.",
  "jack-of-all-trades":
    "Em cidades ou metrópoles, permite comprar itens mundanos não superiores pela metade do preço normal. Esses itens não podem ser matérias-primas nem revendidos.",
  stoic:
    "Sua condição de descanso é considerada uma categoria melhor que a situação real: normal em condições ruins, confortável em condições normais e luxuosa em condições confortáveis ou melhores.",
  "old-master":
    "Você mantém contato com o herói a quem servia. Uma vez por aventura, ele aparece para ajudar durante uma cena como parceiro mestre de um tipo escolhido quando o poder é adquirido; não conta no limite de aliados.",
  "rustic-life":
    "Você é imune aos efeitos prejudiciais de itens ingeríveis e, mesmo descansando em condições desconfortáveis ou ao relento, sua recuperação de PV e PM nunca fica abaixo do seu próprio nível.",
  "military-influence":
    "Em acampamentos ou bases militares, você consegue hospedagem e informações para si e seus aliados.",
  slop: "Você não sofre a penalidade de –5 para fabricar um prato especial adicional.",
  "hard-worker":
    "Concede +2 em todos os testes de perícias estendidos, incluindo testes relacionados a perigos complexos.",
};

const baseOriginPowers: Record<string, Power> = Object.fromEntries(
  (
    [
      ["special-friend", "Amigo Especial"],
      ["gradual-memories", "Lembranças Graduais"],
      ["church-member", "Membro da Igreja"],
      ["blue-blood", "Sangue Azul"],
      ["fruits-of-labor", "Frutos do Trabalho"],
      ["artistic-gift", "Dom Artístico"],
      ["that-smell", "Esse Cheiro..."],
      ["weatherproof", "À Prova de Tudo"],
      ["confession", "Confissão"],
      ["social-climber", "Alpinista Social"],
      ["magic-trick", "Truque de Mágica"],
      ["pickpocket", "Punguista"],
      ["field-medic", "Médico de Campo"],
      ["inner-search", "Busca Interior"],
      ["desire-for-freedom", "Desejo de Liberdade"],
      ["educated-guess", "Palpite Fundamentado"],
      ["hearty-meal", "Água no Feijão"],
      ["exotic-culture", "Cultura Exótica"],
      ["bread-and-circuses", "Pão e Circo"],
      ["detective", "Detetive"],
      ["inheritance", "Herança"],
      ["heroic-heart", "Coração Heroico"],
      ["passage-by-ship", "Passagem de Navio"],
      ["carcass-seller", "Vendedor de Carcaças"],
      ["contact-network", "Rede de Contatos"],
      ["negotiation", "Negociação"],
      ["excavator", "Escavador"],
      ["backpacker", "Mochileiro"],
      ["jack-of-all-trades", "Quebra-Galho"],
      ["stoic", "Estoico"],
      ["old-master", "Antigo Mestre"],
      ["rustic-life", "Vida Rústica"],
      ["military-influence", "Influência Militar"],
      ["slop", "Gororoba"],
      ["hard-worker", "Esforçado"],
    ] satisfies [id: string, name: string][]
  ).map(([id, name]) => [
    id,
    {
      id,
      name,
      source: SOURCE_BASE_BOOK,
      category: "origin",
      // Todo poder da lista tem descrição.
      description: originPowerDescriptions[id]!,
    },
  ]),
);

// Benefício de cada origem regional (Atlas de Arton), como poder de origem.
const regionalOriginPowers: Record<string, Power> = Object.fromEntries(
  specialOrigins.map(({ id, name, benefit, source }) => [
    id,
    {
      id,
      name,
      source,
      category: "origin",
      // Toda origem regional ou especial tem o texto do benefício.
      description: benefit!,
    },
  ]),
);

export const originPowers: Readonly<Record<string, Power>> = Object.freeze({
  ...baseOriginPowers,
  ...regionalOriginPowers,
});
