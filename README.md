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
| `pnpm build`        | 설치할 플러그인을 묶음                                              |
| `pnpm check`        | 린트, 타입, 테스트를 모두 돌림                                      |
| `pnpm format`       | 포맷과 import 순서를 고침                                           |
| `pnpm db:up`        | MySQL 8.0과 Redis 6.2를 켬. 끄기는 `pnpm db:down`                   |
| `pnpm test:db`      | 진짜 MySQL과 Redis에서 저장소를 검사함                              |
| `pnpm handover`     | 회사로 옮길 때 볼 `HANDOVER.md`를 만듦                              |
| `pnpm doctor:local` | 빠진 것과 해결 방법을 알려 줌                                       |
| `pnpm graph`        | `demo.graph.json`을 검사하고 [모듈 그림](docs/graph.md)을 다시 그림 |

## 환경변수

기본값으로 바로 뜹니다. 바꾸고 싶을 때만 `cp .env.example .env`로 복사해서 고칩니다. 잘못 적으면 API가 켜지지 않고 어떤 값이 틀렸는지 알려 줍니다.

비밀값은 관리 도구로 `pnpm dev`를 실행할 때 넣으면 파일에 남지 않습니다. 밖에서 넣은 값이 `.env`보다 우선합니다.

## 끈 뒤에도 내용 남기기

기본은 메모리라서 끄면 사라집니다. 남기려면 Docker로 MySQL 8.0을 켭니다. Redis 6.2 캐시까지 쓰려면 `STORAGE=mysql-redis`로 띄웁니다.

```bash
pnpm db:up
STORAGE=mysql pnpm dev
```

- 표를 고치려면 `plugins/demo/app/api/src/storage/schema.ts`를 고치고 `pnpm db:generate`를 실행합니다. 켤 때 자동으로 반영됩니다.
- `pnpm test:db`는 따로 띄운 테스트용 MySQL과 Redis에서 저장소를 검사합니다. 개발하던 내용은 건드리지 않습니다.
- 3306 포트를 이미 쓰고 있으면 `MYSQL_PORT=3316 pnpm db:up`으로 켜고 `DATABASE_URL`의 포트도 바꿉니다. Redis는 `REDIS_PORT`와 `REDIS_URL`입니다.
- 설치한 플러그인에서도 쓰려면 `STORAGE=mysql`을 정한 터미널에서 에이전트를 켭니다. 에이전트를 여러 개 켜도 같은 목록을 봅니다.

## 예제 기능

"이 데모에서 확인할 것"을 적고 맞음·틀림을 남기는 목록입니다. "결과 복사"로 회사 PR이나 티켓에 붙여 넣을 글을 얻습니다. 화면, HTTP API, MCP 도구가 같은 코드를 씁니다. 새 기능은 이 순서로 따라 만들면 됩니다.

1. `packages/domain`: 규칙과 유스케이스, 저장소 포트
2. `packages/contract`: 주고받는 데이터의 모양
3. `plugins/demo/app/api`: HTTP 컨트롤러와 MCP 도구
4. `plugins/demo/app/web`: 화면. 색과 버튼은 `packages/ui`

`pnpm dev`가 켜져 있을 때 에이전트에 연결하려면 이렇게 합니다.

```bash
claude mcp add --transport http demo-dev http://127.0.0.1:3000/mcp
```

## 플러그인으로 설치하기

`pnpm build`가 화면, API, MCP 도구를 `plugins/demo/dist`에 묶습니다. 설치한 사람은 Node만 있으면 되고, 각자의 컴퓨터에서 돕니다.

```bash
pnpm build
claude plugin marketplace add . && claude plugin install demo@demo-starter
codex plugin marketplace add "$PWD" && codex plugin add demo@demo-starter
```

- 설치한 뒤 "데모 화면 열어 줘"라고 하면 주소를 알려 줍니다.
- 데모를 여러 개 설치하려면 `.claude-plugin/marketplace.json`과 두 `plugin.json`의 `name`을 데모마다 다르게 적습니다.
- 고친 것을 다시 설치하려면 두 `plugin.json`의 `version`을 함께 올립니다.
- `dist`는 git에 넣지 않습니다. GitHub 주소로 바로 설치하게 하려면 `git add -f plugins/demo/dist`로 넣습니다.

## Go나 Rust 서비스 붙이기

서버의 기본은 NestJS입니다. 실행 파일 하나로 나눠 줄 CLI나 요청이 아주 많은 작은 서버는 Go, CPU를 많이 쓰는 처리는 Rust로 더합니다. 쓰지 않는 데모에는 설치할 것이 없습니다.

1. `services/<이름>`에 코드와 `package.json`을 둡니다. `dev`는 `go run .`이나 `cargo run`이고, 서버는 `PORT` 환경변수의 포트를 엽니다.
2. `demo.graph.json`에 노드와 `api`에서 가는 `calls` 선을 더하고 `pnpm install && pnpm graph`를 실행합니다.
3. `pnpm dev`가 서비스를 먼저 띄우고 API에 `<이름>_URL`로 주소를 알려 줍니다. `src/config.ts`에 그 이름을 더해 읽습니다.

주고받는 모양은 계약에서 JSON Schema로 뽑습니다.

```bash
cd packages/contract && node -e "Promise.all([import('./src/index.ts'), import('zod')]).then(([c, { z }]) => console.log(JSON.stringify(z.toJSONSchema(c.questionSchema), null, 2)))"
```

## 회사로 옮기기

`pnpm dev`를 켠 채로 `pnpm handover`를 실행합니다. 옮길 코드, 회사 것으로 바꿀 부분, 환경변수 이름, 라이브러리와 라이선스, 확인한 결과가 `HANDOVER.md`에 담깁니다. 결과에 회사 이야기가 섞일 수 있어 git에는 넣지 않습니다.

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
