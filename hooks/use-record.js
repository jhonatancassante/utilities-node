// hooks/use-record.js
// Carrega um registro administrativo por id (`GET <endpoint>/<id>`) e ignora
// a resposta se o componente for desmontado ou o id mudar durante a requisição.
// `onLoad(data)` e `onError(error)` rodam apenas enquanto a requisição ainda vale.
import { useEffect, useRef, useState } from "react";

import requestAPI from "@/lib/client/api.js";

function useRecord({ endpoint, recordId, enabled, onLoad, onError }) {
  const [record, setRecord] = useState(null);
  const [isLoadingRecord, setIsLoadingRecord] = useState(Boolean(recordId));
  const handlers = useRef({ onLoad, onError });

  useEffect(() => {
    handlers.current = { onLoad, onError };
  });

  useEffect(() => {
    if (!recordId || !enabled) {
      return undefined;
    }

    let active = true;
    requestAPI(`${endpoint}/${encodeURIComponent(recordId)}`)
      .then((data) => {
        if (active) {
          setRecord(data);
          handlers.current.onLoad?.(data);
        }
      })
      .catch((requestError) => {
        if (active) {
          handlers.current.onError?.(requestError);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoadingRecord(false);
        }
      });

    return () => {
      active = false;
    };
  }, [endpoint, recordId, enabled]);

  return { record, isLoadingRecord };
}

export default useRecord;
