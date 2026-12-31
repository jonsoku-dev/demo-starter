import {
  type AddQuestion,
  type AnswerQuestion,
  addQuestionSchema,
  answerQuestionSchema,
  type Question,
} from '@demo/contract';
import { QuestionService } from '@demo/domain';
import { Body, Controller, Get, HttpCode, Inject, Param, Post } from '@nestjs/common';
import { present } from '../present.ts';
import { ZodPipe } from './zod.pipe.ts';

@Controller('questions')
export class QuestionsController {
  readonly #questions: QuestionService;

  constructor(@Inject(QuestionService) questions: QuestionService) {
    this.#questions = questions;
  }

  @Get()
  async list(): Promise<Question[]> {
    return (await this.#questions.list()).map(present);
  }

  @Post()
  async add(@Body(new ZodPipe(addQuestionSchema)) { text }: AddQuestion): Promise<Question> {
    return present(await this.#questions.add(text));
  }

  @Post(':id/answer')
  @HttpCode(200)
  async answer(
    @Param('id') id: string,
    @Body(new ZodPipe(answerQuestionSchema)) { result, note }: AnswerQuestion,
  ): Promise<Question> {
    return present(await this.#questions.answer(id, result, note));
  }
}
