import { useState } from "react";

import Button from "@/components/Button";
import Modal from "@/components/Modal";
import StatusMessage from "@/components/StatusMessage";
import requestAPI, { type ManagedUser } from "@/lib/client/api.ts";
import { type Feedback, feedbackFromError } from "@/lib/client/feedback.ts";
import { formatDateTime } from "@/lib/client/format.ts";
import shared from "@/styles/shared.module.css";
import styles from "./index.module.css";

type TimeoutModalProps = {
  user: ManagedUser;
  onClose: () => void;
  onChanged: (user: ManagedUser, message: string) => Promise<void>;
};

// Suspensão temporária da conta: por duração ou até uma data.
function TimeoutModal({ user, onClose, onChanged }: TimeoutModalProps) {
  const [isUpdatingTimeout, setIsUpdatingTimeout] = useState(false);
  const [timeoutMode, setTimeoutMode] = useState("duration");
  const [timeoutAmount, setTimeoutAmount] = useState("1");
  const [timeoutUnit, setTimeoutUnit] = useState("hours");
  const [timeoutDate, setTimeoutDate] = useState(() => {
    const date = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return new Date(date.getTime() - date.getTimezoneOffset() * 60 * 1000)
      .toISOString()
      .slice(0, 16);
  });
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  async function handleTimeoutSubmit(
    event: React.SubmitEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    if (isUpdatingTimeout || user.banned_at) {
      return;
    }

    let expiresAt;
    if (timeoutMode === "date") {
      expiresAt = new Date(timeoutDate);
    } else {
      const amount = Number(timeoutAmount);
      if (!Number.isInteger(amount) || amount < 1 || amount > 10000) {
        setFeedback({
          type: "error",
          message: "Informe uma quantidade inteira entre 1 e 10.000.",
        });
        return;
      }

      expiresAt = new Date();
      if (timeoutUnit === "hours") {
        expiresAt.setHours(expiresAt.getHours() + amount);
      } else if (timeoutUnit === "days") {
        expiresAt.setDate(expiresAt.getDate() + amount);
      } else {
        const day = expiresAt.getDate();
        expiresAt.setDate(1);
        expiresAt.setMonth(expiresAt.getMonth() + amount);
        const lastDay = new Date(
          expiresAt.getFullYear(),
          expiresAt.getMonth() + 1,
          0,
        ).getDate();
        expiresAt.setDate(Math.min(day, lastDay));
      }
    }

    if (Number.isNaN(expiresAt.getTime()) || expiresAt <= new Date()) {
      setFeedback({
        type: "error",
        message: "Informe uma data e hora futuras para a suspensão.",
      });
      return;
    }

    setIsUpdatingTimeout(true);
    setFeedback(null);
    try {
      const updatedUser = await requestAPI<ManagedUser>(
        "/api/v1/admin/users/" + encodeURIComponent(user.username) + "/timeout",
        {
          method: "POST",
          body: JSON.stringify({ timeout_until: expiresAt.toISOString() }),
        },
      );
      onClose();
      await onChanged(
        updatedUser,
        "Suspensão aplicada com sucesso. As sessões anteriores foram encerradas.",
      );
    } catch (requestError) {
      setFeedback(feedbackFromError(requestError));
    } finally {
      setIsUpdatingTimeout(false);
    }
  }

  async function handleRemoveTimeout() {
    if (isUpdatingTimeout) {
      return;
    }

    setIsUpdatingTimeout(true);
    setFeedback(null);
    try {
      const updatedUser = await requestAPI<ManagedUser>(
        "/api/v1/admin/users/" + encodeURIComponent(user.username) + "/timeout",
        { method: "DELETE" },
      );
      onClose();
      await onChanged(
        updatedUser,
        "Suspensão removida. O usuário poderá entrar novamente, mas precisará fazer login.",
      );
    } catch (requestError) {
      setFeedback(feedbackFromError(requestError));
    } finally {
      setIsUpdatingTimeout(false);
    }
  }

  return (
    <Modal
      title="Gerenciar suspensão"
      onClose={() => {
        if (!isUpdatingTimeout) {
          onClose();
        }
      }}
      closeOnBackdrop={!isUpdatingTimeout}
      closeOnEscape={!isUpdatingTimeout}
    >
      {user.timeout_until && new Date(user.timeout_until) > new Date() && (
        <div className={styles.timeoutCurrent}>
          <strong>Suspensão ativa</strong>
          <span>Acesso suspenso até {formatDateTime(user.timeout_until)}</span>
        </div>
      )}

      <form className={styles.timeoutForm} onSubmit={handleTimeoutSubmit}>
        <p>
          O usuário ficará sem acesso até o prazo escolhido. As sessões atuais
          serão encerradas e não serão reativadas automaticamente.
          {user.banned_at &&
            " A conta também está banida; a suspensão poderá ser removida, mas o banimento continuará ativo."}
        </p>

        <div className={styles.timeoutMode}>
          <label>
            <input
              type="radio"
              name="timeout-mode"
              value="duration"
              checked={timeoutMode === "duration"}
              onChange={() => setTimeoutMode("duration")}
              disabled={isUpdatingTimeout}
            />
            Por duração
          </label>
          <label>
            <input
              type="radio"
              name="timeout-mode"
              value="date"
              checked={timeoutMode === "date"}
              onChange={() => setTimeoutMode("date")}
              disabled={isUpdatingTimeout}
            />
            Até uma data
          </label>
        </div>

        {timeoutMode === "duration" ? (
          <div className={styles.timeoutDuration}>
            <div className={styles.field}>
              <label className={shared.label} htmlFor="timeout-amount">
                Quantidade
              </label>
              <input
                className={shared.input}
                id="timeout-amount"
                type="number"
                min="1"
                max="10000"
                step="1"
                value={timeoutAmount}
                onChange={(event) => setTimeoutAmount(event.target.value)}
                disabled={isUpdatingTimeout}
                required
              />
            </div>
            <div className={styles.field}>
              <label className={shared.label} htmlFor="timeout-unit">
                Unidade
              </label>
              <select
                className={shared.input}
                id="timeout-unit"
                value={timeoutUnit}
                onChange={(event) => setTimeoutUnit(event.target.value)}
                disabled={isUpdatingTimeout}
              >
                <option value="hours">Horas</option>
                <option value="days">Dias</option>
                <option value="months">Meses</option>
              </select>
            </div>
          </div>
        ) : (
          <div className={styles.field}>
            <label className={shared.label} htmlFor="timeout-date">
              Data e hora para liberar o acesso
            </label>
            <input
              className={shared.input}
              id="timeout-date"
              type="datetime-local"
              value={timeoutDate}
              onChange={(event) => setTimeoutDate(event.target.value)}
              disabled={isUpdatingTimeout}
              required
            />
          </div>
        )}

        {feedback && (
          <div className={styles.timeoutFeedback}>
            <StatusMessage
              type="inline-error"
              name={feedback.name}
              action={feedback.action}
            >
              {feedback.message}
            </StatusMessage>
          </div>
        )}

        <div className={styles.timeoutActions}>
          <Button
            type="submit"
            icon="fa-clock"
            disabled={isUpdatingTimeout || Boolean(user.banned_at)}
          >
            {isUpdatingTimeout ? "Aplicando..." : "Suspender"}
          </Button>
          {user.timeout_until && new Date(user.timeout_until) > new Date() && (
            <Button
              type="button"
              variant="danger"
              icon="fa-unlock"
              onClick={handleRemoveTimeout}
              disabled={isUpdatingTimeout}
            >
              Remover suspensão
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isUpdatingTimeout}
          >
            Cancelar
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default TimeoutModal;
