# 모듈 그래프

`demo.graph.json`에서 `pnpm graph`가 만든 파일입니다. 직접 고치지 않습니다.
실선은 코드를 가져오는 관계, 점선은 실행 중에 부르는 관계입니다.

```mermaid
flowchart LR
  contract["contract<br/>packages/contract"]
  domain["domain<br/>packages/domain"]
  ui["ui<br/>packages/ui"]
  api["api<br/>plugins/demo/app/api"]
  web["web<br/>plugins/demo/app/web"]
  api --> domain
  web --> ui
  api --> contract
  web --> contract
  web -.-> api
```
