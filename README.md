# demo-starter

회사에서 할 일을 개인 컴퓨터에서 먼저 시험할 때 쓰는 템플릿입니다. React 19 화면과 NestJS 12 API가 Claude·Codex 플러그인 폴더 안에 함께 들어 있습니다.

## 새 데모 시작하기

Node 22.18 이상(권장 26)과 [GitHub CLI](https://cli.github.com)가 필요합니다.

```bash
gh repo create my-demo --private --template jonsoku-dev/demo-starter --clone
cd my-demo && bash scripts/setup.sh
pnpm dev
```

마지막에 화면과 API의 주소가 나옵니다. 다른 데모가 같은 포트를 쓰고 있으면 다음 빈 포트로 뜹니다.

## 명령

| 명령                | 하는 일                                                             |
| ------------------- | ------------------------------------------------------------------- |
| `pnpm dev`          | 화면과 API를 함께 띄움                                              |
| `pnpm check`        | 린트, 타입, 테스트를 모두 돌림                                      |
| `pnpm format`       | 포맷과 import 순서를 고침                                           |
| `pnpm doctor:local` | 빠진 것과 해결 방법을 알려 줌                                       |
| `pnpm graph`        | `demo.graph.json`을 검사하고 [모듈 그림](docs/graph.md)을 다시 그림 |

## 예제 기능

"이 데모에서 확인할 것"을 적고 맞음·틀림을 남기는 목록입니다. 화면, HTTP API, MCP 도구가 같은 코드를 씁니다. 새 기능은 이 순서로 따라 만들면 됩니다.

1. `packages/domain`: 규칙과 유스케이스, 저장소 포트
2. `packages/contract`: 주고받는 데이터의 모양
3. `plugins/demo/app/api`: HTTP 컨트롤러와 MCP 도구
4. `plugins/demo/app/web`: 화면. 색과 버튼은 `packages/ui`

`pnpm dev`가 켜져 있을 때 에이전트에 연결하려면 이렇게 합니다.

```bash
claude mcp add --transport http demo-dev http://127.0.0.1:3000/mcp
```

## 라이브러리 더하기

자주 쓰는 라이브러리는 버전만 `pnpm-workspace.yaml`에 적어 두었습니다. 필요할 때 이렇게 설치합니다.

```bash
pnpm --filter @demo/web add zustand@catalog:
```

규칙은 [AGENTS.md](AGENTS.md), 결정한 이유는 [docs/adr](docs/adr)에 있습니다.

## GitHub 검사 켜기

모든 PR에서 `pnpm check`를 돌리려면 한 번만 실행합니다.

```bash
mkdir -p .github/workflows && git mv docs/ci/github-actions-ci.yml .github/workflows/ci.yml
git commit -m "ci: run checks on pull requests" && git push
```
