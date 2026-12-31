import { createApp } from './create-app.ts';

const app = await createApp({ logger: ['error', 'warn'] });
// 로그인이 없는 데모이므로 이 컴퓨터에서만 접속할 수 있게 합니다.
await app.listen(Number(process.env.PORT ?? 3000), '127.0.0.1');
