import { Button, TextField } from '@demo/ui';
import { type FormEvent, useState } from 'react';
import { useAddQuestion } from './api.ts';

export function AddQuestion() {
  const [text, setText] = useState('');
  const add = useAddQuestion();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    add.mutate({ text }, { onSuccess: () => setText('') });
  };

  return (
    <form onSubmit={submit} className="grid gap-2">
      <div className="flex flex-wrap items-end gap-2">
        <TextField
          label="확인할 것"
          placeholder="예: 1만 건에서도 검색이 1초 안에 끝나나?"
          className="min-w-56 flex-1"
          required
          maxLength={200}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <Button type="submit" look="solid" disabled={add.isPending}>
          더하기
        </Button>
      </div>
      {add.isError && (
        <p role="alert" className="text-sm text-negative">
          {add.error.message}
        </p>
      )}
    </form>
  );
}
