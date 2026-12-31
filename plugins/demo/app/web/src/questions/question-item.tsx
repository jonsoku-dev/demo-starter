import type { AnswerQuestion, Question } from '@demo/contract';
import { AnswerForm } from './answer-form.tsx';
import { results } from './results.ts';

export const QuestionItem = ({ question: { id, text, answer } }: { question: Question }) => (
  <li className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-3">
    <div className="min-w-0 flex-1 basis-56">
      <p className="wrap-anywhere">{text}</p>
      {answer?.note && <p className="text-sm wrap-anywhere text-text-muted">{answer.note}</p>}
    </div>
    {answer ? <Result result={answer.result} /> : <AnswerForm id={id} />}
  </li>
);

function Result({ result }: Pick<AnswerQuestion, 'result'>) {
  const { label, Icon, color } = results[result];
  return (
    <span className={`flex items-center gap-1 font-medium ${color}`}>
      <Icon aria-hidden size={18} />
      {label}
    </span>
  );
}
