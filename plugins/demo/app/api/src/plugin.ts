// 설치된 플러그인의 시작점. 에이전트와는 표준 입출력으로, 화면과는 HTTP로 이야기합니다.
// 표준 출력은 MCP 전용이므로 여기에 로그를 쓰면 안 됩니다.
import { fileURLToPath } from 'node:url';
import { QuestionService } from '@demo/domain';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { readConfig } from './config.ts';
import { createApp } from './create-app.ts';
import { createMcpServer } from './mcp/create-mcp-server.ts';

const app = await createApp(readConfig(process.env), new URL('drizzle/', import.meta.url), false);
app.useStaticAssets(fileURLToPath(new URL('web', import.meta.url)));
await app.listen(0, '127.0.0.1');
const url = await app.getUrl();

const server = createMcpServer(app.get(QuestionService));
server.registerTool(
  'get_screen_url',
  {
    description: '사람이 브라우저로 열 수 있는 데모 화면의 주소를 알려 줍니다.',
    outputSchema: { url: z.url() },
    annotations: { readOnlyHint: true },
  },
  async () => ({ content: [{ type: 'text', text: url }], structuredContent: { url } }),
);
// 에이전트가 끝나면 화면도 함께 끕니다.
process.stdin.once('end', () => void app.close().then(() => process.exit()));
await server.connect(new StdioServerTransport());
