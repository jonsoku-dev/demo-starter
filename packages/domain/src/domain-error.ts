export type DomainErrorCode = 'invalid_text' | 'not_found' | 'already_answered';

/** 규칙을 어긴 요청. 바깥 어댑터가 code를 HTTP 상태나 MCP 오류로 바꿉니다. */
export class DomainError extends Error {
  readonly code: DomainErrorCode;

  constructor(code: DomainErrorCode, message: string) {
    super(message);
    this.name = 'DomainError';
    this.code = code;
  }
}
