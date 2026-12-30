import { Children, isValidElement, type ReactNode } from "react";
import { jest } from "@jest/globals";

import ConfirmDialog from "@/components/ConfirmDialog";
import { AlertDialogAction } from "@/components/ui/alert-dialog";

type Props = { children?: ReactNode; onClick?: () => void };

function findConfirmButton(node: ReactNode): Props | undefined {
  for (const element of Children.toArray(node)) {
    if (isValidElement<Props>(element)) {
      const button =
        element.type === AlertDialogAction
          ? element.props
          : findConfirmButton(element.props.children);
      if (button) {
        return button;
      }
    }
  }
}

function clickConfirm(open: boolean) {
  const onConfirm = jest.fn();
  const dialog = ConfirmDialog({
    open,
    onOpenChange: () => {},
    title: "Excluir?",
    children: "Não é possível desfazer.",
    confirmLabel: "Excluir",
    onConfirm,
  });
  findConfirmButton(dialog)!.onClick!();
  return onConfirm;
}

describe("components/ConfirmDialog", () => {
  test("Com a janela aberta, confirma", () => {
    expect(clickConfirm(true)).toHaveBeenCalledTimes(1);
  });

  test("Com a janela já fechando, ignora o segundo clique", () => {
    expect(clickConfirm(false)).not.toHaveBeenCalled();
  });
});
