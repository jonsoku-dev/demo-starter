import { expect, it } from 'vitest';
import type { Question } from './questions.ts';
import { toMarkdown } from './to-markdown.ts';

const question = (text: string, answer: Question['answer']): Question => ({
  id: text,
  text,
  createdAt: '2027-01-04T00:00:00.000Z',
  answer,
});

it('결과별로 모으고 비어 있는 묶음은 뺀다', () => {
  const markdown = toMarkdown([
    question('검색이 1초 안에 끝나나?', { result: 'rejected', note: '평균 1.4초' }),
    question('초성으로 찾나?', null),
    question('한글이 깨지지 않나?', { result: 'rejected', note: '' }),
  ]);

  expect(markdown).toBe(`## 데모에서 확인한 것

### 틀림
- 검색이 1초 안에 끝나나?: 평균 1.4초
- 한글이 깨지지 않나?

### 아직
- 초성으로 찾나?
`);
});

it('줄바꿈이 있어도 한 항목은 한 줄이다', () => {
  expect(toMarkdown([question('가\n나', { result: 'confirmed', note: '1\n\n2' })])).toContain(
    '- 가 나: 1 2\n',
  );
});
