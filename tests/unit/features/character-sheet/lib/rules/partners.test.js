import {
  PARTNER_LEVELS,
  partnerList,
  partners,
} from "@/features/character-sheet/lib/rules/data/partners.js";
import {
  getPartnerEffects,
  getPartnerLimit,
  validatePartners,
} from "@/features/character-sheet/lib/rules/partners.js";
import { validateCharacterProgression } from "@/features/character-sheet/lib/rules/progression-validation.js";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.js";
import { SOURCE_BASE_BOOK } from "@/features/character-sheet/lib/rules/data/sources.js";

const BASE_TYPES = [
  "adepto",
  "ajudante",
  "assassino",
  "atirador",
  "combatente",
  "destruidor",
  "fortao",
  "guardiao",
  "magivocador",
  "medico",
  "perseguidor",
  "vigilante",
];
const BASE_MOUNTS = [
  "cavalo",
  "cao-de-caca",
  "lobo-das-cavernas",
  "grifo",
  "gorlogg",
  "trobo",
];

describe("catálogo de parceiros", () => {
  it("traz os 12 tipos e as 6 montarias do Livro Base", () => {
    for (const id of [...BASE_TYPES, ...BASE_MOUNTS]) {
      expect(partners[id]?.source).toBe(SOURCE_BASE_BOOK);
    }

    expect(
      partnerList.filter((p) => p.source === SOURCE_BASE_BOOK),
    ).toHaveLength(18);
  });

  it("não repete ids e descreve os três poderes de cada entrada", () => {
    expect(new Set(partnerList.map((p) => p.id)).size).toBe(partnerList.length);

    const incomplete = partnerList.filter(
      (p) => !p.name || PARTNER_LEVELS.some((level) => !p.levels?.[level]),
    );

    expect(incomplete.map((p) => p.id)).toEqual([]);
  });

  it("só usa perícias existentes nos efeitos", () => {
    const unknown = [];

    for (const partner of partnerList) {
      for (const effect of Object.values(partner.effects || {})) {
        for (const skillId of Object.keys(effect.skills || {})) {
          if (!skills[skillId]) {
            unknown.push(`${partner.id}:${skillId}`);
          }
        }
      }
    }

    expect(unknown).toEqual([]);
  });
});

describe("limite de parceiros", () => {
  it("é 1 até o 4º nível, 2 do 5º ao 16º e 3 do 17º em diante", () => {
    expect([1, 4, 5, 16, 17, 20].map(getPartnerLimit)).toEqual([
      1, 1, 2, 2, 3, 3,
    ]);
  });
});

describe("efeitos dos parceiros", () => {
  it("guardião: Defesa +2/+3/+4 e +2 em resistência no mestre", () => {
    const at = (level) => getPartnerEffects([{ id: "guardiao", level }]);

    expect(at("beginner")).toMatchObject({ defense: 2, savingThrows: 0 });
    expect(at("veteran")).toMatchObject({ defense: 3, savingThrows: 0 });
    expect(at("master")).toMatchObject({ defense: 4, savingThrows: 2 });
  });

  it("ajudante soma o bônus às perícias escolhidas", () => {
    expect(
      getPartnerEffects([
        { id: "ajudante", level: "master", skills: ["stealth", "survival"] },
      ]).skillBonuses,
    ).toEqual({ stealth: 4, survival: 4 });
  });

  it("montaria só vale quando montado", () => {
    const entry = { id: "cao-de-caca", level: "veteran" };

    expect(getPartnerEffects([entry]).defense).toBe(0);
    expect(getPartnerEffects([{ ...entry, mounted: true }]).defense).toBe(2);
  });

  it("ignora ids e poderes desconhecidos", () => {
    expect(
      getPartnerEffects([
        { id: "nada", level: "master" },
        { id: "guardiao", level: "lendario" },
      ]),
    ).toEqual({ defense: 0, savingThrows: 0, skillBonuses: {} });
  });
});

describe("validação de parceiros", () => {
  const base = { characterLevel: 1, divineStatus: 0, classIds: [] };

  it("aceita um parceiro no 1º nível e recusa dois", () => {
    const one = [{ id: "guardiao", level: "beginner" }];

    expect(validatePartners({ ...base, partners: one })).toEqual([]);
    expect(
      validatePartners({
        ...base,
        partners: [...one, { id: "medico", level: "beginner" }],
      }).join(" "),
    ).toMatch(/limite é 1/);
  });

  it("montaria conta no limite, a menos que esteja fora dele", () => {
    const list = [
      { id: "guardiao", level: "beginner" },
      { id: "cavalo", level: "beginner" },
    ];

    expect(validatePartners({ ...base, partners: list })).not.toEqual([]);
    expect(
      validatePartners({
        ...base,
        partners: [list[0], { ...list[1], outsideLimit: true }],
      }),
    ).toEqual([]);
    expect(
      validatePartners({ ...base, characterLevel: 5, partners: list }),
    ).toEqual([]);
  });

  it("exige o número certo de perícias válidas no ajudante", () => {
    const entry = { id: "ajudante", level: "beginner" };

    expect(
      validatePartners({ ...base, partners: [{ ...entry, skills: [] }] })
        .join(" ")
        .toLowerCase(),
    ).toContain("escolha 2 perícia");
    expect(
      validatePartners({
        ...base,
        partners: [{ ...entry, skills: ["fight", "stealth"] }],
      }),
    ).not.toEqual([]);
    expect(
      validatePartners({
        ...base,
        partners: [{ ...entry, skills: ["stealth", "survival"] }],
      }),
    ).toEqual([]);
  });

  it("recusa parceiro com requisito não atendido", () => {
    const entry = { id: "paladino-unico", level: "beginner" };
    const errors = validatePartners({ ...base, partners: [entry] });

    expect(errors.join(" ")).toMatch(/exige/);
    expect(
      validatePartners({ ...base, divineStatus: 1, partners: [entry] }),
    ).toEqual([]);
  });

  it("recusa id inválido e poder inválido", () => {
    expect(
      validatePartners({ ...base, partners: [{ id: "x", level: "beginner" }] }),
    ).not.toEqual([]);
    expect(
      validatePartners({
        ...base,
        partners: [{ id: "guardiao", level: "x" }],
      }),
    ).not.toEqual([]);
  });
});

describe("parceiros na progressão", () => {
  const run = (partnerEntries) =>
    validateCharacterProgression({
      levels: [{ classId: "warrior" }],
      attributes: { strength: 3, constitution: 2, dexterity: 2, charisma: 3 },
      trainedSkills: [],
      partners: partnerEntries,
    });

  it("aplica Defesa e resistência do guardião mestre na ficha", () => {
    const without = run([]);
    const withPartner = run([{ id: "guardiao", level: "master" }]);

    expect(withPartner.errors).toEqual([]);
    expect(withPartner.stats.defense - without.stats.defense).toBe(4);
    expect(
      withPartner.skillScores.fortitude - without.skillScores.fortitude,
    ).toBe(2);
    expect(withPartner.skillScores.will - without.skillScores.will).toBe(2);
  });

  it("não altera a ficha com montaria desmontada, mas aplica montado", () => {
    const entry = { id: "cao-de-caca", level: "veteran" };
    const base = run([]).stats.defense;

    expect(run([entry]).stats.defense).toBe(base);
    expect(run([{ ...entry, mounted: true }]).stats.defense).toBe(base + 2);
  });

  it("devolve erro quando passa do limite", () => {
    const result = run([
      { id: "guardiao", level: "beginner" },
      { id: "medico", level: "beginner" },
    ]);

    expect(result.errors.join(" ")).toMatch(/Parceiros/);
  });
});
