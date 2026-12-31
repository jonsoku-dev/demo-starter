import 'reflect-metadata';
import { localhostHostValidation } from '@modelcontextprotocol/sdk/server/middleware/hostHeaderValidation.js';
import type { LogLevel } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.ts';
import { type Config, enabledLogs } from './config.ts';
import { DomainErrorFilter } from './http/domain-error.filter.ts';

export async function createApp(
  config: Config,
  logger: LogLevel[] | false = enabledLogs(config),
): Promise<NestExpressApplication> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule.with(config), {
    logger,
  });
  // 로그인이 없으므로, 다른 웹사이트가 이 컴퓨터의 API를 부르지 못하게 합니다.
  app.use(localhostHostValidation());
  app.setGlobalPrefix('api', { exclude: ['mcp'] });
  app.useGlobalFilters(new DomainErrorFilter());
  app.enableShutdownHooks();
  return app;
}
