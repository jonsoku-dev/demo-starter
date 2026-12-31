import { Button } from '@demo/ui';
import { useQuery } from '@tanstack/react-query';
import { questionsQuery } from './api.ts';
import { CopyResults } from './copy-results.tsx';
import { QuestionItem } from './question-item.tsx';

export function QuestionList() {
  const questions = useQuery(questionsQuery);

  // 이미 받은 목록이 있으면, 잠깐 끊겨도 그대로 보여 줍니다.
  if (!questions.data) {
    if (questions.isPending) return <p className="text-text-muted">불러오고 있어요</p>;
    return (
      <div role="alert" className="grid justify-items-start gap-3">
        <p>목록을 불러오지 못했어요. API가 켜져 있는지 확인해 주세요.</p>
        <Button onClick={() => void questions.refetch()}>다시 시도</Button>
      </div>
    );
  }
  if (questions.data.length === 0) {
    return (
      <p className="text-text-muted">
        아직 적은 것이 없어요. 이 데모로 답을 얻고 싶은 것을 하나 적어 보세요.
      </p>
    );
  }
  return (
    <section className="grid gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-text-muted">
          {questions.data.filter(({ answer }) => !answer).length}개 남음
        </p>
        <CopyResults questions={questions.data} />
      </div>
      <ul>
        {questions.data.map((question) => (
          <QuestionItem key={question.id} question={question} />
        ))}
      </ul>
    </section>
  );
}
