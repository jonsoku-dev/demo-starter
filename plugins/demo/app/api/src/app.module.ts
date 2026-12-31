import { randomUUID } from 'node:crypto';
import { InMemoryQuestions, QuestionService } from '@demo/domain';
import { Module } from '@nestjs/common';
import { HealthController } from './http/health.controller.ts';
import { QuestionsController } from './http/questions.controller.ts';
import { McpController } from './mcp/mcp.controller.ts';

/** 포트에 어떤 구현을 끼울지는 여기에서만 정합니다. */
@Module({
  controllers: [HealthController, QuestionsController, McpController],
  providers: [
    {
      provide: QuestionService,
      useFactory: () =>
        new QuestionService({
          questions: new InMemoryQuestions(),
          newId: randomUUID,
          now: () => new Date(),
        }),
    },
  ],
})
export class AppModule {}
