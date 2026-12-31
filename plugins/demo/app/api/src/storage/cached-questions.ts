import { questionListSchema } from '@demo/contract';
import type { Question, QuestionRepository } from '@demo/domain';
import { Redis } from 'ioredis';
import { present } from '../present.ts';

/** 지우기와 읽기가 엇갈려 옛 목록이 남더라도 이만큼만 보입니다. */
const TTL_SECONDS = 10;

const parse = (json: string): Question[] | undefined => {
  try {
    return questionListSchema.parse(JSON.parse(json)).map(({ createdAt, answer, ...rest }) => ({
      ...rest,
      createdAt: new Date(createdAt),
      answer: answer ?? undefined,
    }));
  } catch {
    return undefined;
  }
};

/** 다른 저장소를 감싸 목록을 Redis에 잠깐 둡니다. Redis가 끊기면 감싼 저장소를 바로 씁니다. */
export class CachedQuestions implements QuestionRepository {
  readonly #source: QuestionRepository & { onModuleDestroy?(): Promise<void> };
  readonly #redis: Redis;
  readonly #key: string;

  private constructor(source: QuestionRepository, redis: Redis, key: string) {
    this.#source = source;
    this.#redis = redis;
    this.#key = key;
  }

  static async connect(
    source: QuestionRepository,
    url: string,
    key = 'demo:questions',
  ): Promise<CachedQuestions> {
    const redis = new Redis(url, {
      lazyConnect: true,
      enableOfflineQueue: false,
      maxRetriesPerRequest: 1,
    });
    // 끊긴 동안의 오류는 아래에서 요청마다 처리하고, 연결은 ioredis가 다시 맺습니다.
    redis.on('error', () => {});
    try {
      await redis.connect();
    } catch (cause) {
      redis.disconnect();
      throw new Error(
        'Redis에 연결하지 못했습니다. pnpm db:up으로 켜거나 REDIS_URL을 확인하세요.',
        { cause },
      );
    }
    return new CachedQuestions(source, redis, key);
  }

  async list(): Promise<Question[]> {
    const cached = await this.#redis.get(this.#key).catch(() => null);
    const hit = cached === null ? undefined : parse(cached);
    if (hit) return hit;

    const questions = await this.#source.list();
    await this.#redis
      .set(this.#key, JSON.stringify(questions.map(present)), 'EX', TTL_SECONDS)
      .catch(() => {});
    return questions;
  }

  /** 답을 한 번만 남기는 규칙이 걸려 있으므로, 하나를 찾을 때는 늘 원래 저장소를 봅니다. */
  find(id: string): Promise<Question | undefined> {
    return this.#source.find(id);
  }

  async save(question: Question): Promise<void> {
    await this.#source.save(question);
    await this.#redis.del(this.#key).catch(() => {});
  }

  /** Nest가 꺼질 때 부릅니다. */
  async onModuleDestroy(): Promise<void> {
    this.#redis.disconnect();
    await this.#source.onModuleDestroy?.();
  }
}
