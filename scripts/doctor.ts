export type Computer = { node: string; pnpm: string | undefined; installed: boolean };
type Item = { name: string; fix?: string };

const atLeast = (version: string, major: number, minor: number): boolean => {
  const [a = 0, b = 0] = version.split('.').map(Number);
  return a > major || (a === major && b >= minor);
};

const item = (name: string, ok: boolean, fix: string): Item => (ok ? { name } : { name, fix });

export const diagnose = ({ node, pnpm, installed }: Computer): Item[] => [
  item(
    `Node ${node}`,
    atLeast(node, 22, 18),
    'Node 26을 설치하세요. 22.18보다 낮으면 스크립트가 돌지 않습니다.',
  ),
  item(`pnpm ${pnpm ?? '없음'}`, pnpm !== undefined, 'bash scripts/setup.sh를 실행하세요.'),
  item('패키지 설치', installed, 'pnpm install을 실행하세요.'),
];
