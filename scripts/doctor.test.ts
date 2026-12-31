import { describe, expect, it } from 'vitest';
import { diagnose } from './doctor.ts';

const ready = { node: '26.15.1', pnpm: '12.31.0', installed: true };

describe('diagnose', () => {
  it('다 갖춰지면 할 일이 없다', () => {
    expect(diagnose(ready).filter((item) => item.fix)).toEqual([]);
  });

  it('빠진 것마다 할 일을 한 줄로 알려 준다', () => {
    const fixes = diagnose({ node: '20.1.0', pnpm: undefined, installed: false }).map((i) => i.fix);
    expect(fixes).toEqual([
      'Node 26을 설치하세요. 22.18보다 낮으면 스크립트가 돌지 않습니다.',
      'bash scripts/setup.sh를 실행하세요.',
      'pnpm install을 실행하세요.',
    ]);
  });
});
