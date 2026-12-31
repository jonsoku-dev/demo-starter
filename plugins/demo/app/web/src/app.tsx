import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { readHealth } from './health.ts';

export function App() {
  const [client] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: false } } }),
  );
  return (
    <QueryClientProvider client={client}>
      <main className="mx-auto grid min-h-dvh max-w-xl content-center gap-3 p-6">
        <h1 className="text-2xl font-semibold">데모 스타터</h1>
        <HealthStatus />
      </main>
    </QueryClientProvider>
  );
}

function HealthStatus() {
  const health = useQuery({ queryKey: ['health'], queryFn: readHealth });

  if (health.isSuccess) return <p className="text-text-muted">API에 연결됐어요</p>;
  if (health.isFetching) return <p className="text-text-muted">API를 확인하고 있어요</p>;
  return (
    <div role="alert" className="grid justify-items-start gap-3">
      <p>API에 연결하지 못했어요. pnpm dev를 실행한 터미널을 확인해 주세요.</p>
      <button
        type="button"
        className="rounded-md border border-border px-4 py-2"
        onClick={() => void health.refetch()}
      >
        다시 시도
      </button>
    </div>
  );
}
