import type { Graph } from './graph.ts';

/** `pnpm licenses list --json`의 모양. */
export type LicenseReport = Record<string, { name: string; versions: string[] }[]>;
type Library = { name: string; version: string; license: string };

type Handover = {
  move: string[];
  env: string[];
  libraries: Library[];
  licenseCounts: Record<string, number>;
  results: string | undefined;
};

/** API가 import하는 packages의 경로. 화면만 쓰는 것은 회사 화면으로 바뀌므로 뺍니다. */
export function movable({ nodes, edges }: Graph): string[] {
  const used = new Set(
    edges.filter(({ from, type }) => from === 'api' && type === 'imports').map(({ to }) => to),
  );
  return nodes.filter(({ id }) => used.has(id)).map(({ path }) => path);
}

export const directLicenses = (report: LicenseReport, direct: Set<string>): Library[] =>
  Object.entries(report)
    .flatMap(([license, packages]) =>
      packages
        .filter(({ name }) => direct.has(name))
        .map(({ name, versions }) => ({ name, version: versions.join(', '), license })),
    )
    .toSorted((a, b) => a.name.localeCompare(b.name));

const codeList = (items: string[]) => items.map((item) => `- \`${item}\``).join('\n');

export const renderHandover = ({ move, env, libraries, licenseCounts, results }: Handover) =>
  `# 회사로 옮기기

> 개인 저장소의 코드를 회사로 가져가도 되는지 회사 규정을 먼저 확인하세요.

## 그대로 옮길 코드

테스트도 함께 옮깁니다. 화면, DB, 프레임워크를 모르는 코드입니다.

${codeList(move)}

## 회사 것으로 바꿀 부분

- 저장소: \`plugins/demo/app/api/src/storage\`. 회사 DB에 맞춘 구현도 \`describeQuestionRepository\`를 통과해야 합니다.
- 마이그레이션: 켤 때 자동으로 돌리지 말고 배포 단계로 옮깁니다.
- 로그인과 권한: 이 데모에는 없습니다. \`create-app.ts\`의 localhost 제한을 회사 인증으로 바꿉니다.
- 디자인: \`packages/ui/src/styles.css\`의 색과 버튼을 회사 것으로 바꿉니다.

## 필요한 환경변수

값은 적지 않습니다.

${codeList(env)}

## 쓴 라이브러리

| 이름 | 버전 | 라이선스 |
| --- | --- | --- |
${libraries.map(({ name, version, license }) => `| ${name} | ${version} | ${license} |`).join('\n')}

딸려 온 것까지 모두 세면: ${Object.entries(licenseCounts)
    .map(([license, count]) => `${license} ${count}`)
    .join(', ')}

${results ?? '## 데모에서 확인한 것\n\n데모가 꺼져 있어 읽지 못했습니다. `pnpm dev`를 켠 채로 `pnpm handover`를 다시 실행하세요.\n'}`;
