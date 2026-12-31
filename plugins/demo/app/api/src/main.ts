import { readConfig } from './config.ts';
import { createApp } from './create-app.ts';

const config = readConfig(process.env);
const app = await createApp(config, new URL('../drizzle/', import.meta.url));
// 로그인이 없는 데모이므로 이 컴퓨터에서만 접속할 수 있게 합니다.
await app.listen(config.PORT, '127.0.0.1');
