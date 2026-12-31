import type { Question } from './questions.ts';

const groups = [
  { title: '맞음', result: 'confirmed' },
  { title: '틀림', result: 'rejected' },
  { title: '아직', result: undefined },
] as const;

const oneLine = (text: string) => text.replaceAll(/\s+/g, ' ');

/** 회사 PR이나 티켓에 붙여 넣을 글. */
export function toMarkdown(questions: Question[]): string {
  const sections = groups.flatMap(({ title, result }) => {
    const items = questions.filter(({ answer }) => answer?.result === result);
    const lines = items.map(({ text, answer }) =>
      oneLine(`- ${text}${answer?.note ? `: ${answer.note}` : ''}`),
    );
    return lines.length > 0 ? [`### ${title}\n${lines.join('\n')}\n`] : [];
  });
  return ['## 데모에서 확인한 것\n', ...sections].join('\n');
}
