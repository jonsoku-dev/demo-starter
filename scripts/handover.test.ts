import { expect, it } from 'vitest';
import { directLicenses, movable, renderHandover } from './handover.ts';

const graph = {
  nodes: [
    { id: 'contract', path: 'packages/contract' },
    { id: 'domain', path: 'packages/domain' },
    { id: 'ui', path: 'packages/ui' },
    { id: 'api', path: 'plugins/demo/app/api', port: 3000 },
    { id: 'web', path: 'plugins/demo/app/web', port: 5173 },
  ],
  edges: [
    { from: 'api', to: 'contract', type: 'imports' as const },
    { from: 'api', to: 'domain', type: 'imports' as const },
    { from: 'web', to: 'ui', type: 'imports' as const },
    { from: 'web', to: 'api', type: 'calls' as const },
  ],
};

it('API가 가져다 쓰는 공용 코드를 옮길 것으로 고른다', () => {
  expect(movable(graph)).toEqual(['packages/contract', 'packages/domain']);
});

it('직접 고른 라이브러리만 이름순으로 뽑는다', () => {
  const report = {
    MIT: [
      { name: 'zod', versions: ['4.6.7'] },
      { name: 'deep-dependency', versions: ['1.0.0'] },
    ],
    'Apache-2.0': [{ name: 'drizzle-orm', versions: ['0.45.4'] }],
  };

  expect(directLicenses(report, new Set(['zod', 'drizzle-orm']))).toEqual([
    { name: 'drizzle-orm', version: '0.45.4', license: 'Apache-2.0' },
    { name: 'zod', version: '4.6.7', license: 'MIT' },
  ]);
});

const input = {
  move: ['packages/domain'],
  env: ['STORAGE', 'DATABASE_URL'],
  libraries: [{ name: 'zod', version: '4.6.7', license: 'MIT' }],
  licenseCounts: { MIT: 119, ISC: 9 },
};

it('옮길 때 볼 내용을 한 문서에 담는다', () => {
  const text = renderHandover({
    ...input,
    results: '## 데모에서 확인한 것\n\n### 맞음\n- 빠르다\n',
  });

  expect(text).toContain('- `packages/domain`');
  expect(text).toContain('| zod | 4.6.7 | MIT |');
  expect(text).toContain('MIT 119, ISC 9');
  expect(text).toContain('- `DATABASE_URL`');
  expect(text).toContain('- 빠르다');
});

it('결과를 읽지 못했으면 빈칸으로 두지 않고 그렇다고 적는다', () => {
  expect(renderHandover({ ...input, results: undefined })).toContain(
    '데모가 꺼져 있어 읽지 못했습니다',
  );
});
