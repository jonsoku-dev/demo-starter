import { fileURLToPath } from 'node:url';
import type { Question, QuestionRepository } from '@demo/domain';
import { asc, eq } from 'drizzle-orm';
import { drizzle, type MySql2Database } from 'drizzle-orm/mysql2';
import { migrate } from 'drizzle-orm/mysql2/migrator';
import { createPool, type Pool } from 'mysql2/promise';
import { questions } from './schema.ts';

type Row = typeof questions.$inferSelect;

const toQuestion = ({ id, text, createdAt, result, note }: Row): Question => ({
  id,
  text,
  createdAt,
  answer: result ? { result, note: note ?? '' } : undefined,
});

export class MysqlQuestions implements QuestionRepository {
  readonly #pool: Pool;
  readonly #db: MySql2Database;

  private constructor(pool: Pool) {
    this.#pool = pool;
    this.#db = drizzle({ client: pool, casing: 'snake_case' });
  }

  /** 연결하면서 표를 최신 모양으로 맞춥니다. */
  static async connect(url: string, migrations: URL): Promise<MysqlQuestions> {
    const pool = createPool(url);
    const repository = new MysqlQuestions(pool);
    try {
      (await pool.getConnection()).release();
    } catch (cause) {
      await pool.end();
      throw new Error(
        'MySQL에 연결하지 못했습니다. pnpm db:up으로 켜거나 DATABASE_URL을 확인하세요.',
        { cause },
      );
    }
    await migrate(repository.#db, { migrationsFolder: fileURLToPath(migrations) });
    return repository;
  }

  async list(): Promise<Question[]> {
    return (await this.#db.select().from(questions).orderBy(asc(questions.seq))).map(toQuestion);
  }

  async find(id: string): Promise<Question | undefined> {
    const [row] = await this.#db.select().from(questions).where(eq(questions.id, id));
    return row && toQuestion(row);
  }

  async save({ id, text, createdAt, answer }: Question): Promise<void> {
    const values = { text, createdAt, result: answer?.result ?? null, note: answer?.note ?? null };
    await this.#db
      .insert(questions)
      .values({ id, ...values })
      .onDuplicateKeyUpdate({ set: values });
  }

  /** Nest가 꺼질 때 부릅니다. */
  onModuleDestroy(): Promise<void> {
    return this.#pool.end();
  }
}
