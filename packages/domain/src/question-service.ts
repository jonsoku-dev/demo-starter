import { DomainError } from './domain-error.ts';
import { type AnswerResult, answerQuestion, askQuestion, type Question } from './question.ts';

/** 저장소 포트. 구현은 testing.ts의 공용 테스트를 통과해야 합니다. */
export interface QuestionRepository {
  /** 적은 순서대로 돌려줍니다. */
  list(): Promise<Question[]>;
  find(id: string): Promise<Question | undefined>;
  /** 같은 id가 있으면 바꾸고, 없으면 더합니다. */
  save(question: Question): Promise<void>;
}

export type QuestionServiceDeps = {
  questions: QuestionRepository;
  newId: () => string;
  now: () => Date;
};

export class QuestionService {
  readonly #deps: QuestionServiceDeps;

  constructor(deps: QuestionServiceDeps) {
    this.#deps = deps;
  }

  list(): Promise<Question[]> {
    return this.#deps.questions.list();
  }

  async add(text: string): Promise<Question> {
    const question = askQuestion(this.#deps.newId(), text, this.#deps.now());
    await this.#deps.questions.save(question);
    return question;
  }

  async answer(id: string, result: AnswerResult, note = ''): Promise<Question> {
    const question = await this.#deps.questions.find(id);
    if (!question) throw new DomainError('not_found', '확인할 것을 찾을 수 없습니다');
    const answered = answerQuestion(question, result, note);
    await this.#deps.questions.save(answered);
    return answered;
  }
}
