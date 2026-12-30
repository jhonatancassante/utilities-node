import { CircleAlert, House } from "lucide-react";

import AuthCard, {
  AuthActions,
  AuthHint,
  AuthLink,
  AuthMessage,
} from "@/components/AuthCard";

export const metadata = {
  title: "Página não encontrada",
  description: "O endereço aberto não existe.",
};

function NotFoundPage() {
  // O endereço aberto não é uma página: não há caminho para mostrar.
  return (
    <AuthCard
      icon={CircleAlert}
      title="Página não encontrada"
      showBreadcrumb={false}
    >
      <AuthMessage>
        <p>O endereço que você abriu não existe ou mudou de lugar.</p>
        <AuthHint>
          Confira se o link está completo ou volte para o início.
        </AuthHint>
      </AuthMessage>
      <AuthActions>
        <AuthLink href="/">
          <House />
          Voltar para o início
        </AuthLink>
      </AuthActions>
    </AuthCard>
  );
}

export default NotFoundPage;
