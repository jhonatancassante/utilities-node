// Só o último pedido vale. Cada chamada descarta os pedidos anteriores e devolve
// a função que diz se este ainda é o último.
import { useRef } from "react";

function useLatestRequest() {
  const lastRequest = useRef(0);

  return () => {
    lastRequest.current += 1;
    const request = lastRequest.current;
    return () => lastRequest.current === request;
  };
}

export default useLatestRequest;
