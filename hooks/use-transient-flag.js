// hooks/use-transient-flag.js
// Sinalizador que volta sozinho para `false` depois de `duration` ms.
// Usado para mensagens como "Copiado!".
import { useEffect, useState } from "react";

function useTransientFlag(duration = 2000) {
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    if (!isActive) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => setIsActive(false), duration);
    return () => window.clearTimeout(timeoutId);
  }, [isActive, duration]);

  return [isActive, setIsActive];
}

export default useTransientFlag;
