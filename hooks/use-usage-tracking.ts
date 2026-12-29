import { useEffect } from "react";

import { trackUsage } from "@/lib/client/usage.js";

/** Anota o uso de uma ferramenta ou aplicação (sem dados pessoais). */
function useUsageTracking(kind, slug, { enabled = true } = {}) {
  useEffect(() => {
    if (enabled) {
      trackUsage(kind, slug);
    }
  }, [enabled, kind, slug]);
}

export default useUsageTracking;
