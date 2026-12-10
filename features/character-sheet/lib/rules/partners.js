import { PARTNER_LEVELS, partners as partnerCatalog } from "./data/partners.js";
import { skills } from "./data/skills.js";

// Limite de parceiros (Tormenta20, p. 261): iniciantes (até o 4º nível) têm
// um, veteranos e campeões (5º ao 16º) até dois e lendas (17º em diante) até
// três. Montarias e grupos de capangas contam como parceiros.
export function getPartnerLimit(characterLevel = 1) {
  if (characterLevel >= 17) {
    return 3;
  }

  return characterLevel >= 5 ? 2 : 1;
}

export function isMountPartner(partnerId) {
  return partnerCatalog[partnerId]?.kind === "mount";
}

// Perícias que o parceiro escolhe (Ajudante): quantas e quanto cada uma dá.
export function getPartnerSkillChoice(partnerId, level) {
  const choice = partnerCatalog[partnerId]?.skillChoices;

  return choice?.[level]
    ? { ...choice[level], excludedSkills: choice.excludedSkills || [] }
    : null;
}

// Soma os bônus que mudam números da ficha. Os níveis do parceiro já trazem
// o valor acumulado em `effects`; montarias só valem enquanto montado.
export function getPartnerEffects(entries = []) {
  const total = { defense: 0, savingThrows: 0, skillBonuses: {} };

  for (const entry of Array.isArray(entries) ? entries : []) {
    const partner = partnerCatalog[entry?.id];

    if (!partner || !PARTNER_LEVELS.includes(entry.level)) {
      continue;
    }
    if (partner.kind === "mount" && !entry.mounted) {
      continue;
    }

    const effect = partner.effects?.[entry.level];

    total.defense += effect?.defense || 0;
    total.savingThrows += effect?.savingThrows || 0;
    for (const [skillId, bonus] of Object.entries(effect?.skills || {})) {
      total.skillBonuses[skillId] = (total.skillBonuses[skillId] || 0) + bonus;
    }

    const choice = getPartnerSkillChoice(entry.id, entry.level);

    for (const skillId of choice ? entry.skills || [] : []) {
      total.skillBonuses[skillId] =
        (total.skillBonuses[skillId] || 0) + choice.bonus;
    }
  }

  return total;
}

// Valida a lista de parceiros do personagem. Os erros citam "parceiro" ou
// "montaria" para cair na etapa certa do assistente.
export function validatePartners({
  partners: entries = [],
  characterLevel = 1,
  divineStatus = 0,
  deityId = null,
  classIds = [],
} = {}) {
  const errors = [];

  if (!Array.isArray(entries)) {
    return ["A lista de parceiros é inválida."];
  }

  const limit = getPartnerLimit(characterLevel);
  const counted = entries.filter((entry) => !entry?.outsideLimit);

  if (counted.length > limit) {
    errors.push(
      `Parceiros: o limite é ${limit} (nível ${characterLevel}); montarias e grupos de capangas contam como parceiros. Marque "fora do limite" só para parceiros que uma habilidade diga que não contam.`,
    );
  }

  entries.forEach((entry, index) => {
    const partner = partnerCatalog[entry?.id];
    const label = partner?.name || `parceiro ${index + 1}`;

    if (!partner) {
      errors.push(`Escolha um parceiro válido (${label}).`);
      return;
    }
    if (!PARTNER_LEVELS.includes(entry.level)) {
      errors.push(`Escolha o poder do parceiro ${label}.`);
    }

    const requirement = partner.requirement;

    if (requirement?.deity && deityId !== requirement.deity) {
      errors.push(`O parceiro ${label} exige: ${partner.requirementText}`);
    }
    if (requirement?.classId && !classIds.includes(requirement.classId)) {
      errors.push(`O parceiro ${label} exige: ${partner.requirementText}`);
    }
    if (requirement?.divineStatus && !divineStatus) {
      errors.push(`O parceiro ${label} exige: ${partner.requirementText}`);
    }

    const choice = getPartnerSkillChoice(entry.id, entry.level);
    const chosen = Array.isArray(entry.skills) ? entry.skills : [];

    if (choice) {
      const valid = chosen.every(
        (skillId) =>
          Object.hasOwn(skills, skillId) &&
          !choice.excludedSkills.includes(skillId),
      );

      if (!valid || new Set(chosen).size !== chosen.length) {
        errors.push(
          `Escolha perícias válidas e diferentes para o parceiro ${label}.`,
        );
      } else if (chosen.length !== choice.count) {
        errors.push(
          `Escolha ${choice.count} perícia(s) para o parceiro ${label}.`,
        );
      }
    } else if (chosen.length) {
      errors.push(`O parceiro ${label} não escolhe perícias.`);
    }
  });

  return errors;
}
