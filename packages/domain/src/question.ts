import { DomainError } from './domain-error.ts';

export type AnswerResult = 'confirmed' | 'rejected';
type Answer = { readonly result: AnswerResult; readonly note: string };

/** 데모에서 확인할 것 하나. 답은 한 번만 남길 수 있습니다. */
export type Question = {
  readonly id: string;
  readonly text: string;
  readonly createdAt: Date;
  readonly answer: Answer | undefined;
};

export const MAX_TEXT_LENGTH = 200;

function checkedText(text: string): string {
  const trimmed = text.trim();
  if (trimmed === '' || trimmed.length > MAX_TEXT_LENGTH) {
    throw new DomainError(
      'invalid_text',
      `확인할 것은 1자에서 ${MAX_TEXT_LENGTH}자까지 적을 수 있습니다`,
    );
  }
  return trimmed;
}

export const askQuestion = (id: string, text: string, createdAt: Date): Question => ({
  id,
  text: checkedText(text),
  createdAt,
  answer: undefined,
});

export function answerQuestion(question: Question, result: AnswerResult, note: string): Question {
  if (question.answer) throw new DomainError('already_answered', '이미 결과를 남긴 항목입니다');
  return { ...question, answer: { result, note: note.trim() } };
}
