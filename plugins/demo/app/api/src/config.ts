import { z } from 'zod';

const logLevels = ['error', 'warn', 'log', 'debug'] as const;

/** 환경변수의 유일한 목록. 하나 더하면 .env.example에도 적습니다. */
export const configSchema = z.object({
  PORT: z.coerce.number().int().min(0).max(65535).default(3000),
  LOG_LEVEL: z.enum(logLevels).default('warn'),
  STORAGE: z.enum(['memory', 'mysql', 'mysql-redis']).default('memory'),
  DATABASE_URL: z
    .url({ protocol: /^mysql$/ })
    .default('mysql://demo:demo@127.0.0.1:3306/demo?allowPublicKeyRetrieval=true'),
  REDIS_URL: z.url({ protocol: /^rediss?$/ }).default('redis://127.0.0.1:6379'),
});

export type Config = z.infer<typeof configSchema>;

export function readConfig(env: NodeJS.ProcessEnv): Config {
  const result = configSchema.safeParse(env);
  if (result.success) return result.data;
  throw new Error(`환경변수를 확인해 주세요\n${z.prettifyError(result.error)}`);
}

/** 고른 수준보다 급한 로그까지 모두 켭니다. */
export const enabledLogs = ({ LOG_LEVEL }: Config) =>
  logLevels.slice(0, logLevels.indexOf(LOG_LEVEL) + 1);
