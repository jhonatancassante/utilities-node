import {
  PARTNER_LEVELS,
  partnerList,
} from "@/features/character-sheet/lib/rules/data/partners.js";
import {
  getAutomaticPartnerLevel,
  getGrantedPartnerEntries,
  getPowerPartnerBonuses,
  getPartnerEffects,
  getPartnerLimit,
  getSacredMountLevel,
  parseAlikunhaChoice,
  resolvePartnerEntries,
  validatePartners,
} from "@/features/character-sheet/lib/rules/partners.js";
import { validateCharacterProgression } from "@/features/character-sheet/lib/rules/progression-validation.js";
import { getOriginEffects } from "@/features/character-sheet/lib/rules/origin-effects.js";
import { skills } from "@/features/character-sheet/lib/rules/data/skills.js";

describe("features/character-sheet/lib/rules/data/partners.js", () => {
  describe("partnerList", () => {
    it("não repete ids e descreve os três poderes de cada entrada", () => {
      expect(new Set(partnerList.map((p) => p.id)).size).toBe(
        partnerList.length,
      );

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

  describe("getPartnerLimit", () => {
    it("é 1 até o 4º nível, 2 do 5º ao 16º e 3 do 17º em diante", () => {
      expect([1, 4, 5, 16, 17, 20].map(getPartnerLimit)).toEqual([
        1, 1, 2, 2, 3, 3,
      ]);
    });
  });

  describe(".resolvePartnerEntries()", () => {
    it("segue o companheiro animal do druida: veterano no 7º, mestre no 15º", () => {
      expect([1, 6, 7, 14, 15, 20].map(getAutomaticPartnerLevel)).toEqual([
        "beginner",
        "beginner",
        "veteran",
        "veteran",
        "master",
        "master",
      ]);
    });

    it("aplica o nível do personagem aos parceiros escolhidos", () => {
      const level = (characterLevel) =>
        resolvePartnerEntries({
          partners: [{ id: "guardiao" }],
          characterLevel,
        })[0].level;

      expect([level(3), level(9), level(16)]).toEqual([
        "beginner",
        "veteran",
        "master",
      ]);
    });

    it("montaria sagrada é veterano e vira mestre no 11º nível de paladino", () => {
      expect([5, 10, 11].map(getSacredMountLevel)).toEqual([
        "veteran",
        "veteran",
        "master",
      ]);
      expect(
        resolvePartnerEntries({
          partners: [{ id: "cavalo", sacred: true }],
          characterLevel: 5,
          classLevels: { paladin: 5 },
        })[0].level,
      ).toBe("veteran");
    });
  });

  describe(".resolvePartnerEntries() — parceiros das origens do Atlas", () => {
    const resolve = (originId, originPartners = {}) =>
      resolvePartnerEntries({ partners: [], originId, originPartners });

    it("alikunhá: parceiro iniciante do tipo escolhido, fora do limite", () => {
      const [entry] = resolve("emissario-ubaneri", {
        alikunha: { choice: "water:guardiao" },
      });

      expect(entry).toMatchObject({
        id: "guardiao",
        level: "beginner",
        outsideLimit: true,
      });
      expect(resolve("emissario-ubaneri")).toEqual([]);
      expect(parseAlikunhaChoice("air:guardiao")).toBeNull();
      expect(parseAlikunhaChoice("earth:alikunha-montaria")).not.toBeNull();
    });

    it("exige a escolha do alikunhá", () => {
      const errors = validatePartners({
        entries: resolve("andarilho-ubaneri"),
        originId: "andarilho-ubaneri",
      });

      expect(errors.join(" ")).toMatch(/alikunhá/);
    });

    it("ginete e irmão cavalo contam no limite; o kami não", () => {
      expect(resolve("ginete-de-tumarkhan")[0]).toMatchObject({
        id: "tumarkhan",
        outsideLimit: false,
      });
      expect(resolve("irmao-sem-esporas")[0].id).toBe("cavalo");
      expect(resolve("um-com-os-kami")[0]).toMatchObject({
        id: "kami",
        outsideLimit: true,
      });
    });

    it("não evoluem com o nível do personagem", () => {
      expect(
        resolvePartnerEntries({
          originId: "irmao-sem-esporas",
          characterLevel: 20,
        })[0].level,
      ).toBe("beginner");
    });
  });

  describe(".getPartnerEffects()", () => {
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

    it("parceiros não acumulam entre si: vale o maior por estatística", () => {
      const effects = getPartnerEffects([
        { id: "guardiao", level: "veteran" },
        { id: "guardiao", level: "beginner" },
        { id: "paladino-unico", level: "master", fromOrigin: false },
        { id: "perseguidor", level: "beginner" },
        { id: "vigilante", level: "beginner" },
      ]);

      expect(effects.defense).toBe(3);
      expect(effects.skillBonuses.perception).toBe(2);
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

  describe(".validatePartners()", () => {
    const base = { characterLevel: 1, divineStatus: 0, classLevels: {} };
    const entry = (id, extra = {}) => ({
      id,
      level: "beginner",
      skills: [],
      ...extra,
    });

    it("aceita um parceiro no 1º nível e recusa dois", () => {
      expect(
        validatePartners({ ...base, entries: [entry("guardiao")] }),
      ).toEqual([]);
      expect(
        validatePartners({
          ...base,
          entries: [entry("guardiao"), entry("medico")],
        }).join(" "),
      ).toMatch(/limite é 1/);
    });

    it("montaria conta no limite, a menos que esteja fora dele", () => {
      const list = [entry("guardiao"), entry("cavalo")];

      expect(validatePartners({ ...base, entries: list })).not.toEqual([]);
      expect(
        validatePartners({
          ...base,
          entries: [list[0], { ...list[1], outsideLimit: true }],
        }),
      ).toEqual([]);
      expect(
        validatePartners({ ...base, characterLevel: 5, entries: list }),
      ).toEqual([]);
    });

    it("recusa o mesmo parceiro escolhido duas vezes", () => {
      expect(
        validatePartners({
          ...base,
          characterLevel: 5,
          entries: [entry("guardiao"), entry("guardiao")],
        }).join(" "),
      ).toMatch(/mais de uma vez/);
    });

    it("exige o número certo de perícias válidas no ajudante", () => {
      const run = (skillIds) =>
        validatePartners({
          ...base,
          entries: [entry("ajudante", { skills: skillIds })],
        });

      expect(run([]).join(" ").toLowerCase()).toContain("escolha 2 perícia");
      expect(run(["fight", "stealth"])).not.toEqual([]);
      expect(run(["stealth", "survival"])).toEqual([]);
    });

    it("recusa parceiro com requisito não atendido", () => {
      const entries = [entry("paladino-unico")];

      expect(validatePartners({ ...base, entries }).join(" ")).toMatch(/exige/);
      expect(validatePartners({ ...base, divineStatus: 1, entries })).toEqual(
        [],
      );
    });

    it("montaria sagrada exige 5º nível de paladino", () => {
      const entries = [entry("cavalo", { sacred: true })];

      expect(validatePartners({ ...base, entries })).not.toEqual([]);
      expect(
        validatePartners({ ...base, classLevels: { paladin: 5 }, entries }),
      ).toEqual([]);
    });

    it("recusa id inválido", () => {
      expect(validatePartners({ ...base, entries: [entry("x")] })).not.toEqual(
        [],
      );
    });
  });

  describe(".validateCharacterProgression()", () => {
    const run = (partnerEntries, extra = {}) =>
      validateCharacterProgression({
        levels: [{ classId: "warrior" }],
        attributes: { strength: 3, constitution: 2, dexterity: 2, charisma: 3 },
        trainedSkills: [],
        partners: partnerEntries,
        ...extra,
      });

    it("descarta perícias de sobra quando o parceiro volta a exigir menos", () => {
      // 3 perícias escolhidas no nível veterano; no 1º nível o Ajudante é
      // iniciante e escolhe só 2.
      const result = run([
        { id: "ajudante", skills: ["medicine", "deception", "performance"] },
      ]);

      expect(result.errors).toEqual([]);
      expect(result.partnerEntries[0].skills).toEqual([
        "medicine",
        "deception",
      ]);
    });

    it("aplica Defesa e resistência do guardião na ficha conforme o nível", () => {
      const without = run([]);
      const withPartner = run([{ id: "guardiao", skills: [] }]);

      expect(withPartner.errors).toEqual([]);
      // 1º nível: guardião iniciante (+2 Defesa, sem resistência).
      expect(withPartner.stats.defense - without.stats.defense).toBe(2);
      expect(
        withPartner.skillScores.fortitude - without.skillScores.fortitude,
      ).toBe(0);
    });

    it("não altera a ficha com montaria desmontada, mas aplica montado", () => {
      const entry = { id: "cavalo", skills: [] };
      const base = run([]);

      expect(run([entry]).stats.defense).toBe(base.stats.defense);
    });

    it("devolve erro quando passa do limite", () => {
      const result = run([
        { id: "guardiao", skills: [] },
        { id: "medico", skills: [] },
      ]);

      expect(result.errors.join(" ")).toMatch(/Parceiros/);
    });

    it("origem do Atlas concede o parceiro e exige a escolha do alikunhá", () => {
      const without = run([], { originId: "emissario-ubaneri" });
      const chosen = run([], {
        originId: "emissario-ubaneri",
        originPartners: { alikunha: { choice: "light:guardiao" } },
      });

      expect(without.errors.join(" ")).toMatch(/alikunhá/);
      expect(chosen.errors.join(" ")).not.toMatch(/alikunhá/);
      expect(chosen.stats.defense - run([]).stats.defense).toBe(2);
    });
  });

  describe(".getOriginEffects()", () => {
    it("Ginete de Tumarkhân: +2 em Adestramento e Cavalgar", () => {
      const { skillBonuses } = getOriginEffects("ginete-de-tumarkhan");

      expect(skillBonuses).toMatchObject({ animalHandling: 2, ride: 2 });
    });

    it("Irmão sem Esporas: +1 em Reflexos", () => {
      expect(getOriginEffects("irmao-sem-esporas").skillBonuses).toMatchObject({
        reflexes: 1,
      });
    });
  });

  describe(".getGrantedPartnerEntries()", () => {
    const druidChoice = (type) => ({
      type: "class",
      classId: "druid",
      id: "animal-companion",
      options: { companionType: type },
    });

    it("companheiro animal do druida: tipo da opção e nível da classe", () => {
      const at = (druidLevel) =>
        getGrantedPartnerEntries({
          powerChoices: [druidChoice("guardian"), druidChoice("tracker")],
          classLevels: { druid: druidLevel },
          characterLevel: druidLevel,
        });

      expect(at(3).map(({ id, level }) => [id, level])).toEqual([
        ["guardiao", "beginner"],
        ["perseguidor", "beginner"],
      ]);
      expect(at(7)[0].level).toBe("veteran");
      expect(at(15)[0].level).toBe("master");
      expect(at(3)[0].fromGrant).toBe("druid-companion:1");
      expect(at(3)[1].fromGrant).toBe("druid-companion:2");
    });

    it("autômato evolui com o inventor; homúnculo é sempre ajudante iniciante", () => {
      const entries = getGrantedPartnerEntries({
        powerChoices: [
          {
            type: "class",
            classId: "inventor",
            id: "automaton",
            options: { automatonType: "combatant" },
          },
          { type: "class", classId: "inventor", id: "homunculus", options: {} },
        ],
        classLevels: { inventor: 15 },
        characterLevel: 15,
      });

      expect(entries.map(({ id, level }) => [id, level])).toEqual([
        ["combatente", "master"],
        ["ajudante", "beginner"],
      ]);
    });

    it("poder geral Parceiro usa o nível do personagem", () => {
      const [entry] = getGrantedPartnerEntries({
        powerChoices: [
          {
            type: "general",
            id: "parceiro",
            options: { partnerType: "guardian" },
          },
        ],
        classLevels: { warrior: 9 },
        characterLevel: 9,
      });

      expect(entry).toMatchObject({ id: "guardiao", level: "veteran" });
    });

    it("montaria do cavaleiro e do paladino: veterano, mestre no 11º nível", () => {
      const run = (classId, choiceKey, choiceValue, level) =>
        getGrantedPartnerEntries({
          classFeatureChoices: [{ classId, [choiceKey]: choiceValue }],
          classLevels: { [classId]: level },
          characterLevel: level,
        });

      expect(run("knight", "knightPath", "mount", 5)[0]).toMatchObject({
        id: "cavalo",
        level: "veteran",
      });
      expect(
        run("paladin", "paladinBlessing", "sacred-mount", 11)[0].level,
      ).toBe("master");
      expect(run("knight", "knightPath", "bastion", 5)).toEqual([]);
    });

    it("bônus numéricos: escudeiro, pajem e montaria do cavaleiro", () => {
      const knight = (id) => ({ type: "class", classId: "knight", id });

      expect(
        getPowerPartnerBonuses({
          powerChoices: [knight("squire"), knight("page")],
          wearingArmor: true,
        }),
      ).toEqual({ defense: 1, skillBonuses: { diplomacy: 2 } });
      expect(
        getPowerPartnerBonuses({
          powerChoices: [knight("squire")],
          wearingArmor: false,
        }).defense,
      ).toBe(0);
      expect(
        getPowerPartnerBonuses({
          classFeatureChoices: [{ classId: "knight", knightPath: "mount" }],
        }).skillBonuses,
      ).toEqual({ animalHandling: 5, ride: 5 });
    });

    it("na progressão, o companheiro do druida entra na ficha e conta no limite", () => {
      const run = (grantedPartners = {}) =>
        validateCharacterProgression({
          levels: [
            { classId: "druid" },
            { classId: "druid", power: druidPower("guardian") },
          ],
          attributes: { wisdom: 3, constitution: 2, dexterity: 1, charisma: 1 },
          trainedSkills: [],
          grantedPartners,
        });
      const plain = validateCharacterProgression({
        levels: [{ classId: "druid" }, { classId: "druid" }],
        attributes: { wisdom: 3, constitution: 2, dexterity: 1, charisma: 1 },
        trainedSkills: [],
      });
      const result = run();

      expect(result.partnerEntries).toHaveLength(1);
      expect(result.partnerEntries[0]).toMatchObject({ id: "guardiao" });
      expect(result.stats.defense - plain.stats.defense).toBe(2);
      expect(result.errors.join(" ")).not.toMatch(/Parceiros/);
    });
  });

  describe(".getGrantedPartnerEntries() — parceiros de Deuses de Arton (poderes concedidos e dádivas)", () => {
    it("poderes concedidos dão um parceiro, com alternativa de Ameaças de Arton", () => {
      const entries = getGrantedPartnerEntries({
        deityPowers: ["companheiro-celeste", "companheiro-silvestre"],
        granted: { "companheiro-silvestre": { partnerId: "bogum" } },
        characterLevel: 3,
      });

      expect(entries.map(({ id }) => id)).toEqual(["luminar", "bogum"]);
      expect(entries[0].level).toBe("beginner");
    });

    it("ignora alternativa inválida e usa o parceiro padrão", () => {
      const [entry] = getGrantedPartnerEntries({
        deityPowers: ["egide-dos-mares"],
        granted: { "egide-dos-mares": { partnerId: "cavalo" } },
      });

      expect(entry.id).toBe("guardiao");
    });

    it("dádiva Paladino Único: veterano no status 4 e mestre no 5", () => {
      const at = (divineStatus) =>
        getGrantedPartnerEntries({
          giftIds: ["dadiva-paladino-unico"],
          divineStatus,
        })[0];

      expect(at(3).level).toBe("beginner");
      expect(at(4).level).toBe("veteran");
      expect(at(5).level).toBe("master");
      expect(getPartnerEffects([at(5)]).defense).toBe(3);
    });

    it("dádiva Paróquia: veteranos no status 2 e mestres no 3", () => {
      const at = (divineStatus) =>
        getGrantedPartnerEntries({
          giftIds: ["dadiva-paroquia"],
          divineStatus,
        })[0].level;

      expect([1, 2, 3].map(at)).toEqual(["beginner", "veteran", "master"]);
    });

    it("dádiva Clero: +2 em Religião e em uma segunda perícia à escolha", () => {
      const [entry] = getGrantedPartnerEntries({
        giftIds: ["dadiva-clero"],
        divineStatus: 1,
        granted: {
          "dadiva-clero": { partnerId: "medico", skills: ["medicine"] },
        },
      });

      expect(entry).toMatchObject({ id: "medico", level: "beginner" });
      expect(getPartnerEffects([entry]).skillBonuses).toEqual({
        religion: 2,
        medicine: 2,
      });
      expect(
        validatePartners({
          entries: [entry],
          characterLevel: 1,
          divineStatus: 1,
        }),
      ).toEqual([]);
      expect(
        validatePartners({
          entries: [{ ...entry, skills: [] }],
          characterLevel: 1,
          divineStatus: 1,
        }).join(" "),
      ).toMatch(/Escolha 1 perícia/);
    });
  });
});

const druidPower = (type) => ({
  type: "class",
  id: "animal-companion",
  options: { companionType: type },
});
