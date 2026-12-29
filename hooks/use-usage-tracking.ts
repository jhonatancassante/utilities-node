import { useEffect } from "react";

import { trackUsage } from "@/lib/client/usage.ts";

// Anota o uso de uma ferramenta ou aplicação (sem dados pessoais).
function useUsageTracking(
  kind: Parameters<typeof trackUsage>[0],
  slug: string,
  { enabled = true }: { enabled?: boolean } = {},
) {
  useEffect(() => {
    if (enabled) {
      trackUsage(kind, slug);
    }
  }, [enabled, kind, slug]);
}

export default useUsageTracking;
