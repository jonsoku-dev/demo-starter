import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { z } from 'zod';
import { root } from './workspace.ts';

const installed = mkdtempSync(join(tmpdir(), 'demo-plugin-'));

// 설치된 플러그인처럼 폴더만 떼어 내서, node_modules 없이도 도는지 봅니다.
beforeAll(() => {
  const build = spawnSync('pnpm', ['build'], { cwd: root, encoding: 'utf8' });
  if (build.status !== 0) throw new Error(build.stdout + build.stderr);
  cpSync(join(root, 'plugins/demo'), installed, {
    recursive: true,
    filter: (path) => path !== join(root, 'plugins/demo/app'),
  });
}, 60_000);

afterAll(() => rmSync(installed, { recursive: true }));

it('폴더만 복사해도 도구와 화면이 같은 목록을 쓴다', async () => {
  const client = new Client({ name: 'test', version: '1.0.0' });
  await client.connect(
    new StdioClientTransport({
      command: process.execPath,
      args: [join(installed, 'dist/plugin.mjs')],
      cwd: installed,
    }),
  );
  await client.callTool({ name: 'add_question', arguments: { text: '설치해도 되나?' } });
  const { structuredContent } = await client.callTool({ name: 'get_screen_url' });
  const { url } = z.object({ url: z.url() }).parse(structuredContent);

  expect(await (await fetch(url)).text()).toContain('<div id="root">');
  expect(await (await fetch(new URL('api/questions', url))).json()).toMatchObject([
    { text: '설치해도 되나?' },
  ]);

  await client.close();
  await expect(fetch(url)).rejects.toThrow('fetch failed');
}, 20_000);
