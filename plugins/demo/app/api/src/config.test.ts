import { readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { describe, expect, it } from 'vitest';
import { configSchema, readConfig } from './config.ts';

describe('readConfig', () => {
  it('아무것도 정하지 않아도 뜬다', () => {
    expect(readConfig({})).toEqual({
      PORT: 3000,
      LOG_LEVEL: 'warn',
      STORAGE: 'memory',
      DATABASE_URL: 'mysql://demo:demo@127.0.0.1:3306/demo?allowPublicKeyRetrieval=true',
      REDIS_URL: 'redis://127.0.0.1:6379',
    });
  });

  it('잘못된 값은 이름과 함께 한꺼번에 알려 준다', () => {
    expect(() => readConfig({ PORT: 'abc', STORAGE: 'oracle' })).toThrow(/PORT[\s\S]*STORAGE/);
  });

  it('값 자체는 오류에 적지 않는다', () => {
    expect(() => readConfig({ STORAGE: 'secret-value' })).toThrow(/^(?![\s\S]*secret-value)/);
  });

  it('.env.example은 기본값과 같고 빠진 이름이 없다', () => {
    const example = parseEnv(
      readFileSync(new URL('../../../../../.env.example', import.meta.url), 'utf8'),
    );
    const names = Object.keys(configSchema.shape).filter((name) => name !== 'PORT');

    expect(Object.keys(example).toSorted()).toEqual(names.toSorted());
    expect(readConfig(example)).toEqual(readConfig({}));
  });
});
