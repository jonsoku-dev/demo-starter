// 설치된 플러그인에는 node_modules가 없으므로, 필요한 코드를 파일 하나로 묶습니다.
import { cpSync } from 'node:fs';
import { build } from 'esbuild';

await build({
  entryPoints: ['src/plugin.ts'],
  outfile: '../../dist/plugin.mjs',
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  // Nest가 설치되어 있을 때만 불러오는, 이 데모가 쓰지 않는 패키지입니다.
  external: ['@nestjs/microservices', '@nestjs/websockets', 'class-transformer', 'class-validator'],
  banner: {
    js: "import { createRequire as bundleRequire } from 'node:module'; const require = bundleRequire(import.meta.url);",
  },
});
cpSync('drizzle', '../../dist/drizzle', { recursive: true });
