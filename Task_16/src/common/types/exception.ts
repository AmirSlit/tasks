import ApplicationException from "./error.type.js";

export class BadRequestException extends ApplicationException {
  constructor(message: string = "Bad Request", cause?: any) {
    super(message, 400, cause);
  }
}

export class NotFoundException extends ApplicationException {
  constructor(message: string = "Not Found", cause?: any) {
    super(message, 404, cause);
  }
}

export class ConflictException extends ApplicationException {
  constructor(message: string = "Conflict", cause?: any) {
    super(message, cause);
  }
}

export class UnAuthorizeException extends ApplicationException {
  constructor(message: string = "UnAuthorize", cause?: any) {
    super(message, 401, cause);
  }
}

export class forbiddenException extends ApplicationException {
  constructor(message: string = "forbidden", cause?: any) {
    super(message, 403, cause);
  }
}
