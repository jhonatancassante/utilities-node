import { jest } from "@jest/globals";
import type { ReactNode } from "react";

const passThrough = ({ children }: { children?: ReactNode }) => children;

// O diálogo é um portal, que o React não desenha em texto: aqui ele vira só o seu
// conteúdo. Importe este arquivo antes de carregar a tela com `await import`.
jest.unstable_mockModule("components/ui/dialog", () => ({
  Dialog: passThrough,
  DialogContent: passThrough,
  DialogDescription: passThrough,
  DialogFooter: passThrough,
  DialogHeader: passThrough,
  DialogTitle: passThrough,
}));
