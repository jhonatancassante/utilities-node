// Lista de rótulo e valor, um por linha.
function FactList({
  facts,
}: {
  facts: readonly (readonly [label: string, value: string])[];
}) {
  return (
    <dl className="divide-y">
      {facts.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-3 py-2">
          <dt>{label}</dt>
          <dd className="text-right font-semibold tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default FactList;
