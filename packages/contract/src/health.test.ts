import { describe, expect, it } from 'vitest';
import { healthSchema } from './index.ts';

describe('healthSchema', () => {
  it('정상 응답을 받아들인다', () => {
    expect(healthSchema.parse({ status: 'ok' })).toEqual({ status: 'ok' });
  });

  it('모르는 상태를 거부한다', () => {
    expect(healthSchema.safeParse({ status: 'broken' }).success).toBe(false);
  });
});
