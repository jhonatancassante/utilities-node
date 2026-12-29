import {
  Children,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";

// Elementos de um componente no que outro devolveu: sem navegador, é por eles
// que o teste lê as propriedades e aperta os botões.
export function findElements<Props>(
  node: ReactNode,
  type: (props: Props) => ReactNode,
): ReactElement<Props>[] {
  return Children.toArray(node).flatMap((child) => {
    if (!isValidElement<{ children?: ReactNode }>(child)) {
      return [];
    }

    return [
      ...(child.type === type ? [child as ReactElement<Props>] : []),
      ...findElements(child.props.children, type),
    ];
  });
}
