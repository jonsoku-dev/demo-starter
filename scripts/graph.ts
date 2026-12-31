import { z } from 'zod';

const graphSchema = z.strictObject({
  nodes: z.array(
    z.strictObject({
      id: z.string().regex(/^[a-z][a-z0-9_]*$/),
      path: z.string(),
      // 포트가 있는 노드는 pnpm dev가 실행합니다.
      port: z.number().int().positive().optional(),
    }),
  ),
  edges: z.array(
    z.strictObject({ from: z.string(), to: z.string(), type: z.enum(['imports', 'calls']) }),
  ),
});

export type Graph = z.infer<typeof graphSchema>;
type GraphNode = Graph['nodes'][number];

/** 저장소에 실제로 있는 패키지와, 그 패키지가 가져오는 다른 패키지의 노드 id. */
export type Manifest = { path: string; imports: string[] };

export const parseGraph = (text: string): Graph => graphSchema.parse(JSON.parse(text));

/** 의존하는 것이 앞에 오도록 줄을 세웁니다. 순환이 있으면 그 길을 돌려줍니다. */
function sort(graph: Graph): { order: GraphNode[]; cycle?: string[] } {
  const order: GraphNode[] = [];
  const done = new Set<string>();
  let cycle: string[] | undefined;

  const visit = (node: GraphNode, trail: string[]): void => {
    if (done.has(node.id) || cycle) return;
    if (trail.includes(node.id)) {
      cycle = [...trail.slice(trail.indexOf(node.id)), node.id];
      return;
    }
    for (const edge of graph.edges.filter((item) => item.from === node.id)) {
      const next = graph.nodes.find((item) => item.id === edge.to);
      if (next) visit(next, [...trail, node.id]);
    }
    done.add(node.id);
    order.push(node);
  };

  for (const node of graph.nodes) visit(node, []);
  return cycle ? { order, cycle } : { order };
}

export const startOrder = (graph: Graph): (GraphNode & { port: number })[] =>
  sort(graph).order.flatMap((node) => (node.port ? [{ ...node, port: node.port }] : []));

export function findProblems(graph: Graph, manifests: Manifest[]): string[] {
  const problems: string[] = [];
  const ids = new Set(graph.nodes.map((node) => node.id));

  for (const { from, to } of graph.edges) {
    for (const id of [from, to]) {
      if (!ids.has(id)) problems.push(`${from} → ${to}: ${id} 노드가 없습니다`);
    }
  }
  const { cycle } = sort(graph);
  if (cycle) problems.push(`순환: ${cycle.join(' → ')}`);

  for (const { path } of manifests) {
    if (!graph.nodes.some((node) => node.path === path)) {
      problems.push(`${path}: 그래프에 노드가 없습니다`);
    }
  }
  for (const node of graph.nodes) {
    const manifest = manifests.find((item) => item.path === node.path);
    if (!manifest) {
      problems.push(`${node.id}: ${node.path} 폴더에 패키지가 없습니다`);
      continue;
    }
    const drawn = graph.edges
      .filter((edge) => edge.from === node.id && edge.type === 'imports' && ids.has(edge.to))
      .map((edge) => edge.to);
    for (const id of manifest.imports.filter((item) => !drawn.includes(item))) {
      problems.push(`${node.id} → ${id}: 코드에는 있는데 그래프에 없습니다`);
    }
    for (const id of drawn.filter((item) => !manifest.imports.includes(item))) {
      problems.push(`${node.id} → ${id}: 그래프에는 있는데 코드에 없습니다`);
    }
  }
  return problems;
}

export function toMermaid(graph: Graph): string {
  const nodes = graph.nodes.map((node) => `  ${node.id}["${node.id}<br/>${node.path}"]`);
  const edges = graph.edges.map(
    (edge) => `  ${edge.from} ${edge.type === 'calls' ? '-.->' : '-->'} ${edge.to}`,
  );
  return ['flowchart LR', ...nodes, ...edges].join('\n');
}
