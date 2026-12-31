import { request } from 'node:http';
import { questionListSchema, questionSchema } from '@demo/contract';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import type { INestApplication } from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { readConfig } from './config.ts';
import { createApp } from './create-app.ts';

const migrations = new URL('../drizzle/', import.meta.url);
let app: INestApplication;
let url: string;

beforeEach(async () => {
  app = await createApp(readConfig({}), migrations, false);
  await app.listen(0, '127.0.0.1');
  url = await app.getUrl();
});

afterEach(() => app.close());

const post = (path: string, body: unknown) =>
  fetch(`${url}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });

const list = async () =>
  questionListSchema.parse(await (await fetch(`${url}/api/questions`)).json());

const connectMcp = async () => {
  const client = new Client({ name: 'test', version: '1.0.0' });
  await client.connect(new StreamableHTTPClientTransport(new URL(`${url}/mcp`)));
  return client;
};

describe('HTTP', () => {
  it('확인할 것을 적고 결과를 남긴다', async () => {
    const created = await post('/api/questions', { text: '검색이 빠른가?' });
    expect(created.status).toBe(201);
    const { id } = questionSchema.parse(await created.json());

    const answered = await post(`/api/questions/${id}/answer`, { result: 'confirmed' });

    expect(answered.status).toBe(200);
    expect(await list()).toMatchObject([{ id, answer: { result: 'confirmed', note: '' } }]);
  });

  it('잘못된 요청을 종류에 맞는 상태로 거부한다', async () => {
    const { id } = questionSchema.parse(
      await (await post('/api/questions', { text: '질문' })).json(),
    );
    await post(`/api/questions/${id}/answer`, { result: 'confirmed' });

    const statuses = await Promise.all([
      post('/api/questions', {}),
      post('/api/questions', { text: ' ' }),
      post('/api/questions/none/answer', { result: 'confirmed' }),
      post(`/api/questions/${id}/answer`, { result: 'rejected' }),
    ]).then((all) => all.map((response) => response.status));

    expect(statuses).toEqual([400, 400, 404, 409]);
  });

  it('다른 이름으로 들어온 요청은 막는다', async () => {
    const status = await new Promise((done, fail) => {
      request(`${url}/api/questions`, { headers: { host: 'evil.example' } }, (response) => {
        response.resume();
        done(response.statusCode);
      })
        .on('error', fail)
        .end();
    });
    expect(status).toBe(403);
  });
});

describe('MCP', () => {
  it('화면과 같은 목록을 읽고 고친다', async () => {
    await post('/api/questions', { text: '화면에서 적은 것' });
    const client = await connectMcp();

    const { tools } = await client.listTools();
    expect(tools.map((tool) => tool.name)).toEqual([
      'list_questions',
      'add_question',
      'answer_question',
    ]);

    const added = await client.callTool({
      name: 'add_question',
      arguments: { text: '에이전트가 적은 것' },
    });
    const { id } = questionSchema.parse(added.structuredContent);
    await client.callTool({
      name: 'answer_question',
      arguments: { id, result: 'rejected', note: '안 됨' },
    });

    expect(await list()).toMatchObject([
      { text: '화면에서 적은 것', answer: null },
      { text: '에이전트가 적은 것', answer: { result: 'rejected', note: '안 됨' } },
    ]);
    await client.close();
  });

  it('실패한 이유를 에이전트에게 알려 준다', async () => {
    const client = await connectMcp();

    const result = await client.callTool({
      name: 'answer_question',
      arguments: { id: 'none', result: 'confirmed' },
    });

    expect(result.isError).toBe(true);
    expect(JSON.stringify(result.content)).toContain('찾을 수 없습니다');
    await client.close();
  });
});
