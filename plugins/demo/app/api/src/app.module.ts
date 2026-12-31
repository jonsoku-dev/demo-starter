import { randomUUID } from 'node:crypto';
import { InMemoryQuestions, type QuestionRepository, QuestionService } from '@demo/domain';
import { type DynamicModule, Module } from '@nestjs/common';
import type { Config } from './config.ts';
import { HealthController } from './http/health.controller.ts';
import { QuestionsController } from './http/questions.controller.ts';
import { McpController } from './mcp/mcp.controller.ts';
import { CachedQuestions } from './storage/cached-questions.ts';
import { MysqlQuestions } from './storage/mysql-questions.ts';

type OpenStorage = (config: Config, migrations: URL) => Promise<QuestionRepository>;

/** STORAGE 값마다 끼울 구현. 구현을 더하면 여기에 한 줄 적습니다. */
const storages: Record<Config['STORAGE'], OpenStorage> = {
  memory: async () => new InMemoryQuestions(),
  mysql: ({ DATABASE_URL }, migrations) => MysqlQuestions.connect(DATABASE_URL, migrations),
  'mysql-redis': async (config, migrations) =>
    CachedQuestions.connect(await storages.mysql(config, migrations), config.REDIS_URL),
};

const QUESTIONS = Symbol('QuestionRepository');

@Module({ controllers: [HealthController, QuestionsController, McpController] })
export class AppModule {
  static with(config: Config, migrations: URL): DynamicModule {
    return {
      module: AppModule,
      providers: [
        { provide: QUESTIONS, useFactory: () => storages[config.STORAGE](config, migrations) },
        {
          provide: QuestionService,
          inject: [QUESTIONS],
          useFactory: (questions: QuestionRepository) =>
            new QuestionService({ questions, newId: randomUUID, now: () => new Date() }),
        },
      ],
    };
  }
}
