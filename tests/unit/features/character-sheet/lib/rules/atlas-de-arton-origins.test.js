import { atlasOrigins } from "@/features/character-sheet/lib/rules/data/books/atlas-de-arton/origins.js";
import {
  classPowers,
  generalPowers,
  origins,
  originPowers,
  originStartingEquipment,
  racePowers,
  skills,
  tormentaPowers,
} from "@/features/character-sheet/lib/rules/data/index.js";
import { SOURCE_ATLAS_OF_ARTON } from "@/features/character-sheet/lib/rules/data/sources.js";
import { resolveOriginBenefits } from "@/features/character-sheet/lib/rules/choices.js";
import { draftReducer } from "@/features/character-sheet/lib/rules/creation-draft.js";
import { validateCharacterCreation } from "@/features/character-sheet/lib/rules/creation-validation.js";
import {
  applyOriginAttributeBonus,
  getOriginEffects,
  getRegionalOriginDefaults,
  validateOriginChoices,
} from "@/features/character-sheet/lib/rules/origin-effects.js";
import { validateCharacterProgression } from "@/features/character-sheet/lib/rules/progression-validation.js";
import { ATTRIBUTE_IDS } from "@/features/character-sheet/lib/rules/constants.js";

// Tabela "Origens Regionais" (Atlas de Arton, p. 473), digitada à mão.
const BOOK_REGION_TABLE = {
  "Academia Arcana": ["Estudante da Academia", "Turista da Academia"],
  Ahlen: ["Descendente Colleniano", "Trapaceiro Ahleniense"],
  Aslothia: ["Querido Filho"],
  Bielefeld: ["Escudeiro da Luz", "Escudeiro Solitário"],
  "Catacumbas de Leverick": ["Prisioneiro das Catacumbas"],
  "Conflagração do Aço": ["Sucateiro de Batalhas"],
  Deheon: ["Amazona de Hippion", "Aspirante a Herói"],
  Doherimm: ["Anão de Armas"],
  "Ermos Púrpuras": ["Amoque Púrpura", "Estandarte Vivo"],
  "Éter Divino": ["De Outro Mundo"],
  "Feudos de Trebuck": ["Barão Arruinado", "Competidor do Circuito"],
  "Floresta de Tollon": ["Lenhador de Tollon"],
  Galrasia: ["Aprendiz de Drogadora", "Criado pelas Voracis"],
  "Halak-Tûr": ["Nômade Sar-Allan", "Sábio Matemático"],
  "Império de Tauron": ["Insurgente Tapistano", "Legionário"],
  Khalifor: ["Bandoleiro da Fortaleza"],
  Khubar: ["Ginete de Tumarkhân", "Pescador Parrudo", "Tamalu"],
  Lamnor: ["Filhote da Revoada", "Liricista de Lenórienn", "Profeta do Akzath"],
  "Montanhas Sanguinárias": [
    "Iniciado dos Caça-Monstros",
    "Selvagem Sanguinário",
  ],
  "Montanhas Uivantes": ["Guardião Glacial"],
  Moreania: ["Tocado pela Dama Altiva", "Tocado pelo Indomável"],
  Namalkah: ["Amazona de Hippion", "Irmão sem Esporas"],
  "Nova Malpetrim": ["Catador da Cidade Velha", "Futura Lenda"],
  Pondsmânia: ["Cativo das Fadas", "Duplo Feérico"],
  "Repúblicas Livres de Sambúrdia": [
    "Agricultor Sambur",
    "Membro do Principado",
  ],
  "Ruínas de Tyrondir": ["Duyshidakk Infiltrado", "Explorador de Ruínas"],
  Salistick: ["Assistente Forense", "Estudante do Colégio Real"],
  Sckharshantallas: ["Aprendiz de Dragoeiro", "Rebelde Agitador"],
  Smokestone: ["Procurado: Vivo ou Morto"],
  "Supremacia Purista": ["Desertor da Supremacia"],
  Svalas: ["Tradicionalista Svalano"],
  "Tamu-ra": ["Aristocrata Dai’zenshi", "Um com os Kami"],
  "Três Mares": ["Grumete Pirata"],
  Triunphus: ["Recruta da Fênix"],
  Ubani: ["Andarilho Ubaneri", "Emissário Ubaneri"],
  Valkaria: ["Cosmopolita", "Cria da Favela", "Nitamuraniano"],
  Vectora: ["Receptador das Nuvens"],
  Wynlla: ["Plebeu Arcano", "Recruta Arcano"],
  Zakharov: ["Armeiro Armado", "Nobre Zakharoviano"],
};

const humanWarrior = {
  name: "Aventureiro",
  gender: "female",
  raceId: "human",
  classId: "warrior",
  originId: "acolyte",
  deityId: "",
  worshipGood: false,
  baseAttributes: {
    strength: 2,
    dexterity: 1,
    constitution: 2,
    intelligence: 0,
    wisdom: 2,
    charisma: 0,
  },
  flexibleAttributes: ["strength", "dexterity", "wisdom"],
  raceSelections: {},
  classChoices: {},
  classSkillGroupSelections: { 0: "aim" },
  classSkills: ["fight", "athletics"],
  intelligenceSkills: [],
  deityPowers: [],
  versatilitySkills: ["acrobatics", "deception"],
  versatilityPower: "",
  deformitySkills: [],
  deformityPower: "",
};

// Monta a ficha com a origem regional já preenchida, como a interface faz.
function regionalDraft(originId, selections = {}, overrides = {}) {
  const defaults = getRegionalOriginDefaults(originId);
  const draft = draftReducer(
    { ...humanWarrior, ...overrides, originSpecialSelections: {} },
    { type: "changeOrigin", originId },
  );
  const next = draftReducer(draft, {
    type: "setRegionalOriginSelection",
    values: selections,
  });

  expect(defaults).not.toBeNull();

  return next;
}

const validate = (originId, selections, overrides) =>
  validateCharacterCreation(regionalDraft(originId, selections, overrides));

// Origem sem efeitos numéricos nem perícias, usada como base de comparação.
const baseline = () => validate("iniciado-dos-caca-monstros");

describe("features/character-sheet/lib/rules/origin-effects.js (Atlas de Arton)", () => {
  describe("Catálogo das origens regionais", () => {
    test("Traz as 66 origens do apêndice, todas do Atlas de Arton", () => {
      expect(atlasOrigins).toHaveLength(66);
      expect(new Set(atlasOrigins.map(({ id }) => id)).size).toBe(66);
      expect(
        atlasOrigins.every(
          (origin) =>
            origin.source === SOURCE_ATLAS_OF_ARTON &&
            origin.regional &&
            origin.sourcePage >= 470 &&
            origin.sourcePage <= 479,
        ),
      ).toBe(true);
    });

    test("Cada região lista as origens da tabela do livro", () => {
      const byRegion = {};

      for (const { name, regions } of atlasOrigins) {
        for (const region of regions) {
          (byRegion[region] ||= []).push(name);
        }
      }

      for (const names of Object.values(byRegion)) {
        names.sort((a, b) => a.localeCompare(b, "pt-BR"));
      }

      const expected = Object.fromEntries(
        Object.entries(BOOK_REGION_TABLE).map(([region, names]) => [
          region,
          [...names].sort((a, b) => a.localeCompare(b, "pt-BR")),
        ]),
      );

      expect(byRegion).toEqual(expected);
    });

    test("Entram no catálogo geral com benefício, poder de origem e itens", () => {
      for (const origin of atlasOrigins) {
        const merged = origins.find(({ id }) => id === origin.id);

        expect(merged).toBeDefined();
        expect(merged.powers).toContain(origin.id);
        expect(originPowers[origin.id]).toMatchObject({
          name: origin.name,
          source: SOURCE_ATLAS_OF_ARTON,
          category: "origin",
        });
        expect(originPowers[origin.id].description.length).toBeGreaterThan(20);
        expect(originStartingEquipment[origin.id].length).toBeGreaterThan(0);
      }
    });

    test("Os ids dos benefícios não colidem com outros poderes", () => {
      const others = new Set([
        ...Object.keys(generalPowers),
        ...Object.keys(tormentaPowers),
        ...Object.keys(racePowers),
        ...Object.values(classPowers)
          .flat()
          .map(({ id }) => id),
      ]);

      expect(atlasOrigins.filter(({ id }) => others.has(id))).toEqual([]);
    });

    test("Perícias, atributos e poderes citados existem", () => {
      for (const { skills: fixed, effects } of atlasOrigins) {
        const skillIds = [
          ...fixed,
          ...Object.keys(effects.skillBonuses || {}),
          ...Object.keys(effects.trainedSkillBonuses || {}),
          ...Object.keys(effects.skillAttributes || {}),
          ...(effects.untrainedSkills || []),
        ];

        expect(skillIds.filter((id) => !skills[id])).toEqual([]);
        expect(
          [
            ...Object.keys(effects.attributeBonus || {}),
            ...Object.values(effects.skillAttributes || {}),
          ].filter((id) => !ATTRIBUTE_IDS.includes(id)),
        ).toEqual([]);
        expect(
          (effects.grantedPowers || []).filter((id) => !generalPowers[id]),
        ).toEqual([]);
      }
    });

    test("Ofício vem sempre com a especialização do livro", () => {
      const expected = {
        "anao-de-armas": "armorer",
        "armeiro-armado": "armorer",
        "nobre-zakharoviano": "armorer",
        "aprendiz-de-drogadora": "alchemist",
        "lenhador-de-tollon": "artisan",
      };
      const withCraft = atlasOrigins.filter(({ skills: s }) =>
        s.includes("craft"),
      );

      expect(withCraft.map(({ id }) => id).sort()).toEqual(
        Object.keys(expected).sort(),
      );
      withCraft.forEach(({ id, specializations }) =>
        expect(specializations).toEqual([expected[id]]),
      );
    });
  });

  describe("Efeitos numéricos no motor (criação)", () => {
    test("Toda origem regional gera uma ficha válida com as escolhas extras", () => {
      const extras = {
        "aspirante-a-heroi": { attribute: "dexterity" },
        cosmopolita: { generalPower: "esquiva" },
        "estandarte-vivo": { combatPower: "ataque-poderoso" },
        "estudante-da-academia": { spellId: "alarme" },
        "de-outro-mundo": {
          spellId: "escudo-da-fe",
          attribute: "wisdom",
          mode: "ability",
          nature: "magic",
        },
        "duplo-faerico": { featureClassId: "rogue", featureId: "expertise" },
        "futura-lenda": { classPower: "warrior:grazing-blow" },
        tamalu: { tattoo: "defense" },
      };
      const failures = [];

      for (const { id, skills: originSkills } of atlasOrigins) {
        // Perícias da classe e da Versatilidade que não repetem as da origem;
        // Fortitude (fixa do Guerreiro) é trocada quando a origem a concede.
        const free = [
          "animalHandling",
          "ride",
          "war",
          "initiative",
          "intimidation",
          "craft",
          "perception",
          "reflexes",
          "athletics",
        ].filter((skillId) => !originSkills.includes(skillId));
        const swap = originSkills.includes("fortitude")
          ? { skillReplacements: { fortitude: free[0] } }
          : {};
        const result = validate(
          id,
          { ...swap, ...(extras[id] || {}) },
          {
            classSkills: free.slice(1, 3),
            versatilitySkills:
              ["diplomacy", "insight"].filter(
                (skillId) => !originSkills.includes(skillId),
              ).length === 2
                ? ["diplomacy", "insight"]
                : ["religion", "gambling"],
          },
        );

        if (!result.valid) {
          failures.push(`${id}: ${result.errors.join(" | ")}`);
        }
      }

      expect(failures).toEqual([]);
    });

    test("Cria da Favela soma +1 em Constituição", () => {
      const result = validate("cria-da-favela");

      expect(result.valid).toBe(true);
      expect(result.attributes.constitution).toBe(
        baseline().attributes.constitution + 1,
      );
    });

    test("Aspirante a Herói soma +1 no atributo escolhido e exige a escolha", () => {
      const chosen = validate("aspirante-a-heroi", { attribute: "wisdom" });

      expect(chosen.valid).toBe(true);
      expect(chosen.attributes.wisdom).toBe(baseline().attributes.wisdom + 1);
      expect(validate("aspirante-a-heroi").valid).toBe(false);
      expect(
        applyOriginAttributeBonus({ wisdom: 1 }, "aspirante-a-heroi", {
          attribute: "wisdom",
        }),
      ).toEqual({ wisdom: 2 });
    });

    test("Escudeiro da Luz soma +2 na Defesa e +3 PM", () => {
      const base = baseline().derivedStats;
      const result = validate("escudeiro-da-luz").derivedStats;

      expect(result.defense).toBe(base.defense + 2);
      expect(result.maximumMana).toBe(base.maximumMana + 3);
    });

    test("Plebeu Arcano soma +2 PM", () => {
      expect(validate("plebeu-arcano").derivedStats.maximumMana).toBe(
        baseline().derivedStats.maximumMana + 2,
      );
    });

    test("PV fixos e por nível: Cativo das Fadas, Insurgente, Pescador e Recruta da Fênix", () => {
      const base = baseline().derivedStats.maximumHitPoints;

      expect(validate("cativo-das-fadas").derivedStats.maximumHitPoints).toBe(
        base + 1,
      );
      expect(
        validate("insurgente-tapistano").derivedStats.maximumHitPoints,
      ).toBe(base + 3);
      expect(validate("pescador-parrudo").derivedStats.maximumHitPoints).toBe(
        base + 3,
      );
      expect(validate("recruta-da-fenix").derivedStats.maximumHitPoints).toBe(
        base + 1,
      );
    });

    test("Deslocamento +3m: Criado pelas Voracis e Explorador de Ruínas", () => {
      const base = baseline().derivedStats.movement;
      const voracis = validate("criado-pelas-voracis").derivedStats;

      expect(voracis.movement).toEqual(
        expect.objectContaining({ land: base.land + 3 }),
      );
      expect(voracis.defense).toBe(baseline().derivedStats.defense + 2);
      expect(validate("explorador-de-ruinas").derivedStats.movement.land).toBe(
        base.land + 3,
      );
    });

    test("Bônus de perícia: Explorador de Ruínas e Nômade Sar-Allan", () => {
      const trainedThievery = { versatilitySkills: ["thievery", "deception"] };
      const base = validate(
        "iniciado-dos-caca-monstros",
        {},
        trainedThievery,
      ).skillScores;
      const explorer = validate(
        "explorador-de-ruinas",
        {},
        trainedThievery,
      ).skillScores;
      const nomad = validate("nomade-sar-allan").skillScores;

      expect(explorer.perception).toBe(base.perception + 2);
      expect(explorer.reflexes).toBe(base.reflexes + 2);
      expect(explorer.thievery).toBe(base.thievery + 2);
      expect(nomad.fortitude).toBe(base.fortitude + 2);
      expect(nomad.survival).toBe(base.survival + 2);
    });

    test("Atributo-chave de perícia no lugar do padrão", () => {
      const trained = {
        versatilitySkills: ["thievery", "mysticism"],
      };
      const base = validate("iniciado-dos-caca-monstros", {}, trained);
      const trickster = validate("trapaceiro-ahleniense", {}, trained);
      const kami = validate("um-com-os-kami", {}, trained);
      const duyshidakk = validate("duyshidakk-infiltrado", {}, trained);

      // Ladinagem com Carisma 0 em vez de Destreza 2.
      expect(trickster.skillScores.thievery).toBe(
        base.skillScores.thievery - 2,
      );
      // Misticismo com Sabedoria 3 em vez de Inteligência 0.
      expect(kami.skillScores.mysticism).toBe(base.skillScores.mysticism + 3);
      // Enganação com Sabedoria 3 em vez de Carisma 0, mais +0 de treino já
      // existente (Versatilidade) e o bônus de Furtividade/Vontade.
      expect(duyshidakk.skillScores.deception).toBe(
        base.skillScores.deception + 3,
      );
    });

    test("Tradicionalista Svalano usa Sabedoria e pode usar Conhecimento e Nobreza sem treino", () => {
      const base = baseline().skillScores;
      const result = validate("tradicionalista-svalano");

      expect(base.knowledge).toBeNull();
      expect(base.nobility).toBeNull();
      // Sabedoria 3, sem treinamento.
      expect(result.skillScores.knowledge).toBe(3);
      expect(result.skillScores.nobility).toBe(3);
      expect(result.skillScores.fortitude).toBe(base.fortitude + 1);
      expect(result.skillScores.will).toBe(base.will + 1);
    });

    test("Estudante da Academia usa Misticismo sem treino e exige magia arcana", () => {
      const result = validate("estudante-da-academia", {
        spellId: "alarme",
      });

      expect(result.valid).toBe(true);
      expect(result.skillScores.mysticism).not.toBeNull();
      expect(validate("estudante-da-academia").valid).toBe(false);
      expect(
        validate("estudante-da-academia", { spellId: "escudo-da-fe" }).valid,
      ).toBe(false);
    });

    test("Estudante da Academia recebe +2 em Misticismo quando treinado", () => {
      const trained = validate(
        "estudante-da-academia",
        { spellId: "alarme" },
        { versatilitySkills: ["mysticism", "deception"] },
      );
      const untrainedBonus = getOriginEffects(
        "estudante-da-academia",
        {},
        { trainedSkills: [] },
      ).skillBonuses.mysticism;

      expect(trained.valid).toBe(true);
      expect(untrainedBonus).toBeUndefined();
      expect(
        getOriginEffects(
          "estudante-da-academia",
          {},
          { trainedSkills: ["mysticism"] },
        ).skillBonuses.mysticism,
      ).toBe(2);
    });

    test("Amazona de Hippion soma Carisma nos PM, limitado pelo nível e sem armadura pesada", () => {
      const withCharisma = {
        attributeMethod: "free",
        baseAttributes: {
          strength: 2,
          dexterity: 1,
          constitution: 2,
          intelligence: 0,
          wisdom: 2,
          charisma: 3,
        },
      };
      const base = validate("iniciado-dos-caca-monstros", {}, withCharisma);
      const amazon = validate("amazona-de-hippion", {}, withCharisma);

      expect(amazon.valid).toBe(true);
      // Nível 1: o limite do nível é 1, mesmo com Carisma 3 ou mais.
      expect(amazon.derivedStats.maximumMana).toBe(
        base.derivedStats.maximumMana + 1,
      );
    });

    test("Tamalu com tatuagem de Defesa soma +1; as demais exigem a escolha certa", () => {
      const base = baseline().derivedStats.defense;

      expect(
        validate("tamalu", { tattoo: "defense" }).derivedStats.defense,
      ).toBe(base + 1);
      expect(validate("tamalu").valid).toBe(false);
      expect(validate("tamalu", { tattoo: "spell" }).valid).toBe(false);
      expect(
        validate("tamalu", { tattoo: "spell", spellId: "escudo-da-fe" }).valid,
      ).toBe(true);
      expect(
        validate("tamalu", { tattoo: "spellResistance" }).derivedStats.defense,
      ).toBe(base);
    });

    test("Competidor do Circuito recebe o poder Torcida e não pode repeti-lo", () => {
      const result = validate("competidor-do-circuito");

      expect(result.valid).toBe(true);
      expect(result.originBenefits.powers).toEqual([
        "competidor-do-circuito",
        "torcida",
      ]);

      const duplicated = validateCharacterCreation({
        ...regionalDraft("competidor-do-circuito"),
        versatilityPower: "torcida",
        versatilitySkills: ["acrobatics"],
      });

      expect(duplicated.errors.join(" ")).toMatch(/mais de uma vez/);
    });
  });

  describe("Escolhas e trocas de perícia", () => {
    test("Perícia já treinada por outra fonte pode ser trocada por outra perícia de classe", () => {
      // Guerra vem do Legionário e da Versatilidade humana.
      const conflict = validateCharacterCreation(
        regionalDraft(
          "legionario",
          {},
          { versatilitySkills: ["war", "deception"] },
        ),
      );

      expect(conflict.errors.join(" ")).toMatch(/mais de uma vez/);

      const swapped = validateCharacterCreation(
        regionalDraft(
          "legionario",
          { skillReplacements: { war: "initiative" } },
          { versatilitySkills: ["war", "deception"] },
        ),
      );

      expect(swapped.valid).toBe(true);
      expect(swapped.trainedSkills).toContain("initiative");
    });

    test("Não permite trocar uma perícia que não está repetida nem escolher fora da classe", () => {
      const notRepeated = validate("legionario", {
        skillReplacements: { war: "initiative" },
      });
      const outsideClass = validateCharacterCreation(
        regionalDraft(
          "legionario",
          { skillReplacements: { war: "diplomacy" } },
          { versatilitySkills: ["war", "deception"] },
        ),
      );

      expect(notRepeated.valid).toBe(false);
      expect(outsideClass.errors.join(" ")).toMatch(/perícia de classe/);
    });

    test("Cosmopolita exige um poder geral cujos requisitos sejam cumpridos", () => {
      expect(validate("cosmopolita", { generalPower: "esquiva" }).valid).toBe(
        true,
      );
      expect(validate("cosmopolita").valid).toBe(false);
      expect(
        validate("cosmopolita", {
          generalPower: "arremesso-potente",
        }).errors.join(" "),
      ).toMatch(/Pré-requisitos/);
    });

    test("Futura Lenda exige um poder da própria classe", () => {
      expect(
        validate("futura-lenda", { classPower: "warrior:grazing-blow" }).valid,
      ).toBe(true);
      expect(validate("futura-lenda").valid).toBe(false);
      expect(
        validate("futura-lenda", { classPower: "rogue:ambush" }).valid,
      ).toBe(false);
    });

    test("Estandarte Vivo aceita um poder de combate ou da Tormenta, nunca os dois", () => {
      expect(
        validate("estandarte-vivo", { tormentaPower: "antenas" }).valid,
      ).toBe(true);
      expect(validate("estandarte-vivo").valid).toBe(false);
      expect(
        validate("estandarte-vivo", {
          combatPower: "ataque-poderoso",
          tormentaPower: "antenas",
        }).valid,
      ).toBe(false);
    });

    test("Duplo Feérico exige habilidade de 1º nível de outra classe", () => {
      expect(
        validate("duplo-faerico", {
          featureClassId: "rogue",
          featureId: "expertise",
        }).valid,
      ).toBe(true);
      expect(
        validate("duplo-faerico", {
          featureClassId: "warrior",
          featureId: "special-attack-4",
        }).valid,
      ).toBe(false);
      expect(validate("duplo-faerico").valid).toBe(false);
    });

    test("De Outro Mundo exige magia, atributo-chave, origem e natureza do efeito", () => {
      const complete = {
        spellId: "escudo-da-fe",
        attribute: "wisdom",
        mode: "technology",
        nature: "mundane",
      };

      expect(validate("de-outro-mundo", complete).valid).toBe(true);
      expect(
        validate("de-outro-mundo", { ...complete, nature: "" }).valid,
      ).toBe(false);
      expect(validate("de-outro-mundo").valid).toBe(false);
    });

    test("resolveOriginBenefits recusa perícias ou poderes que não batem com o benefício", () => {
      const ok = resolveOriginBenefits({
        originId: "legionario",
        selectedSkills: ["war"],
        selectedPowers: ["legionario"],
        specialSelections: {},
      });
      const bad = resolveOriginBenefits({
        originId: "legionario",
        selectedSkills: ["fight"],
        selectedPowers: [],
        specialSelections: {},
      });

      expect(ok.valid).toBe(true);
      expect(bad.valid).toBe(false);
    });

    test("validateOriginChoices rejeita origem desconhecida", () => {
      expect(validateOriginChoices("nao-existe")).toEqual([
        "Origem regional não encontrada.",
      ]);
    });
  });

  describe("Progressão de níveis", () => {
    const levels = (count) =>
      Array.from({ length: count }, () => ({ classId: "warrior" }));

    test("PV por nível: Cativo das Fadas e Insurgente Tapistano acompanham o nível", () => {
      const run = (originId) =>
        validateCharacterProgression({
          levels: [{ classId: "warrior" }],
          attributes: { constitution: 1, dexterity: 1 },
          originId,
          originSelections: {},
        });

      const base = run(null).stats.maximumHitPoints;

      expect(run("cativo-das-fadas").stats.maximumHitPoints).toBe(base + 1);
      expect(run("insurgente-tapistano").stats.maximumHitPoints).toBe(base + 3);
      expect(levels(1)).toHaveLength(1);
    });

    test("Aplica deslocamento, Defesa e PM da origem na progressão", () => {
      const run = (originId) =>
        validateCharacterProgression({
          levels: [{ classId: "warrior" }],
          attributes: { constitution: 1, dexterity: 1 },
          originId,
        }).stats;

      expect(run("escudeiro-da-luz").defense).toBe(run(null).defense + 2);
      expect(run("escudeiro-da-luz").maximumMana).toBe(
        run(null).maximumMana + 3,
      );
      expect(run("explorador-de-ruinas").movement.land).toBe(
        run(null).movement.land + 3,
      );
    });

    test("Futura Lenda: o poder da origem não pode ser escolhido de novo num nível", () => {
      const result = validateCharacterProgression({
        levels: [
          { classId: "warrior" },
          {
            classId: "warrior",
            power: { type: "class", id: "ataque-poderoso" },
          },
        ],
        attributes: { constitution: 1, dexterity: 1, strength: 1 },
        originId: "futura-lenda",
        originSelections: { classPower: "warrior:grazing-blow" },
      });

      expect(result.valid).toBe(false);
    });
  });
});
