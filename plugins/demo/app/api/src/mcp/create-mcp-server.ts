import {
  addQuestionSchema,
  answerQuestionSchema,
  questionListSchema,
  questionSchema,
} from '@demo/contract';
import type { QuestionService } from '@demo/domain';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { present } from '../present.ts';

const answer = <T extends Record<string, unknown>>(content: T) => ({
  content: [{ type: 'text' as const, text: JSON.stringify(content) }],
  structuredContent: content,
});

/** 화면이 쓰는 것과 같은 유스케이스를 에이전트의 도구로 내놓습니다. */
export function createMcpServer(questions: QuestionService): McpServer {
  const server = new McpServer({ name: 'demo', version: '0.1.0' });

  server.registerTool(
    'list_questions',
    {
      description: '데모에서 확인할 것과 지금까지의 결과를 모두 읽습니다.',
      outputSchema: { questions: questionListSchema },
      annotations: { readOnlyHint: true },
    },
    async () => answer({ questions: (await questions.list()).map(present) }),
  );
  server.registerTool(
    'add_question',
    {
      description: '데모에서 확인할 것을 하나 적습니다.',
      inputSchema: addQuestionSchema,
      outputSchema: questionSchema,
      annotations: { destructiveHint: false },
    },
    async ({ text }) => answer(present(await questions.add(text))),
  );
  server.registerTool(
    'answer_question',
    {
      description:
        '확인한 결과를 남깁니다. 한 번 남기면 고칠 수 없으므로 실제로 확인한 뒤에만 씁니다.',
      inputSchema: answerQuestionSchema.extend({ id: z.string() }),
      outputSchema: questionSchema,
      annotations: { destructiveHint: false },
    },
    async ({ id, result, note }) => answer(present(await questions.answer(id, result, note))),
  );
  return server;
}
