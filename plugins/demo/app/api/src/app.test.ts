import { healthSchema } from '@demo/contract';
import type { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { readConfig } from './config.ts';
import { createApp } from './create-app.ts';

const migrations = new URL('../drizzle/', import.meta.url);

describe('API', () => {
  let app: INestApplication;
  let url: string;

  beforeAll(async () => {
    app = await createApp(readConfig({}), migrations, false);
    await app.listen(0, '127.0.0.1');
    url = await app.getUrl();
  });

  afterAll(() => app.close());

  it('상태를 계약대로 알려 준다', async () => {
    const response = await fetch(`${url}/api/health`);

    expect(response.status).toBe(200);
    expect(healthSchema.parse(await response.json())).toEqual({ status: 'ok' });
  });

  it('없는 주소에는 404로 답한다', async () => {
    expect((await fetch(`${url}/api/nothing`)).status).toBe(404);
  });
});

it('DB에 붙지 못하면 조용히 꺼지지 않고 이유를 알려 준다', async () => {
  const config = readConfig({ STORAGE: 'mysql', DATABASE_URL: 'mysql://127.0.0.1:1/demo' });

  await expect(createApp(config, migrations, false)).rejects.toThrow('MySQL에 연결하지 못했습니다');
});
