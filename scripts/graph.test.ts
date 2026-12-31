import { describe, expect, it } from 'vitest';
import { findProblems, type Graph, startOrder, toMermaid } from './graph.ts';

const graph: Graph = {
  nodes: [
    { id: 'web', path: 'web', port: 5173 },
    { id: 'api', path: 'api', port: 3000 },
    { id: 'contract', path: 'contract' },
  ],
  edges: [
    { from: 'web', to: 'api', type: 'calls' },
    { from: 'web', to: 'contract', type: 'imports' },
    { from: 'api', to: 'contract', type: 'imports' },
  ],
};
const manifests = [
  { path: 'web', imports: ['contract'] },
  { path: 'api', imports: ['contract'] },
  { path: 'contract', imports: [] },
];

describe('startOrder', () => {
  it('의존하는 것을 먼저 두고 포트가 있는 것만 고른다', () => {
    expect(startOrder(graph).map((node) => node.id)).toEqual(['api', 'web']);
  });
});

describe('findProblems', () => {
  it('실제 의존과 같으면 문제가 없다', () => {
    expect(findProblems(graph, manifests)).toEqual([]);
  });

  it('순환을 찾는다', () => {
    const edges = [...graph.edges, { from: 'contract', to: 'web', type: 'calls' } as const];
    expect(findProblems({ ...graph, edges }, manifests).join()).toContain('순환');
  });

  it('없는 노드를 가리키는 선을 찾는다', () => {
    const edges = [...graph.edges, { from: 'web', to: 'ghost', type: 'calls' } as const];
    expect(findProblems({ ...graph, edges }, manifests)).toEqual([
      'web → ghost: ghost 노드가 없습니다',
    ]);
  });

  it('그래프에 적지 않은 의존과 폴더를 찾는다', () => {
    const actual = [
      ...manifests.slice(0, 2),
      { path: 'contract', imports: ['api'] },
      { path: 'extra', imports: [] },
    ];
    expect(findProblems(graph, actual)).toEqual([
      'extra: 그래프에 노드가 없습니다',
      'contract → api: 코드에는 있는데 그래프에 없습니다',
    ]);
  });

  it('코드에 없는 의존을 찾는다', () => {
    const actual = [{ path: 'web', imports: [] }, ...manifests.slice(1)];
    expect(findProblems(graph, actual)).toEqual([
      'web → contract: 그래프에는 있는데 코드에 없습니다',
    ]);
  });
});

describe('toMermaid', () => {
  it('호출은 점선, 가져오기는 실선으로 그린다', () => {
    const drawing = toMermaid(graph);
    expect(drawing).toContain('web -.-> api');
    expect(drawing).toContain('web --> contract');
  });
});
