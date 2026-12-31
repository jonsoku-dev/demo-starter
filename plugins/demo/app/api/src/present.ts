import type { Question as QuestionView } from '@demo/contract';
import type { Question } from '@demo/domain';

/** 도메인 객체를 계약의 모양으로 바꿉니다. HTTP와 MCP가 함께 씁니다. */
export const present = ({ id, text, createdAt, answer }: Question): QuestionView => ({
  id,
  text,
  createdAt: createdAt.toISOString(),
  answer: answer ?? null,
});
