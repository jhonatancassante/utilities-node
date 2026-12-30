import { CheckIcon, GraduationCapIcon, ShieldIcon } from "lucide-react";

const ENTRIES = [
  { icon: CheckIcon, label: "Treinada", className: "size-3.5 text-success" },
  {
    icon: GraduationCapIcon,
    label: "Exige treinamento",
    className: "size-3.5",
  },
  {
    icon: ShieldIcon,
    label: "Sofre penalidade de armadura",
    className: "size-3.5",
  },
];

// O que cada ícone da lista de perícias quer dizer.
function SkillLegend() {
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
      {ENTRIES.map(({ icon: Icon, label, className }) => (
        <span key={label} className="inline-flex items-center gap-1">
          <Icon className={className} />
          {label}
        </span>
      ))}
    </p>
  );
}

export default SkillLegend;
