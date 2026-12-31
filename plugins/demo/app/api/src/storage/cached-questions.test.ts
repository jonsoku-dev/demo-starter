import { randomUUID } from 'node:crypto';
import { InMemoryQuestions, type Question } from '@demo/domain';
import { describeQuestionRepository } from '@demo/domain/testing';
import { Redis } from 'ioredis';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CachedQuestions } from './cached-questions.ts';

// pnpm test:db가 띄워 줍니다. 검사마다 다른 키를 써서 남의 값을 건드리지 않습니다.
const url = process.env.TEST_REDIS_URL ?? '';

const question = (id: string): Question => ({
  id,
  text: `질문 ${id}`,
  createdAt: new Date('2027-01-04T00:00:00.123Z'),
  answer: undefined,
});

describe.skipIf(!url)('CachedQuestions', () => {
  const opened: CachedQuestions[] = [];
  const open = async (key = `test:${randomUUID()}`, source = new InMemoryQuestions()) => {
    const questions = await CachedQuestions.connect(source, url, key);
    opened.push(questions);
    return { questions, source, key };
  };
  afterEach(() => Promise.all(opened.splice(0).map((item) => item.onModuleDestroy())));

  describeQuestionRepository(async () => (await open()).questions);

  it('두 번째부터는 원래 저장소를 읽지 않는다', async () => {
    const { questions, source } = await open();
    await questions.save(question('a'));
    const list = vi.spyOn(source, 'list');

    await questions.list();
    expect(await questions.list()).toEqual([question('a')]);

    expect(list).toHaveBeenCalledTimes(1);
  });

  it('다른 프로세스가 고친 것도 바로 보인다', async () => {
    const { questions, source, key } = await open();
    const { questions: other } = await open(key, source);
    await questions.list();

    await other.save(question('b'));

    expect(await questions.list()).toEqual([question('b')]);
  });

  it('모양이 다른 값이 들어 있으면 원래 저장소를 읽는다', async () => {
    const { questions, source, key } = await open();
    await source.save(question('a'));
    const redis = new Redis(url);
    await redis.set(key, '{"old":true}');
    redis.disconnect();

    expect(await questions.list()).toEqual([question('a')]);
  });

  it('쓰다가 Redis가 끊겨도 원래 저장소로 계속 돈다', async () => {
    const { questions } = await open();
    await questions.onModuleDestroy();

    await questions.save(question('a'));

    expect(await questions.list()).toEqual([question('a')]);
  });
});

it('처음부터 붙지 못하면 할 일을 알려 준다', async () => {
  await expect(
    CachedQuestions.connect(new InMemoryQuestions(), 'redis://127.0.0.1:1'),
  ).rejects.toThrow('Redis에 연결하지 못했습니다');
});
