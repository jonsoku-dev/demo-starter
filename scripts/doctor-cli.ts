import { spawnSync } from 'node:child_process';
import { diagnose } from './doctor.ts';
import { isInstalled, root } from './workspace.ts';

const pnpm = spawnSync('pnpm', ['--version'], { cwd: root, encoding: 'utf8' });
const items = diagnose({
  node: process.versions.node,
  pnpm: pnpm.status === 0 ? pnpm.stdout.trim() : undefined,
  installed: isInstalled(),
});
for (const { name, fix } of items) console.log(fix ? `✗ ${name}\n  → ${fix}` : `✓ ${name}`);
if (items.some((item) => item.fix)) process.exitCode = 1;
