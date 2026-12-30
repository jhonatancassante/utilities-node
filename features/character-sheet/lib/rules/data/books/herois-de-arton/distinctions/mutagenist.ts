import type { DistinctionSource } from "@/features/character-sheet/lib/rules/data/books/deuses-de-arton/distinctions/index.ts";

// Mutagenista (Heróis de Arton, pp. 199–201). Texto parafraseado.
const MUTAGENICS_RULES =
  "Mutagênicos são preparados alquímicos que só funcionam com seu fabricante (e não em quem é imune a efeitos de metabolismo). Seguem as regras de fabricação de preparados e exigem o poder Fabricar Mutagênicos. Ativação: ingerir é uma ação padrão; o efeito dura 1 dia e o máximo de mutagênicos ativos é igual ao seu total de poderes da distinção (ao ingerir outro além do limite, o mais antigo termina). Biochoque: ao ingerir, teste de Fortitude (CD 10, +5 por teste adicional no dia); se falhar, sofre biochoque de estágio 1 (funciona, mas fica enjoado), e cada nova falha no dia soma um estágio: 2) não funciona e perde 1d12 PV; 3) não funciona, perde 1d12 PV e fica confuso e em fúria; 4) mutações desordenadas por 1d4 rodadas e então morre. Exaurir: ação livre para exaurir um mutagênico, aumentando seu efeito até o fim da cena. Sobrecarga: ao ingerir acima do limite, novo teste de biochoque para manter o efeito mais antigo (falha = perde todos os efeitos sobrecarregados). Uso exclusivo: se outra criatura o ingerir, não há efeito e ela perde 2d12 PV por veneno. Tipos: Tonificante (T$ 60; +1 em um atributo, sem PV, PM ou perícias adicionais; exaurir: +1 a mais); Energizante (T$ 90; lança uma magia arcana de 1º círculo específica, atributo-chave Constituição, como arcanista do seu nível, sem ser habilidade mágica; exaurir: custo –1 PM); Despersonalizante (T$ 150; fornece uma habilidade de raça específica, exceto construtos e mortos-vivos; exaurir: +1 em um atributo em que a raça tenha modificador positivo).";

export const mutagenist: DistinctionSource = {
  id: "mutagenist",
  name: "Mutagenista",
  sourcePage: 199,
  summary:
    "Alquimista corporal que fabrica mutagênicos zarkhassianos para aprimorar o corpo, simular magias e até assumir habilidades de outras raças.",
  admission:
    "O candidato precisa ouvir falar das técnicas (os mutagenistas guardam o segredo), explorar o Deserto da Perdição, invadir uma ruína zarkhassiana e encontrar uma tabuleta com segredos mutagênicos (contratar lacaios sempre dá errado). Depois decifra as tabuletas (ou estuda um mutagênico abandonado), fabrica seu primeiro mutagênico em um laboratório alquímico, colocando partes de si na beberagem, e o bebe, lidando com as consequências.",
  mark: {
    id: "body-preparation",
    name: "Preparação Corporal",
    description: `Você recebe +2 em Fortitude e Ofício (alquimista). ${MUTAGENICS_RULES}`,
    effects: { skillBonuses: { fortitude: 2 } },
  },
  powers: [
    [
      "mutagenista-fabricar-mutagenicos",
      "Fabricar Mutagênicos",
      {
        all: [
          { trainedSkill: "fortitude" },
          { trainedSkill: "craft-alchemist" },
        ],
      },
      "Você pode fabricar e usar tonificantes. Para cada dois outros poderes da distinção, pode fabricar e usar, respectivamente, energizantes e despersonalizantes.",
    ],
    [
      "mutagenista-ingestao-rapida",
      "Ingestão Rápida",
      { power: "mutagenista-fabricar-mutagenicos" },
      "Uma vez por rodada, você pode ingerir uma poção ou preparado como ação livre.",
    ],
    [
      "mutagenista-mutagenia-adicional",
      "Mutagenia Adicional",
      { power: "mutagenista-fabricar-mutagenicos" },
      "Seu limite de mutagênicos ativos aumenta em +1.",
    ],
    [
      "mutagenista-organismo-reagente",
      "Organismo Reagente",
      { power: "mutagenista-mutagenia-adicional" },
      "Quando você ingere um preparado alquímico que fornece bônus em perícias, o bônus aumenta em +1; se fornece PV ou PM (temporários ou por cura), o efeito aumenta em +1 por dado. Para cada dois outros poderes da distinção, esses efeitos aumentam em mais +1.",
    ],
    [
      "mutagenista-potencializar-mutagenicos",
      "Potencializar Mutagênicos",
      { power: "mutagenista-organismo-reagente" },
      "O efeito básico de seus mutagênicos se torna também seu efeito de exaurir (você ainda pode exauri-los para efeitos cumulativos).",
    ],
  ],
};
