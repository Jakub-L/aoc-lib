import { MinHeap } from "../data-structures";

export type DijkstraGraph<T> = { from: T; to: T; distance: number }[];
type DijkstraNode = { id: string; dist: number };

type DijkstraOptions<T> = {
  graph: DijkstraGraph<T>;
  start: T;
  end: T;
  getId?: (node: T) => string;
};

type GridDijkstraOptions = {
  start?: number[];
  end?: number[];
  allowDiagonals?: boolean;
};

/**
 * Searches through a graph using Dijkstra's algorithm to find the shortest path between the
 * start and end nodes.
 * @param {DijkstraOptions<T>} options - Options for the search
 * @param {DijkstraGraph<T>} options.graph - A graph of nodes and edges, represented as an array of graph edges.
 *        Each edge has a `from` node and a `to` node with a `distance` between the two nodes.
 *        The graph is directed, i.e. a connection from A to B does not imply a connection
 *        from B to A.
 * @param {T} options.start - The starting node.
 * @param {T} options.end - The ending node.
 * @param {(node: T) => string} [options.getId] - A function to get the ID of a node. Defaults to JSON.stringify.
 * @returns {number} The distance between the start and end nodes, or -1 if no path could be found
 */
export const dijkstra = <T>(options: DijkstraOptions<T>): number => {
  const { graph, start, end, getId = (node: T) => JSON.stringify(node) } = options;
  const lookup: Map<string, Map<string, number>> = new Map();
  for (const { from, to, distance } of graph) {
    if (!lookup.has(getId(from))) lookup.set(getId(from), new Map());
    lookup.get(getId(from))!.set(getId(to), distance);
  }

  const endId = getId(end);
  const visitedIds = new Set<string>();
  const queue = new MinHeap<DijkstraNode>([{ id: getId(start), dist: 0 }], n => n.dist);

  while (!queue.isEmpty) {
    const { id, dist } = queue.pop()!;
    if (id === endId) return dist;
    if (visitedIds.has(id)) continue;
    visitedIds.add(id);

    for (const [neighbourId, distance] of lookup.get(id)?.entries() ?? []) {
      queue.add({ id: neighbourId, dist: dist + distance });
    }
  }

  return -1;
};

/**
 * Searches through a grid of numbers using Dijkstra's algorithm to find the shortest path between
 * the start and end. Assumes only vertical and horizontal movement is allowed.
 * @param {number[][]} grid - 2D array of numbers representing the cost to enter a grid point
 * @param {GridDijkstraOptions} options - Options for the search
 * @param {number[]} [options.start=[0,0]] - The starting coordinates of the search [y, x]
 * @param {number[]} [options.end=[grid.length - 1, grid[0].length - 1]] - The end coordinates of the search [y, x]
 * @param {boolean} [options.allowDiagonals=false] - Whether or not to allow diagonal movement
 * @returns {number} The distance from start to end, or -1 if no path could be found
 */
export const gridDijkstra = (grid: number[][], options: GridDijkstraOptions = {}): number => {
  const {
    start = [0, 0],
    end = [grid.length - 1, grid[0].length - 1],
    allowDiagonals = false
  } = options;
  const neighbours = getNeighbours(allowDiagonals);
  const graph: DijkstraGraph<number[]> = [];

  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      for (const [dx, dy] of neighbours) {
        const [xx, yy] = [x + dx, y + dy];
        if (xx < 0 || xx >= grid[0].length || yy < 0 || yy >= grid.length) continue;
        graph.push({
          from: [y, x],
          to: [yy, xx],
          distance: grid[yy][xx]
        });
      }
    }
  }

  return dijkstra({ graph, start, end });
};

/**
 * Returns an array of neighbouring coordinates for a given cell, optionally including diagonals.
 * @param allowDiagonals - Whether or not to include diagonal neighbours.
 * @returns An array of neighbouring coordinates.
 */
export const getNeighbours = (allowDiagonals: boolean) => {
  // prettier-ignore
  return allowDiagonals
    ? [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]]
    : [[-1, 0], [0, -1], [0, 1], [1, 0]];
};
