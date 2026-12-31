// 데모를 회사로 옮길 때 볼 HANDOVER.md를 만듭니다. pnpm dev가 켜져 있으면 확인한 결과도 담습니다.
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseEnv } from 'node:util';
import { questionListSchema, toMarkdown } from '@demo/contract';
import { directLicenses, type LicenseReport, movable, renderHandover } from './handover.ts';
import { readDependencies, readGraph, root } from './workspace.ts';

async function readResults(): Promise<string | undefined> {
  const url = process.env.API_URL ?? 'http://127.0.0.1:3000';
  try {
    const response = await fetch(new URL('/api/questions', url));
    return toMarkdown(questionListSchema.parse(await response.json()));
  } catch {
    console.warn(`! ${url}에서 결과를 읽지 못해 빼고 만듭니다. 다른 주소면 API_URL로 알려 주세요.`);
    return undefined;
  }
}

const licenses = spawnSync('pnpm', ['-r', 'licenses', 'list', '--prod', '--json'], {
  cwd: root,
  encoding: 'utf8',
  maxBuffer: 32 * 1024 * 1024,
});
if (licenses.status !== 0) throw new Error(licenses.stderr || licenses.stdout);
const report: LicenseReport = JSON.parse(licenses.stdout);

writeFileSync(
  join(root, 'HANDOVER.md'),
  renderHandover({
    move: movable(readGraph()),
    env: Object.keys(parseEnv(readFileSync(join(root, '.env.example'), 'utf8'))),
    libraries: directLicenses(report, readDependencies()),
    licenseCounts: Object.fromEntries(
      Object.entries(report).map(([license, packages]) => [license, packages.length]),
    ),
    results: await readResults(),
  }),
);
console.log('✓ HANDOVER.md를 만들었습니다');
