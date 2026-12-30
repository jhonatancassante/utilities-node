// Etapas dos processos de conta que passam por mais de uma tela (ver `Stepper`).
// `current`: posição da etapa atual, a partir de 0. Depois da última, tudo concluído.
function getStepper(label: string, steps: string[], current: number) {
  return {
    label,
    steps: steps.map((step, index) => ({
      id: step,
      label: step,
      done: index < current,
    })),
    currentId: steps[current] ?? "",
  };
}

export function getSignupStepper(current: number) {
  return getStepper(
    "Etapas do cadastro",
    ["Seus dados", "Abrir o link", "Conta ativa"],
    current,
  );
}

export function getRecoverStepper(current: number) {
  return getStepper(
    "Etapas da recuperação de senha",
    ["Seu e-mail", "Abrir o link", "Nova senha"],
    current,
  );
}
