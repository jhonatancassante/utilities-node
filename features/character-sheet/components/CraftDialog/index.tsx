"use client";

import { useState } from "react";
import { DicesIcon } from "lucide-react";

import SearchField from "@/components/SearchField";
import SelectField from "@/components/SelectField";
import { Button } from "@/components/ui/button";
import FactList from "@/features/character-sheet/components/FactList";
import GuideDialog from "@/features/character-sheet/components/GuideDialog";
import ManualAdjustments from "@/features/character-sheet/components/ManualAdjustments";
import NumberField from "@/features/character-sheet/components/NumberField";
import RollResult from "@/features/character-sheet/components/RollResult";
import {
  craftableItems,
  getCraftToolBonus,
  getItemCraft,
  getCraftMaterials,
  getMaximumImprovements,
  planCrafting,
} from "@/features/character-sheet/lib/crafting.ts";
import { signed } from "@/features/character-sheet/lib/labels.ts";
import { craftMatches } from "@/features/character-sheet/lib/rules/craft.ts";
import { rollDie } from "@/features/character-sheet/lib/rules/dice.ts";
import type { TableContext } from "@/features/character-sheet/lib/table-tools.ts";
import { normalizeSearchText } from "@/lib/shared/search-text.ts";

const money = (value: number) => `T$ ${value.toLocaleString("pt-BR")}`;

export type CraftSkill = {
  id: string;
  name: string;
  score: number | null | undefined;
};

// Preço, matéria-prima, CD e tempo para fabricar um item, e o teste de Ofício.
function CraftDialog({
  context,
  skills,
  onClose,
}: {
  context: TableContext;
  skills: readonly CraftSkill[];
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [itemKey, setItemKey] = useState(craftableItems[0]!.key);
  const [improvements, setImprovements] = useState(0);
  const [materialId, setMaterialId] = useState("");
  const [skillId, setSkillId] = useState("");
  const [bonus, setBonus] = useState("");
  const [die, setDie] = useState<number | null>(null);
  const matches = craftableItems.filter(({ name }) =>
    normalizeSearchText(name).includes(normalizeSearchText(query)),
  );
  // Sem resultado na busca, continua valendo o último item escolhido.
  const item =
    matches.find(({ key }) => key === itemKey) ??
    matches[0] ??
    craftableItems.find(({ key }) => key === itemKey)!;
  const maximum = item.consumable
    ? 0
    : getMaximumImprovements(context.features);
  const count = Math.min(improvements, maximum);
  const materials = count > 0 ? getCraftMaterials(item) : [];
  const material = materials.find(({ id }) => id === materialId);
  const plan = planCrafting(item, {
    improvements: count,
    materialId: material?.id,
  });
  // O Ofício certo do item já vem escolhido, se o personagem o tem.
  const itemCraft = getItemCraft(item);
  const matching = skills.find(({ name }) => craftMatches(name, itemCraft.id));
  const skill =
    skills.find(({ id }) => id === skillId) ?? matching ?? skills[0];
  const parts = [
    { label: skill?.name ?? "Ofício", value: skill?.score || 0 },
    {
      label: context.hasCraftTools
        ? "Instrumentos de ofício"
        : "Sem instrumentos de ofício",
      value: getCraftToolBonus({
        hasTools: context.hasCraftTools,
        ingenious: context.abilities.includes("ingenious"),
      }),
    },
    { label: "Ajuste", value: Math.trunc(Number(bonus)) || 0 },
  ];
  const skillBonus = parts.reduce((sum, { value }) => sum + value, 0);
  const total = (die ?? 0) + skillBonus;
  const success = die === 20 || (die !== 1 && total >= plan.difficultyClass);

  return (
    <GuideDialog
      title="Fabricar item"
      regionLabel="Fabricação"
      onClose={onClose}
      footer={
        <div className="flex flex-col items-start gap-3">
          <div role="status" className="w-full empty:hidden">
            {die !== null && skill && (
              <RollResult
                label={`Teste de ${skill.name} contra CD ${plan.difficultyClass}`}
                total={total}
                dice={[die]}
                parts={parts}
                note={success ? "Passou: item fabricado!" : "Falhou."}
              />
            )}
          </div>
          <Button
            disabled={skill?.score == null}
            onClick={() => setDie(rollDie(20))}
          >
            <DicesIcon />
            Rolar {skill?.name ?? "Ofício"}
          </Button>
        </div>
      }
    >
      {skill?.score == null && (
        <p>Só quem é treinado em Ofício pode fabricar itens.</p>
      )}
      <SearchField
        label="Buscar item"
        value={query}
        onChange={(text) => {
          setQuery(text);
          setSkillId("");
          setDie(null);
        }}
        placeholder="Digite o nome"
      />
      {matches.length === 0 && (
        <p className="text-muted-foreground" role="status">
          Nenhum item encontrado.
        </p>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <SelectField
          label="Item"
          value={item.key}
          onChange={(event) => {
            setItemKey(event.target.value);
            setSkillId("");
            setDie(null);
          }}
        >
          {(matches.length ? matches : [item]).map(({ key, name }) => (
            <option key={key} value={key}>
              {name}
            </option>
          ))}
        </SelectField>
        {skills.length > 1 && (
          <SelectField
            label="Perícia"
            value={skill?.id}
            onChange={(event) => {
              setSkillId(event.target.value);
              setDie(null);
            }}
          >
            {skills.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </SelectField>
        )}
        {maximum > 0 && (
          <SelectField
            label="Melhorias"
            value={count}
            onChange={(event) => {
              setImprovements(Number(event.target.value));
              setDie(null);
            }}
          >
            {Array.from({ length: maximum + 1 }, (_, value) => (
              <option key={value} value={value}>
                {value || "Nenhuma"}
              </option>
            ))}
          </SelectField>
        )}
        {materials.length > 0 && (
          <SelectField
            label="Material especial (conta como melhoria)"
            value={material?.id ?? ""}
            onChange={(event) => {
              setMaterialId(event.target.value);
              setDie(null);
            }}
          >
            <option value="">Nenhum</option>
            {materials.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </SelectField>
        )}
      </div>
      <FactList
        facts={[
          ["Preço do item", money(plan.price)],
          ["Matéria-prima (um terço)", money(plan.craftingCost)],
          ["CD do teste", String(plan.difficultyClass)],
          ["Tempo de trabalho", plan.time],
          ...(skill?.score == null
            ? []
            : [[skill.name, signed(skillBonus)] as const]),
        ]}
      />
      {skill?.score != null && !matching && (
        <p>Pelo livro, este item pede Ofício ({itemCraft.name}).</p>
      )}
      <ManualAdjustments>
        <NumberField
          label="Bônus ou penalidade"
          value={bonus}
          placeholder="0"
          onChange={(event) => setBonus(event.target.value)}
        />
      </ManualAdjustments>
      <p className="text-xs text-muted-foreground">
        O preço de materiais raros sem valor no livro fica com o mestre.
        {maximum === 0 &&
          " Itens superiores exigem a habilidade Fabricar Item Superior, do inventor."}
      </p>
    </GuideDialog>
  );
}

export default CraftDialog;
