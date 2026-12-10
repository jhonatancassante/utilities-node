import PowerChoiceList from "@/features/character-sheet/components/PowerChoiceList";
import {
  MAX_ENCHANTMENT_SLOTS,
  countEnchantmentSlots,
  getEnchantment,
  getEnchantmentCost,
  getEnchantmentOptions,
  validateEnchantments,
} from "@/features/character-sheet/lib/rules/enchantments.js";

import styles from "./index.module.css";

function formatPrice(value) {
  return `T$ ${value.toLocaleString("pt-BR")}`;
}

function toOption(enchantment) {
  return {
    id: enchantment.id,
    name: enchantment.counts
      ? `${enchantment.name} (conta como dois encantos)`
      : enchantment.name,
    source: enchantment.source,
  };
}

// Encantos de uma arma, armadura, escudo ou item geral. Cada encanto escolhido
// vira um campo; sobra um campo vazio enquanto houver espaço (máximo 3).
function EnchantmentPicker({ kind, selectedIds = [], itemName, onChange }) {
  const options = getEnchantmentOptions(kind).map(toOption);
  const slots = countEnchantmentSlots(selectedIds);
  const cost = getEnchantmentCost(selectedIds);
  const errors = validateEnchantments({
    ids: selectedIds,
    kind,
    label: itemName,
  });

  function replaceAt(index, value) {
    const next = [...selectedIds];

    if (value) {
      next[index] = value;
    } else {
      next.splice(index, 1);
    }
    onChange(next);
  }

  return (
    <div className={styles.picker}>
      {selectedIds.map((id, index) => (
        <PowerChoiceList
          key={`${id}:${index}`}
          name={`Encanto ${index + 1} de ${itemName}`}
          compact
          emptyLabel="Remover encanto"
          options={options}
          selected={id}
          onChange={(value) => replaceAt(index, value)}
        />
      ))}
      {slots < MAX_ENCHANTMENT_SLOTS && (
        <PowerChoiceList
          name={`Adicionar encanto a ${itemName}`}
          compact
          emptyLabel="Adicionar encanto…"
          options={options.filter(
            ({ id }) =>
              !selectedIds.includes(id) &&
              slots + (getEnchantment(id)?.counts || 1) <=
                MAX_ENCHANTMENT_SLOTS,
          )}
          selected=""
          onChange={(value) => value && onChange([...selectedIds, value])}
        />
      )}
      {selectedIds.length > 0 && (
        <small className={styles.summary}>
          Item mágico {cost.tier} ({slots}/{MAX_ENCHANTMENT_SLOTS} encantos): +{" "}
          {formatPrice(cost.price)} no preço e +{cost.craftDifficulty} na CD de
          fabricação.
        </small>
      )}
      {selectedIds.map((id) => (
        <small key={id} className={styles.description}>
          <strong>{getEnchantment(id)?.name}.</strong>{" "}
          {getEnchantment(id)?.description}
        </small>
      ))}
      {errors.map((error) => (
        <small key={error} className={styles.error} role="alert">
          {error}
        </small>
      ))}
    </div>
  );
}

export default EnchantmentPicker;
