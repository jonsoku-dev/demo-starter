import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { AddQuestion } from './questions/add-question.tsx';
import { QuestionList } from './questions/question-list.tsx';

export function App() {
  const [client] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: false } } }),
  );
  return (
    <QueryClientProvider client={client}>
      <main className="mx-auto grid max-w-2xl gap-6 px-4 py-10">
        <h1 className="text-2xl font-semibold">이 데모에서 확인할 것</h1>
        <AddQuestion />
        <QuestionList />
      </main>
    </QueryClientProvider>
  );
}
