type ErrorDetails = {
  message?: string;
  action?: string;
  cause?: unknown;
};

export class ApplicationError extends Error {
  // Erros públicos são devolvidos ao cliente como estão; os demais viram
  // InternalServerError no controller.
  isPublic = false;
  action: string;
  statusCode: number;

  constructor({
    name,
    statusCode,
    message,
    action,
    cause,
  }: ErrorDetails & { name: string; statusCode: number; action: string }) {
    super(message, { cause });
    this.name = name;
    this.action = action;
    this.statusCode = statusCode;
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

export class BannedUserError extends ApplicationError {
  isPublic = true;

  constructor({ cause, message, action }: ErrorDetails = {}) {
    super({
      name: "BannedUserError",
      statusCode: 403,
      message: message || "Esta conta foi banida e não pode acessar o sistema.",
      action:
        action ||
        "Entre em contato com a administração do sistema caso acredite que isso seja um engano.",
      cause,
    });
  }
}

export class TimedOutUserError extends ApplicationError {
  isPublic = true;

  constructor({ cause, message, action }: ErrorDetails = {}) {
    super({
      name: "TimedOutUserError",
      statusCode: 403,
      message:
        message ||
        "Esta conta está suspensa temporariamente e não pode acessar o sistema.",
      action:
        action ||
        "Aguarde o término do prazo de suspensão ou entre em contato com a administração.",
      cause,
    });
  }
}

export class ConflictError extends ApplicationError {
  isPublic = true;

  constructor({ cause, message, action }: ErrorDetails = {}) {
    super({
      name: "ConflictError",
      statusCode: 409,
      message:
        message ||
        "A operação não pode ser concluída porque há um conflito com o estado atual do sistema.",
      action: action || "Atualize os dados e tente novamente.",
      cause,
    });
  }
}

export class ConfigurationError extends ApplicationError {
  constructor({ cause, message, action }: ErrorDetails = {}) {
    super({
      name: "ConfigurationError",
      statusCode: 500,
      message: message || "Configuração da aplicação ausente ou inválida.",
      action:
        action ||
        "Verifique as configurações internas ou as variáveis de ambiente do servidor.",
      cause,
    });
  }
}

export class ForbiddenError extends ApplicationError {
  isPublic = true;

  constructor({ cause, message, action }: ErrorDetails = {}) {
    super({
      name: "ForbiddenError",
      statusCode: 403,
      message: message || "Acesso negado.",
      action: action || "Verifique as features necessárias antes de continuar.",
      cause,
    });
  }
}

export class NotFoundError extends ApplicationError {
  isPublic = true;

  constructor({ cause, message, action }: ErrorDetails = {}) {
    super({
      name: "NotFoundError",
      statusCode: 404,
      message: message || "Não foi possível encontrar este recurso no sistema.",
      action:
        action ||
        "Verifique se os valores informados estão corretos e tente novamente.",
      cause,
    });
  }
}

export class UnauthorizedError extends ApplicationError {
  isPublic = true;

  constructor({ cause, message, action }: ErrorDetails = {}) {
    super({
      name: "UnauthorizedError",
      statusCode: 401,
      message: message || "Usuário não autenticado.",
      action:
        action ||
        "Verifique se você está autenticado no sistema e tente novamente.",
      cause,
    });
  }
}

export class ValidationError extends ApplicationError {
  isPublic = true;

  constructor({ cause, message, action }: ErrorDetails = {}) {
    super({
      name: "ValidationError",
      statusCode: 400,
      message: message || "Um erro de validação ocorreu.",
      action: action || "Ajuste os dados enviados e tente novamente.",
      cause,
    });
  }
}

export class InternalServerError extends ApplicationError {
  constructor({
    cause,
    statusCode,
  }: { cause?: unknown; statusCode?: number } = {}) {
    super({
      name: "InternalServerError",
      statusCode: statusCode || 500,
      message: "Um erro interno não esperado aconteceu.",
      action: "Entre em contato com o suporte.",
      cause,
    });
  }
}

export class MethodNotAllowedError extends ApplicationError {
  constructor() {
    super({
      name: "MethodNotAllowedError",
      statusCode: 405,
      message: "Método não permitido para esse endpoint.",
      action: "Verifique se o método HTTP é válido para este endpoint.",
    });
  }
}

export class PayloadTooLargeError extends ApplicationError {
  isPublic = true;

  constructor() {
    super({
      name: "PayloadTooLargeError",
      statusCode: 413,
      message: "O conteúdo enviado é grande demais.",
      action: "Envie no máximo 3 MB por requisição.",
    });
  }
}

export class QuotaExceededError extends ApplicationError {
  isPublic = true;

  retryAfterSeconds?: number;

  constructor({
    cause,
    message,
    action,
    retryAfterSeconds,
  }: ErrorDetails & { retryAfterSeconds?: number } = {}) {
    super({
      name: "QuotaExceededError",
      statusCode: 429,
      message: message || "A cota de uso deste recurso foi atingida.",
      action: action || "Aguarde a renovação da cota e tente novamente.",
      cause,
    });
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export class ServiceError extends ApplicationError {
  context?: unknown;

  constructor({
    cause,
    message,
    action,
    context,
  }: ErrorDetails & { context?: unknown } = {}) {
    super({
      name: "ServiceError",
      statusCode: 503,
      message: message || "Serviço indisponível no momento.",
      action: action || "Verifique se o serviço está disponível.",
      cause,
    });
    this.context = context;
  }
}
