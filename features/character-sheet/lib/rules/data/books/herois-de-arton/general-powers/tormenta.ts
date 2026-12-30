import type { Requirement } from "@/features/character-sheet/lib/rules/choices.ts";
import type { PowerEntry } from "./helper.ts";
import { SOURCE_HEROES_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.ts";

const tormentaEntry = (
  id: string,
  name: string,
  requirements: Requirement,
  description: string,
): PowerEntry => [
  id,
  {
    id,
    name,
    source: SOURCE_HEROES_OF_ARTON,
    sourcePage: 83,
    category: "tormenta",
    requirements,
    description,
  },
];

// Poderes da Tormenta (Heróis de Arton, p. 83).
export const heroesTormentaPowers = Object.fromEntries([
  tormentaEntry(
    "bolsoes-insanos",
    "Bolsões Insanos",
    {},
    "Seu corpo possui espaços vazios sob sua pele ou carapaça, possibilitando que você carregue mais itens, em lugares nos quais eles dificilmente serão achados. Seu limite de carga aumenta em 2 espaços, mais 1 espaço para cada outro poder da Tormenta que você possui, e você recebe +5 em testes de Ladinagem para ocultar itens nesses espaços.",
  ),
  tormentaEntry(
    "carapaca-corrompida",
    "Carapaça Corrompida",
    { power: "carapaca" },
    "As placas quitinosas que recobrem seu corpo são especialmente grossas, formadas por matéria vermelha que parece repelir os elementos físicos de Arton. Você recebe redução de dano 1. Essa RD aumenta em +1 para cada dois outros poderes da Tormenta que você possui.",
  ),
  tormentaEntry(
    "repulsivo",
    "Repulsivo",
    { attributeMaximum: "charisma", maximum: -1 },
    "A presença da Tempestade Rubra em você é tão forte que é difícil olhar em sua direção. O primeiro ataque de cada inimigo contra você em cada cena sofre uma penalidade igual ao total de poderes da Tormenta que você possui (incluindo este). Após o primeiro ataque, os inimigos já se acostumaram com sua aparência atroz e não sofrem mais essa penalidade.",
  ),
  tormentaEntry(
    "secrecao-cicatrizante",
    "Secreção Cicatrizante",
    {},
    "Você pode gastar uma ação padrão e 2 PM para secretar um fluido rubro e viscoso sobre você mesmo ou uma criatura adjacente. O alvo recupera 2d6+2 PV mas fica enjoado por 1 rodada (Fort CD Con evita). Para cada dois outros poderes da Tormenta que você possui, a cura aumenta em +1d6+1 e a CD aumenta em +1.",
  ),
  tormentaEntry(
    "simetria-radial",
    "Simetria Radial",
    { minPowers: 4 },
    "Aos poucos, seu físico se rearranjou, abandonando a anatomia artoniana quase que por completo. Seus olhos ficam em lados opostos da cabeça e sua boca fica no topo. Seu tórax adquiriu forma tubular e seus braços e pernas são distribuídos em seu corpo de forma que você não tem mais dois “lados”. Você não pode ser flanqueado ou ficar caído e recebe um bônus de +5 para evitar ser agarrado.",
  ),
  tormentaEntry(
    "tempo-mistico",
    "Tempo Místico",
    { minPowers: 2 },
    "Você é capaz de acessar uma pequena parte do controle dos lefeu sobre o tempo. Uma vez por rodada, quando você lança uma magia com execução de movimento, padrão ou completa, pode gastar 2 PM e perder 1d6, 1d8 ou 1d12 PV para diminuir o tempo de execução da magia em um, dois ou três passos, respectivamente (até um mínimo de ação livre). Essa perda de vida só pode ser curada com descanso.",
  ),
]);
