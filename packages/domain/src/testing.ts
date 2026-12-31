import { expect, it } from 'vitest';
import { answerQuestion, askQuestion } from './question.ts';
import type { QuestionRepository } from './question-service.ts';

export { InMemoryQuestions } from './in-memory-questions.ts';

/** 저장소 구현이 모두 통과해야 하는 테스트. create는 매번 빈 저장소를 돌려줍니다. */
export function describeQuestionRepository(create: () => Promise<QuestionRepository>): void {
  const first = askQuestion('a', '첫째', new Date('2027-01-04T00:00:00Z'));
  const second = askQuestion('b', '둘째', new Date('2027-01-04T00:00:01Z'));

  it('적은 순서대로 돌려준다', async () => {
    const questions = await create();
    await questions.save(first);
    await questions.save(second);
    expect(await questions.list()).toEqual([first, second]);
  });

  it('같은 id는 자리를 지키며 바꾼다', async () => {
    const questions = await create();
    await questions.save(first);
    await questions.save(second);
    const answered = answerQuestion(first, 'confirmed', '메모');
    await questions.save(answered);
    expect(await questions.list()).toEqual([answered, second]);
  });

  it('없는 id는 undefined를 돌려준다', async () => {
    expect(await (await create()).find('none')).toBeUndefined();
  });
}
