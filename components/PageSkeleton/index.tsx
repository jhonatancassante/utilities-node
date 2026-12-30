import { Skeleton } from "@/components/ui/skeleton";

// O desenho da página enquanto os dados não chegam. `label` é lido em voz alta.
function PageSkeleton({ label }: { label: string }) {
  return (
    <div role="status" className="flex flex-col items-center gap-4">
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
