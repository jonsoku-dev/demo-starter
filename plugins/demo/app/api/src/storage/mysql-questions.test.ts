import { describeQuestionRepository } from '@demo/domain/testing';
import { drizzle } from 'drizzle-orm/mysql2';
import { createPool } from 'mysql2/promise';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { MysqlQuestions } from './mysql-questions.ts';
import { questions as table } from './schema.ts';

// 표를 비우며 검사하므로 이름이 _test로 끝나는 DB에만 붙습니다. pnpm test:db가 띄워 줍니다.
const url = process.env.TEST_DATABASE_URL ?? '';
const migrations = new URL('../../drizzle/', import.meta.url);

describe.skipIf(!url)('MysqlQuestions', () => {
  let questions: MysqlQuestions;
  const pool = createPool(url || 'mysql://127.0.0.1/none');
  const clear = () => drizzle({ client: pool }).delete(table);

  beforeAll(async () => {
    if (!new URL(url).pathname.endsWith('_test'))
      throw new Error('TEST_DATABASE_URL의 DB 이름은 _test로 끝나야 합니다');
    questions = await MysqlQuestions.connect(url, migrations);
  });
  afterAll(() => Promise.all([questions.onModuleDestroy(), pool.end()]));

  describeQuestionRepository(async () => {
    await clear();
    return questions;
  });

  it('다시 연결해도 남아 있다', async () => {
    await clear();
    const question = {
      id: 'q1',
      text: '이모지 🚀도 남나?',
      createdAt: new Date('2027-01-04T00:00:00.123Z'),
      answer: { result: 'rejected' as const, note: '안 됨' },
    };
    await questions.save(question);

    const again = await MysqlQuestions.connect(url, migrations);

    expect(await again.find('q1')).toEqual(question);
    await again.onModuleDestroy();
  });
});

it('연결하지 못하면 할 일을 알려 준다', async () => {
  await expect(
    MysqlQuestions.connect('mysql://demo:secret@127.0.0.1:1/demo', migrations),
  ).rejects.toThrow(/^MySQL에 연결하지 못했습니다(?![\s\S]*secret)/);
});
