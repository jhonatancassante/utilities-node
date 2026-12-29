// Sinalizador que volta sozinho para `false` depois de dois segundos.
// Usado para mensagens como "Copiado!".
import { useEffect, useState } from "react";

const DURATION_IN_MILLISECONDS = 2 * 1000; // 2 segundos

function useTransientFlag() {
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    if (!isActive) {
      return undefined;
    }

    const timeoutId = window.setTimeout(
      () => setIsActive(false),
      DURATION_IN_MILLISECONDS,
    );
    return () => window.clearTimeout(timeoutId);
  }, [isActive]);

  return [isActive, setIsActive] as const;
}

export default useTransientFlag;
