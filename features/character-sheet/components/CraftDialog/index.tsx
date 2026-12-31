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
  getCraftQuantity,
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
  const [secondMaterialId, setSecondMaterialId] = useState("");
  const [units, setUnits] = useState(1);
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
  // Entre as habilidades vai a origem, que também muda a fabricação.
  const { abilities } = context.rest;
  const superior = getSuperiorCrafting(item, abilities);
  const secondMaterials =
    superior.genius && material
      ? materials.filter((other) => other !== material)
      : [];
  const secondMaterial = secondMaterials.find(
    ({ id }) => id === secondMaterialId,
  );
  // Cada material especial conta como melhoria.
  const materialIds = [material, secondMaterial].flatMap((entry) =>
    entry ? [entry.id] : [],
  );
  const maximumOthers = (superior.genius ? 5 : 4) - materialIds.length;
  const others = isImprovable(item) ? Math.min(improvements, maximumOthers) : 0;
  const count = others + materialIds.length;
  const canCraft = count <= superior.maximum;
  const batch = getCraftQuantity(item, abilities);
  const quantity = Math.min(units, batch.maximum);
  const plan = planCrafting(item, {
    ...superior,
    improvements: count,
    materialIds,
    paidUnits: batch.paysOnce ? 1 : quantity,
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
    {
      label: `${quantity} unidades de uma vez`,
      value: quantity > batch.withoutPenalty ? -5 : 0,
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
                note={
                  !success
                    ? "Falhou."
                    : quantity > 1
                      ? `Passou: ${quantity} unidades fabricadas!`
                      : "Passou: item fabricado!"
                }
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
        {secondMaterials.length > 0 && (
          <SelectField
            label="Segundo material especial"
            value={secondMaterial?.id ?? ""}
            onChange={(event) => {
              setSecondMaterialId(event.target.value);
              setDie(null);
            }}
          >
            <option value="">Nenhum</option>
            {secondMaterials.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </SelectField>
        )}
        {batch.maximum > 1 && (
          <SelectField
            label="Quantidade"
            value={quantity}
            onChange={(event) => {
              setUnits(Number(event.target.value));
              setDie(null);
            }}
          >
            {Array.from({ length: batch.maximum }, (_, index) => (
              <option key={index} value={index + 1}>
                {index + 1}
                {index + 1 > batch.withoutPenalty && " (-5 no teste)"}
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
            {Array.from({ length: maximumOthers + 1 }, (_, value) => (
              <option key={value} value={value}>
                {value || "Nenhuma"}
              </option>
            ))}
          </SelectField>
        )}
      </div>
      <FactList
        facts={[
          [
            quantity > 1 ? "Preço de cada um" : "Preço do item",
            money(plan.price),
          ],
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
      {superior.genius && count > 1 && (
        <p>Uma das melhorias já está de graça, pelo Gênio Inovador.</p>
      )}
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
