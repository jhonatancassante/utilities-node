import { Skeleton } from "@/components/ui/skeleton";

// O desenho da página enquanto os dados não chegam. `label` é lido em voz alta.
function PageSkeleton({ label }: { label: string }) {
  return (
    <div
      role="status"
      // Só aparece se demorar, para não piscar em quem abre a tela na hora.
      className="flex animate-in flex-col items-center gap-4 delay-200 duration-200 fill-mode-backwards fade-in"
    >
      <span className="sr-only">{label}</span>
      <Skeleton className="size-16 rounded-full" />
      <Skeleton className="h-8 w-3/5" />
      <Skeleton className="h-4 w-4/5" />
      <Skeleton className="mt-4 h-9 w-full" />
      <Skeleton className="h-9 w-full" />
      <Skeleton className="h-9 w-full" />
    </div>
  );
}

export default PageSkeleton;
