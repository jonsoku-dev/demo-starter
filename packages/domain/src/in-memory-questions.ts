import type { Question } from './question.ts';
import type { QuestionRepository } from './question-service.ts';

/** DB 없이 바로 띄우기 위한 구현. 끄면 사라집니다. */
export class InMemoryQuestions implements QuestionRepository {
  readonly #questions = new Map<string, Question>();

  async list(): Promise<Question[]> {
    return [...this.#questions.values()];
  }

  async find(id: string): Promise<Question | undefined> {
    return this.#questions.get(id);
  }

  async save(question: Question): Promise<void> {
    this.#questions.set(question.id, question);
  }
}
