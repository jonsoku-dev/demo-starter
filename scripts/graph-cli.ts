import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { findProblems, toMermaid } from './graph.ts';
import { readGraph, readManifests, root } from './workspace.ts';

const file = join(root, 'docs/graph.md');
const graph = readGraph();
const problems = findProblems(graph, readManifests(graph));
const page = `# 모듈 그래프

\`demo.graph.json\`에서 \`pnpm graph\`가 만든 파일입니다. 직접 고치지 않습니다.
실선은 코드를 가져오는 관계, 점선은 실행 중에 부르는 관계입니다.

\`\`\`mermaid
${toMermaid(graph)}
\`\`\`
`;

if (process.argv[2] === 'write') {
  writeFileSync(file, page);
} else if (readFileSync(file, 'utf8') !== page) {
  problems.push('docs/graph.md가 오래됐습니다. pnpm graph를 실행하세요');
}
for (const problem of problems) console.error(`✗ ${problem}`);
if (problems.length > 0) process.exitCode = 1;
else console.log(`✓ 모듈 ${graph.nodes.length}개, 관계 ${graph.edges.length}개`);
