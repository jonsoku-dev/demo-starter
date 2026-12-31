# 0003. 설치된 플러그인은 프로세스 하나로 도구와 화면을 함께 낸다

- 상태: 승인 (2026-12-31)

## 결정

1. `pnpm build`가 API와 MCP 도구를 `dist/plugin.mjs` 하나로, 화면을 `dist/web`으로 묶는다.
2. 에이전트가 `dist/plugin.mjs`를 켜면, 표준 입출력으로 MCP를 말하면서 빈 포트에 화면과 API를 연다.
3. Claude Code와 Codex는 마켓플레이스 파일 하나(`.claude-plugin/marketplace.json`)를 함께 쓴다.

## 이유

- 플러그인은 폴더만 복사되어 설치된다. 그 안에 `node_modules`나 `packages/`가 있다고 믿을 수 없다.
- 프로세스가 하나라서 도구와 화면이 같은 목록을 보고, 에이전트가 끝나면 함께 꺼진다.

## 치르는 값

- 메모리 저장소에서는 에이전트를 두 개 켜면 목록도 두 개다. 함께 쓰려면 `STORAGE=mysql`로 켠다.
