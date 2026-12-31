import type { AnswerQuestion, Question } from '@demo/contract';
import { Button } from '@demo/ui';
import { Check, X } from 'lucide-react';
import { useAnswerQuestion } from './api.ts';

const results = {
  confirmed: { label: '맞음', Icon: Check, color: 'text-positive' },
  rejected: { label: '틀림', Icon: X, color: 'text-negative' },
};

export const QuestionItem = ({ question: { id, text, answer } }: { question: Question }) => (
  <li className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-3">
    <div className="min-w-0 flex-1 basis-56">
      <p className="wrap-anywhere">{text}</p>
      {answer?.note && <p className="text-sm wrap-anywhere text-text-muted">{answer.note}</p>}
    </div>
    {answer ? <Result result={answer.result} /> : <AnswerButtons id={id} />}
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

function AnswerButtons({ id }: { id: string }) {
  const answer = useAnswerQuestion(id);
  return (
    <div className="flex flex-wrap items-center gap-2">
      {answer.isError && (
        <p role="alert" className="text-sm text-negative">
          {answer.error.message}
        </p>
      )}
      {(['confirmed', 'rejected'] as const).map((result) => {
        const { label, Icon } = results[result];
        return (
          <Button
            key={result}
            disabled={answer.isPending}
            onClick={() => answer.mutate({ result })}
          >
            <Icon aria-hidden size={18} />
            {label}
          </Button>
        );
      })}
    </div>
  );
}
