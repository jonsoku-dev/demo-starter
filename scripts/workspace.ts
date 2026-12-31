import { existsSync, globSync, readFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { type Graph, type Manifest, parseGraph } from './graph.ts';

export const root = resolve(import.meta.dirname, '..');

export const readGraph = (): Graph =>
  parseGraph(readFileSync(join(root, 'demo.graph.json'), 'utf8'));

type PackageJson = {
  name: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
};

/** pnpm-workspace.yaml의 packages와 같은 폴더를 봅니다. */
const readPackages = () =>
  globSync(['packages/*/package.json', 'plugins/*/app/*/package.json', 'services/*/package.json'], {
    cwd: root,
  })
    .toSorted()
    .map((file) => ({
      path: dirname(file).split(sep).join('/'),
      json: JSON.parse(readFileSync(join(root, file), 'utf8')) as PackageJson,
    }));

/** 실행할 때 쓰는 바깥 라이브러리의 이름. */
export const readDependencies = (): Set<string> =>
  new Set(readPackages().flatMap(({ json }) => Object.keys(json.dependencies ?? {})));

export function readManifests(graph: Graph): Manifest[] {
  const found = readPackages();
  const idOf = (name: string): string => {
    const path = found.find((item) => item.json.name === name)?.path;
    return graph.nodes.find((node) => node.path === path)?.id ?? name;
  };
  return found.map(({ path, json }) => ({
    path,
    imports: Object.entries({ ...json.dependencies, ...json.devDependencies })
      .filter(([, range]) => range.startsWith('workspace:'))
      .map(([name]) => idOf(name)),
  }));
}

export const isInstalled = (): boolean => existsSync(join(root, 'node_modules/.modules.yaml'));
