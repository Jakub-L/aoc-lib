import { MinHeap } from "../data-structures/min-heap";

export type AStarGraph<T> = {
  from: T;
  to: T;
  distance: number;
}[];

type AStarOptions<T> = {
  graph: AStarGraph<T>;
  start: T;
  end: T;
  heuristic: (node: T) => number;
  getId?: (node: T) => string;
};

type AStarNode = {
  id: string;
  dist: number;
  heur: number;
};

export const aStar = <T>(options: AStarOptions<T>): number => {
  const { graph, start, end, getId = (node: T) => JSON.stringify(node), heuristic } = options;

  const nodes = new Map<string, T>();
  const lookup: Map<string, Map<string, number>> = new Map();
  for (const { from, to, distance } of graph) {
    const fromId = getId(from);
    const toId = getId(to);
    nodes.set(fromId, from);
    nodes.set(toId, to);
    if (!lookup.has(fromId)) lookup.set(fromId, new Map());
    lookup.get(fromId)!.set(toId, distance);
  }

  const endId = getId(end);
  const visitedIds = new Set<string>();
  const queue = new MinHeap<AStarNode>(
    [{ id: getId(start), dist: 0, heur: heuristic(start) }],
    n => n.dist + n.heur
  );

  while (!queue.isEmpty) {
    const { id, dist } = queue.pop()!;
    if (id === endId) return dist;
    if (visitedIds.has(id)) continue;
    visitedIds.add(id);

    for (const [neighbourId, distance] of lookup.get(id)?.entries() ?? []) {
      const neighbour = nodes.get(neighbourId)!;
      queue.add({ id: neighbourId, dist: dist + distance, heur: heuristic(neighbour) });
    }
  }

  return -1;
};
