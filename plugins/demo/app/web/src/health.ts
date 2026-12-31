import { type Health, healthSchema } from '@demo/contract';

export async function readHealth(): Promise<Health> {
  const response = await fetch('/api/health');
  if (!response.ok) throw new Error(`API가 ${response.status}로 답했습니다`);
  return healthSchema.parse(await response.json());
}
