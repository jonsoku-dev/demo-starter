import { randomUUID } from 'node:crypto';
import { InMemoryQuestions, type QuestionRepository, QuestionService } from '@demo/domain';
import { type DynamicModule, Module } from '@nestjs/common';
import type { Config } from './config.ts';
import { HealthController } from './http/health.controller.ts';
import { QuestionsController } from './http/questions.controller.ts';
import { McpController } from './mcp/mcp.controller.ts';

/** STORAGE 값마다 끼울 구현. 구현을 더하면 여기에 한 줄 적습니다. */
const storages: Record<Config['STORAGE'], () => QuestionRepository> = {
  memory: () => new InMemoryQuestions(),
};

@Module({ controllers: [HealthController, QuestionsController, McpController] })
export class AppModule {
  static with(config: Config): DynamicModule {
    return {
      module: AppModule,
      providers: [
        {
          provide: QuestionService,
          useFactory: () =>
            new QuestionService({
              questions: storages[config.STORAGE](),
              newId: randomUUID,
              now: () => new Date(),
            }),
        },
      ],
    };
  }
}
