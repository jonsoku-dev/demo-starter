import { QuestionService } from '@demo/domain';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { All, Controller, Inject, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { createMcpServer } from './create-mcp-server.ts';

@Controller('mcp')
export class McpController {
  readonly #questions: QuestionService;

  constructor(@Inject(QuestionService) questions: QuestionService) {
    this.#questions = questions;
  }

  /** 세션을 두지 않고 요청마다 서버를 새로 만듭니다. 상태는 유스케이스 쪽에만 있습니다. */
  @All()
  async handle(@Req() request: Request, @Res() response: Response): Promise<void> {
    const server = createMcpServer(this.#questions);
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
    response.on('close', () => void server.close());
    await server.connect(transport);
    await transport.handleRequest(request, response, request.body);
  }
}
