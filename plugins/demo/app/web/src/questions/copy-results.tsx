import type { Question } from '@demo/contract';
import { Button } from '@demo/ui';
import { useMutation } from '@tanstack/react-query';
import { ClipboardCopy } from 'lucide-react';
import { toMarkdown } from './to-markdown.ts';

export function CopyResults({ questions }: { questions: Question[] }) {
  const copy = useMutation({
    mutationFn: () => navigator.clipboard.writeText(toMarkdown(questions)),
    onSuccess: () => setTimeout(() => copy.reset(), 2000),
  });
  return (
    <div className="flex items-center gap-2">
      {copy.isError && (
        <p role="alert" className="text-sm text-negative">
          복사하지 못했어요
        </p>
      )}
      <Button onClick={() => copy.mutate()}>
        <ClipboardCopy aria-hidden size={18} />
        {copy.isSuccess ? '복사했어요' : '결과 복사'}
      </Button>
    </div>
  );
}
