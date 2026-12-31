"use client";

import { useState } from "react";
import { DicesIcon } from "lucide-react";

import SearchField from "@/components/SearchField";
import SelectField from "@/components/SelectField";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import FactList from "@/features/character-sheet/components/FactList";
import GuideDialog from "@/features/character-sheet/components/GuideDialog";
import ManualAdjustments from "@/features/character-sheet/components/ManualAdjustments";
import NumberField from "@/features/character-sheet/components/NumberField";
import RollResult from "@/features/character-sheet/components/RollResult";
import {
  getCraftMaterials,
  getCraftToolBonus,
  getSuperiorCrafting,
  isImprovable,
  planCrafting,
  type getCraftableItems,
} from "@/features/character-sheet/lib/crafting.ts";
import { signed } from "@/features/character-sheet/lib/labels.ts";
import { rollDie } from "@/features/character-sheet/lib/rules/dice.ts";
import type { TableContext } from "@/features/character-sheet/lib/table-tools.ts";
import { normalizeSearchText } from "@/lib/shared/search-text.ts";

const money = (value: number) => `T$ ${value.toLocaleString("pt-BR")}`;

// Preço, matéria-prima, CD e tempo para fabricar um item, e o teste de Ofício.
function CraftDialog({
  context,
  items,
  onClose,
}: {
  context: TableContext;
  // O que o personagem fabrica; nunca vazia.
  items: ReturnType<typeof getCraftableItems>;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [itemKey, setItemKey] = useState(items[0]!.key);
  const [improvements, setImprovements] = useState(0);
  const [materialId, setMaterialId] = useState("");
  const [bonus, setBonus] = useState("");
  const [die, setDie] = useState<number | null>(null);
  const matches = items.filter(({ name }) =>
    normalizeSearchText(name).includes(normalizeSearchText(query)),
  );
  // Sem resultado na busca, continua valendo o último item escolhido.
  const item =
    matches.find(({ key }) => key === itemKey) ??
    matches[0] ??
    items.find(({ key }) => key === itemKey)!;
  const { skill } = item;
  const materials = getCraftMaterials(item);
  const material = materials.find(({ id }) => id === materialId);
  // O material especial conta como melhoria, e o limite é de quatro.
  const materialCount = material ? 1 : 0;
  const others = isImprovable(item)
    ? Math.min(improvements, 4 - materialCount)
    : 0;
  const count = others + materialCount;
  // Entre as habilidades vai a origem, que também pode ensinar a fazer melhorias.
  const superior = getSuperiorCrafting(item, context.rest.abilities);
  const canCraft = count <= superior.maximum;
  const plan = planCrafting(item, {
    ...superior,
    improvements: count,
    materialId: material?.id,
  });
  const toolBonus = getCraftToolBonus({
    hasTools: context.hasCraftTools,
    ingenious: context.abilities.includes("ingenious"),
  });
  const parts = [
    { label: skill.name, value: skill.score || 0 },
    {
      label: context.hasCraftTools
        ? "Instrumentos de ofício"
        : "Sem instrumentos de ofício",
      value: toolBonus,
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
            {die !== null && (
              <RollResult
                label={`Teste de ${skill.name} contra CD ${plan.difficultyClass}`}
                total={total}
                dice={[die]}
                parts={parts}
                note={success ? "Passou: item fabricado!" : "Falhou."}
              />
            )}
          </div>
          <Button disabled={!canCraft} onClick={() => setDie(rollDie(20))}>
            <DicesIcon />
            Rolar {skill.name}
          </Button>
        </div>
      }
    >
      <SearchField
        label="Buscar item"
        value={query}
        onChange={(text) => {
          setQuery(text);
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
            setDie(null);
          }}
        >
          {(matches.length ? matches : [item]).map(({ key, name }) => (
            <option key={key} value={key}>
              {name}
            </option>
          ))}
        </SelectField>
        {materials.length > 0 && (
          <SelectField
            label="Material especial"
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
        {isImprovable(item) && (
          <SelectField
            label={material ? "Outras melhorias" : "Melhorias"}
            value={others}
            onChange={(event) => {
              setImprovements(Number(event.target.value));
              setDie(null);
            }}
          >
            {Array.from({ length: 5 - materialCount }, (_, value) => (
              <option key={value} value={value}>
                {value || "Nenhuma"}
              </option>
            ))}
          </SelectField>
        )}
      </div>
      <FactList
        facts={[
          ["Preço do item", money(plan.price)],
          [
            superior.cheaper ? "Matéria-prima" : "Matéria-prima (um terço)",
            money(plan.craftingCost),
          ],
          ["CD do teste", String(plan.difficultyClass)],
          ["Tempo de trabalho", plan.time],
          [
            toolBonus < 0
              ? `${skill.name}, com ${signed(toolBonus)} por falta de instrumentos`
              : skill.name,
            signed(skillBonus),
          ],
        ]}
      />
      {!canCraft && (
        <Alert role="status">
          <AlertDescription>
            {superior.maximum === 0
              ? "Pelo livro, melhorias e materiais especiais só são feitos por quem tem Fabricar Item Superior, do inventor, ou uma habilidade parecida (p. 166). Para este personagem, os valores acima servem para encomendar o item."
              : `Este personagem faz este item com até ${superior.maximum} ${superior.maximum === 1 ? "melhoria" : "melhorias"}, contando o material especial.`}
          </AlertDescription>
        </Alert>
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
      </p>
    </GuideDialog>
  );
}

export default CraftDialog;
