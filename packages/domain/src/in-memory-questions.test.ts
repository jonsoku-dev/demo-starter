import { describe } from 'vitest';
import { describeQuestionRepository, InMemoryQuestions } from './testing.ts';

describe('InMemoryQuestions', () => {
  describeQuestionRepository(async () => new InMemoryQuestions());
});
