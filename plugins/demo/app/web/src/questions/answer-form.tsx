import type { AnswerQuestion } from '@demo/contract';
import { Button, TextField } from '@demo/ui';
import { type FormEvent, useState } from 'react';
import { useAnswerQuestion } from './api.ts';
import { results } from './results.ts';

const focus = (input: HTMLInputElement | null) => input?.focus();

/** 결과는 고칠 수 없으므로, 고른 뒤 한 번 더 확인하고 남깁니다. */
export function AnswerForm({ id }: { id: string }) {
  const [chosen, setChosen] = useState<AnswerQuestion['result']>();
  const [note, setNote] = useState('');
  const answer = useAnswerQuestion(id);

  if (!chosen) {
    return (
      <div className="flex gap-2">
        {(['confirmed', 'rejected'] as const).map((result) => {
          const { label, Icon } = results[result];
          return (
            <Button key={result} onClick={() => setChosen(result)}>
              <Icon aria-hidden size={18} />
              {label}
            </Button>
          );
        })}
      </div>
    );
  }

  const submit = (event: FormEvent) => {
    event.preventDefault();
    answer.mutate({ result: chosen, note });
  };
  const cancel = () => {
    answer.reset();
    setChosen(undefined);
  };
  return (
    <form onSubmit={submit} className="grid basis-full gap-2">
      <TextField
        ref={focus}
        label="알게 된 것 (선택)"
        maxLength={1000}
        value={note}
        onChange={(event) => setNote(event.target.value)}
      />
      {answer.isError && (
        <p role="alert" className="text-sm text-negative">
          {answer.error.message}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" look="solid" disabled={answer.isPending}>
          {results[chosen].label}으로 남기기
        </Button>
        <Button onClick={cancel}>취소</Button>
      </div>
    </form>
  );
}
