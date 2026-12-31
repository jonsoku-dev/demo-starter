import { describe, expect, it } from 'vitest';
import { QuestionService } from './index.ts';
import { InMemoryQuestions } from './testing.ts';

const setup = () => {
  let count = 0;
  const service = new QuestionService({
    questions: new InMemoryQuestions(),
    newId: () => `q${++count}`,
    now: () => new Date('2027-01-04T00:00:00Z'),
  });
  return service;
};

describe('QuestionService', () => {
  it('확인할 것을 앞뒤 공백 없이 적는다', async () => {
    const service = setup();

    const added = await service.add('  검색이 1초 안에 끝나나?  ');

    expect(added).toEqual({
      id: 'q1',
      text: '검색이 1초 안에 끝나나?',
      createdAt: new Date('2027-01-04T00:00:00Z'),
      answer: undefined,
    });
    expect(await service.list()).toEqual([added]);
  });

  it.each(['', '   ', '가'.repeat(201)])('비었거나 너무 긴 글은 거부한다', async (text) => {
    await expect(setup().add(text)).rejects.toMatchObject({ code: 'invalid_text' });
  });

  it('결과와 알게 된 것을 남긴다', async () => {
    const service = setup();
    await service.add('검색이 1초 안에 끝나나?');

    const answered = await service.answer('q1', 'rejected', ' 평균 1.4초 ');

    expect(answered.answer).toEqual({ result: 'rejected', note: '평균 1.4초' });
    expect(await service.list()).toEqual([answered]);
  });

  it('이미 답한 것은 다시 답할 수 없다', async () => {
    const service = setup();
    await service.add('질문');
    await service.answer('q1', 'confirmed');

    await expect(service.answer('q1', 'rejected')).rejects.toMatchObject({
      code: 'already_answered',
    });
  });

  it('없는 것에는 답할 수 없다', async () => {
    await expect(setup().answer('없음', 'confirmed')).rejects.toMatchObject({ code: 'not_found' });
  });
});
