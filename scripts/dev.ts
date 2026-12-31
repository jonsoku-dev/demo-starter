// demo.graph.json의 순서대로 포트가 있는 모듈을 띄웁니다. Ctrl+C로 모두 끕니다.
import { type ChildProcess, spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { startOrder } from './graph.ts';
import { findFreePort, waitForPort } from './ports.ts';
import { readGraph, root } from './workspace.ts';

const envFile = join(root, '.env');
// 이미 정해진 값은 덮어쓰지 않습니다. 밖에서 넣어 준 값이 이깁니다.
if (existsSync(envFile)) process.loadEnvFile(envFile);

const graph = readGraph();
const urls = new Map<string, string>();
const children: ChildProcess[] = [];
const stopped = new AbortController();

function stop(code: number): void {
  if (stopped.signal.aborted) return;
  process.exitCode = code;
  stopped.abort();
  // 손자 프로세스까지 끄려고 그룹에 신호를 보냅니다.
  for (const { pid } of children) {
    try {
      if (pid) process.kill(-pid, 'SIGTERM');
    } catch {
      // 이미 끝난 그룹입니다.
    }
  }
}

process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));

try {
  for (const node of startOrder(graph)) {
    const port = await findFreePort(node.port);
    const env: NodeJS.ProcessEnv = { ...process.env, PORT: String(port) };
    for (const edge of graph.edges.filter((item) => item.from === node.id)) {
      const url = urls.get(edge.to);
      if (url) env[`${edge.to.toUpperCase()}_URL`] = url;
    }
    const child = spawn('pnpm', ['run', 'dev'], {
      cwd: join(root, node.path),
      env,
      stdio: ['ignore', 'inherit', 'inherit'],
      detached: true,
    });
    children.push(child);
    child.once('error', (error) => {
      console.error(`✗ ${node.id}: ${error.message}`);
      stop(1);
    });
    child.once('exit', (code) => {
      if (!stopped.signal.aborted) console.error(`✗ ${node.id}가 멈췄습니다 (${code})`);
      stop(1);
    });
    await waitForPort(port, stopped.signal);
    urls.set(node.id, `http://127.0.0.1:${port}`);
  }
  console.log('\n✓ 준비됐습니다. Ctrl+C로 끕니다.');
  for (const [id, url] of urls) console.log(`  ${id.padEnd(8)} ${url}`);
} catch (error) {
  if (!stopped.signal.aborted) {
    console.error(error);
    stop(1);
  }
}
