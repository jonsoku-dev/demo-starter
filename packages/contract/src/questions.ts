import { z } from 'zod';

const answerResultSchema = z
  .enum(['confirmed', 'rejected'])
  .describe('confirmed 맞음, rejected 틀림');

export const questionSchema = z.object({
  id: z.string(),
  text: z.string(),
  createdAt: z.iso.datetime(),
  answer: z.object({ result: answerResultSchema, note: z.string() }).nullable(),
});
export const questionListSchema = z.array(questionSchema);

export const addQuestionSchema = z.object({
  text: z.string().describe('데모에서 확인할 것. 맞는지 틀린지 답할 수 있는 한 문장'),
});
export const answerQuestionSchema = z.object({
  result: answerResultSchema,
  note: z.string().max(1000).optional().describe('확인하면서 알게 된 것'),
});

export type Question = z.infer<typeof questionSchema>;
export type AddQuestion = z.infer<typeof addQuestionSchema>;
export type AnswerQuestion = z.infer<typeof answerQuestionSchema>;
