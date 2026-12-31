import {
  calculateAttack,
  describeAttackDie,
  getAttackModes,
  multiplyDamage,
  parseCritical,
  type AttackInput,
} from "@/features/character-sheet/lib/rules/attacks.ts";
import { parseDiceFormula } from "@/features/character-sheet/lib/rules/dice.ts";
import { weapons } from "@/features/character-sheet/lib/rules/data/weapons.ts";

const weaponById = (id: string) => weapons.find((weapon) => weapon.id === id)!;
const attackWith = (weaponId: string, input: Partial<AttackInput> = {}) =>
  calculateAttack({
    weapon: weaponById(weaponId),
    mode: "melee",
    scores: { fight: 5, aim: 4 },
    attributes: { strength: 3, dexterity: 1 },
    ...input,
  });

describe("features/character-sheet/lib/rules/attacks.ts", () => {
  describe(".parseCritical()", () => {
    test("Com margem, multiplicador, os dois e nenhum", () => {
      expect(parseCritical("19")).toEqual({ threat: 19, multiplier: 2 });
      expect(parseCritical("x3")).toEqual({ threat: 20, multiplier: 3 });
      expect(parseCritical("19/x3")).toEqual({ threat: 19, multiplier: 3 });
      expect(parseCritical(null)).toEqual({ threat: 20, multiplier: 2 });
    });
  });

  describe(".calculateAttack()", () => {
    test("Espada longa: Luta no ataque e Força no dano", () => {
      expect(attackWith("longsword")).toMatchObject({
        attack: 5,
        damage: "1d8",
        damageBonus: 3,
        threat: 19,
        multiplier: 2,
      });
    });

    test("Arma adaptável com as duas mãos usa o dano maior", () => {
      expect(attackWith("bastard-sword").damage).toBe("1d10");
      expect(attackWith("bastard-sword", { twoHanded: true }).damage).toBe(
        "1d12",
      );
    });

    test("Arco usa Pontaria e soma Força ao dano só quando a arma permite", () => {
      expect(attackWith("shortbow", { mode: "ranged" })).toMatchObject({
        attack: 4,
        damageBonus: 0,
      });
      expect(attackWith("longbow", { mode: "ranged" }).damageBonus).toBe(3);
    });

    test("Sem proficiência, –5 no ataque", () => {
      expect(attackWith("longsword", { proficient: false }).attack).toBe(0);
    });

    test("Acuidade com Arma troca Força por Destreza só na arma leve", () => {
      const finesse = {
        powerIds: ["acuidade-com-arma"],
        attributes: { strength: 1, dexterity: 4 },
      };
      expect(attackWith("dagger", finesse)).toMatchObject({
        attack: 8,
        damageBonus: 4,
      });
      expect(attackWith("longsword", finesse)).toMatchObject({
        attack: 5,
        damageBonus: 1,
      });
    });

    test("Ataque Poderoso só vale corpo a corpo e para quem tem o poder", () => {
      const powerIds = ["ataque-poderoso"];
      expect(
        attackWith("longsword", { powerIds, active: ["ataque-poderoso"] }),
      ).toMatchObject({ attack: 3, damageBonus: 8 });
      expect(
        attackWith("longsword", { active: ["ataque-poderoso"] }).attack,
      ).toBe(5);
      expect(
        attackWith("shortbow", {
          mode: "ranged",
          powerIds,
          active: ["ataque-poderoso"],
        }).attack,
      ).toBe(4);
    });

    test("Habilidade de classe que vale sempre entra sozinha", () => {
      // Campeão: um passo de dano a mais.
      expect(attackWith("longsword", { powerIds: ["champion"] }).damage).toBe(
        "1d10",
      );
      expect(
        attackWith("longsword", {
          powerIds: ["estilo-de-uma-arma"],
          freeHand: true,
        }).attack,
      ).toBe(7);
    });

    test("Só oferece o que serve para a arma, com o custo", () => {
      const ids = (id: string, input: Partial<AttackInput>) =>
        attackWith(id, input).options.map((option) => option.id);

      expect(ids("longsword", {})).toContain("flanking");
      expect(ids("shortbow", { mode: "ranged" })).not.toContain("flanking");
      expect(
        attackWith("longsword", {
          powerIds: ["rage-2"],
          active: ["rage", "flanking"],
        }),
      ).toMatchObject({ attack: 9, damageBonus: 5 });
    });

    test("Ataque Especial de 17º nível: +20 num só ou +10 em cada", () => {
      const special = (...active: string[]) => {
        const { attack, damageBonus, options } = attackWith("longsword", {
          powerIds: ["special-attack-20"],
          active,
        });
        const mana = options
          .filter(({ id }) => active.includes(id))
          .reduce((total, option) => total + option.mana, 0);

        return [attack, damageBonus, mana];
      };

      expect(special()).toEqual([5, 3, 0]);
      expect(special("special-attack")).toEqual([25, 3, 5]);
      expect(special("special-attack", "special-damage")).toEqual([15, 13, 5]);
    });

    test("Ataque Especial com menos PM, e +4 em cada com os dois ligados", () => {
      const special = (specialAttackMana: number, ...active: string[]) => {
        const { options, maxSpecialAttackMana } = attackWith("longsword", {
          powerIds: ["special-attack-8"],
          specialAttackMana,
          active,
        });

        expect(maxSpecialAttackMana).toBe(2);
        return options
          .filter(({ id }) => id.startsWith("special-"))
          .map(({ effect, mana }) => [effect.attack ?? effect.damage, mana]);
      };

      expect(special(2, "special-attack")).toEqual([
        [8, 2],
        [8, 0],
      ]);
      expect(special(2, "special-attack", "special-damage")).toEqual([
        [4, 2],
        [4, 0],
      ]);
      expect(special(1, "special-damage")).toEqual([
        [4, 0],
        [4, 1],
      ]);
      expect(special(99, "special-attack")[0]).toEqual([8, 2]);
    });

    test("Vingador Sagrado custa 10 PM e corta o Golpe Divino pela metade", () => {
      const options = (...active: string[]) =>
        Object.fromEntries(
          attackWith("longsword", {
            powerIds: ["divine-strike-4d8", "holy-avenger"],
            active,
          }).options.map(({ id, mana, lasts }) => [id, [mana, lasts]]),
        );

      expect(options()).toMatchObject({
        "divine-strike": [5, false],
        "holy-avenger": [10, true],
      });
      expect(options("holy-avenger")["divine-strike"]).toEqual([2, false]);
    });

    test("Ataque Furtivo entra nos dados que o crítico não multiplica", () => {
      expect(
        attackWith("dagger", {
          powerIds: ["sneak-attack-3d6"],
          active: ["sneak-attack"],
        }).extraDamage,
      ).toBe("3d6");
    });

    test("Materiais e tamanho mudam o dano e a margem", () => {
      expect(attackWith("longsword", { materialId: "adamant" }).damage).toBe(
        "1d10",
      );
      expect(attackWith("longsword", { materialId: "mithral" }).threat).toBe(
        18,
      );
      expect(
        attackWith("longsword", { materialId: "red-matter" }).extraDamage,
      ).toBe("1d6");
      expect(attackWith("greatsword", { size: "large" }).damage).toBe("3d6");
      expect(attackWith("longsword", { size: "tiny" }).damage).toBe("1d6");
    });

    test("Todas as armas do catálogo dão uma fórmula que se pode rolar", () => {
      for (const weapon of weapons) {
        for (const mode of getAttackModes(weapon)) {
          const result = attackWith(weapon.id, { mode });

          expect(Number.isFinite(result.attack + result.threat)).toBe(true);
          expect(
            !result.damage ||
              Boolean(
                parseDiceFormula(
                  multiplyDamage(result.damage, result.multiplier),
                ),
              ),
          ).toBe(true);
        }
      }
    });
  });

  describe(".multiplyDamage()", () => {
    test("Multiplica a quantidade de dados", () => {
      expect(multiplyDamage("1d8", 2)).toBe("2d8");
      expect(multiplyDamage("2d6", 3)).toBe("6d6");
    });
  });

  describe(".describeAttackDie()", () => {
    test("Com 1, dentro e fora da margem de ameaça", () => {
      expect(describeAttackDie(1, 19)).toBe("miss");
      expect(describeAttackDie(18, 19)).toBeNull();
      expect(describeAttackDie(19, 19)).toBe("critical");
    });
  });
});
