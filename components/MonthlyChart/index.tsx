"use client";

import { Bar, BarChart, CartesianGrid, LabelList, XAxis } from "recharts";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

// Gráfico de colunas, um mês por coluna, com o atual em destaque. `label`: o que
// cada coluna conta.
function MonthlyChart({
  title,
  label,
  items,
}: {
  title: string;
  label: string;
  items: { key: string; label: string; value: number; highlight: boolean }[];
}) {
  // No celular, 12 meses lado a lado se atropelam: os números ficam em pé, e os nomes,
  // inclinados.
  const isCrowded = items.length > 6;

  return (
    <ChartContainer
      config={{ value: { label, color: "var(--primary)" } }}
      className="aspect-auto h-55 w-full"
      role="img"
      aria-label={`${title}: ${items.map((item) => `${item.label} ${item.value}`).join(", ")}`}
    >
      <BarChart
        data={items.map((item) => ({
          ...item,
          fillOpacity: item.highlight ? 1 : 0.45,
        }))}
        margin={isCrowded ? { top: 48, left: 20 } : { top: 20 }}
        accessibilityLayer={false}
      >
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="label"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          interval={0}
          {...(isCrowded && { angle: -45, textAnchor: "end", height: 52 })}
        />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Bar
          dataKey="value"
          fill="var(--color-value)"
          radius={4}
          minPointSize={2}
        >
          <LabelList
            dataKey="value"
            position="top"
            fill="var(--foreground)"
            className={
              isCrowded
                ? "max-sm:origin-left max-sm:translate-x-1/2 max-sm:-rotate-90 max-sm:transform-fill"
                : undefined
            }
          />
        </Bar>
      </BarChart>
    </ChartContainer>
  );
}

export default MonthlyChart;
