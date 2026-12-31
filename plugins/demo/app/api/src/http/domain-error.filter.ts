import { DomainError, type DomainErrorCode } from '@demo/domain';
import { type ArgumentsHost, Catch, type ExceptionFilter } from '@nestjs/common';
import type { Response } from 'express';

const statusOf: Record<DomainErrorCode, number> = {
  invalid_text: 400,
  not_found: 404,
  already_answered: 409,
};

@Catch(DomainError)
export class DomainErrorFilter implements ExceptionFilter<DomainError> {
  catch({ code, message }: DomainError, host: ArgumentsHost): void {
    const statusCode = statusOf[code];
    host.switchToHttp().getResponse<Response>().status(statusCode).json({ statusCode, message });
  }
}
