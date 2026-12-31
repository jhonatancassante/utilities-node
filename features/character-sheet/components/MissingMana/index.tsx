import { Alert, AlertDescription } from "@/components/ui/alert";

// Aviso de que o personagem não tem PM para pagar `cost`.
function MissingMana({ cost, available }: { cost: number; available: number }) {
  return (
    <Alert variant="destructive" role="alert">
      <AlertDescription>
        Faltam {cost - available} PM: custa {cost} e você tem {available}.
      </AlertDescription>
    </Alert>
  );
}

export default MissingMana;
