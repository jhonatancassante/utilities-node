export class BannedUserError extends Error {
  constructor({ cause, message, action } = {}) {
    super(message || "Esta conta foi banida e não pode acessar o sistema.", {
      cause,
    });
    this.name = "BannedUserError";
    this.action =
      action ||
      "Entre em contato com a administração do sistema caso acredite que isso seja um engano.";
    this.statusCode = 403;
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      action: this.action,
      status_code: this.statusCode,
    };
  }
}

export class TimedOutUserError extends Error {
  constructor({ cause, message, action } = {}) {
    super(
      message ||
        "Esta conta está suspensa temporariamente e não pode acessar o sistema.",
      { cause },
    );
    this.name = "TimedOutUserError";
    this.action =
      action ||
      "Aguarde o término do prazo de suspensão ou entre em contato com a administração.";
    this.statusCode = 403;
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      action: this.action,
      status_code: this.statusCode,
    };
  }
}

export class ConflictError extends Error {
  constructor({ cause, message, action }) {
    super(
      message ||
        "A operação não pode ser concluída porque há um conflito com o estado atual do sistema.",
      { cause },
    );
    this.name = "ConflictError";
    this.action = action || "Atualize os dados e tente novamente.";
    this.statusCode = 409;
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      action: this.action,
      status_code: this.statusCode,
    };
  }
}

export class ConfigurationError extends Error {
  constructor({ cause, message, action }) {
    super(message || "Configuração da aplicação ausente ou inválida.", {
      cause,
    });
    this.name = "ConfigurationError";
    this.action =
      action ||
      "Verifique as configurações internas ou as variáveis de ambiente do servidor.";
    this.statusCode = 500;
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      action: this.action,
      status_code: this.statusCode,
    };
  }
}

export class ForbiddenError extends Error {
  constructor({ cause, message, action }) {
    super(message || "Acesso negado.", {
      cause,
    });
    this.name = "ForbiddenError";
    this.action =
      action || "Verifique as features necessárias antes de continuar.";
    this.statusCode = 403;
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      action: this.action,
      status_code: this.statusCode,
    };
  }
}

export class InternalServerError extends Error {
  constructor({ cause, statusCode }) {
    super("Um erro interno não esperado aconteceu.", {
      cause,
    });
    this.name = "InternalServerError";
    this.action = "Entre em contato com o suporte.";
    this.statusCode = statusCode || 500;
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      action: this.action,
      status_code: this.statusCode,
    };
  }
}

export class MethodNotAllowedError extends Error {
  constructor() {
    super("Método não permitido para esse endpoint.");
    this.name = "MethodNotAllowedError";
    this.action = "Verifique se o método HTTP é válido para este endpoint.";
    this.statusCode = 405;
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      action: this.action,
      status_code: this.statusCode,
    };
  }
}

export class NotFoundError extends Error {
  constructor({ cause, message, action }) {
    super(message || "Não foi possível encontrar este recurso no sistema.", {
      cause,
    });
    this.name = "NotFoundError";
    this.action =
      action ||
      "Verifique se os valores informados estão corretos e tente novamente.";
    this.statusCode = 404;
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      action: this.action,
      status_code: this.statusCode,
    };
  }
}

export class QuotaExceededError extends Error {
  constructor({ cause, message, action, retryAfterSeconds } = {}) {
    super(message || "A cota de uso deste recurso foi atingida.", { cause });
    this.name = "QuotaExceededError";
    this.action = action || "Aguarde a renovação da cota e tente novamente.";
    this.statusCode = 429;
    this.retryAfterSeconds = retryAfterSeconds;
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      action: this.action,
      status_code: this.statusCode,
    };
  }
}

export class ServiceError extends Error {
  constructor({ cause, message, action, context }) {
    super(message || "Serviço indisponível no momento.", {
      cause,
    });
    this.name = "ServiceError";
    this.action = action || "Verifique se o serviço está disponível.";
    this.statusCode = 503;
    this.context = context;
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      action: this.action,
      status_code: this.statusCode,
      context: this.context,
    };
  }
}

export class UnauthorizedError extends Error {
  constructor({ cause, message, action }) {
    super(message || "Usuário não autenticado.", {
      cause,
    });
    this.name = "UnauthorizedError";
    this.action =
      action ||
      "Verifique se você está autenticado no sistema e tente novamente.";
    this.statusCode = 401;
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      action: this.action,
      status_code: this.statusCode,
    };
  }
}

export class ValidationError extends Error {
  constructor({ cause, message, action }) {
    super(message || "Um erro de validação ocorreu.", {
      cause,
    });
    this.name = "ValidationError";
    this.action = action || "Ajuste os dados enviados e tente novamente.";
    this.statusCode = 400;
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      action: this.action,
      status_code: this.statusCode,
    };
  }
}
