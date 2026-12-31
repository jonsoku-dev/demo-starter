import {
  type AddQuestion,
  type AnswerQuestion,
  type Question,
  questionListSchema,
  questionSchema,
} from '@demo/contract';
import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query';

async function call(path: string, body?: unknown): Promise<unknown> {
  const response = await fetch(`/api/questions${path}`, {
    ...(body !== undefined && {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    }),
  });
  if (response.ok) return response.json();
  const { message } = await response.json().catch(() => ({ message: undefined }));
  throw new Error(message ?? 'API에 연결하지 못했어요');
}

export const questionsQuery = queryOptions({
  queryKey: ['questions'],
  queryFn: async (): Promise<Question[]> => questionListSchema.parse(await call('')),
  // 에이전트가 MCP로 고친 것도 보이게 합니다.
  refetchInterval: 3000,
});

function useQuestionMutation<T>(send: (input: T) => Promise<unknown>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (input: T) => questionSchema.parse(await send(input)),
    onSuccess: () => client.invalidateQueries({ queryKey: questionsQuery.queryKey }),
  });
}

export const useAddQuestion = () => useQuestionMutation((body: AddQuestion) => call('', body));

export const useAnswerQuestion = (id: string) =>
  useQuestionMutation((body: AnswerQuestion) => call(`/${encodeURIComponent(id)}/answer`, body));
