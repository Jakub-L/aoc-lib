import { MinHeap } from "../data-structures";

type GridDijkstraOptions = {
  start?: number[];
  end?: number[];
  allowDiagonals?: boolean;
};

export type Graph = { from: string; to: string; distance: number }[];
type PathfindingNode = { id: string; dist: number };

/**
 * Searches through a graph using Dijkstra's algorithm to find the shortest path between the
 * start and end nodes.
 * @param {Graph} graph - A graph of nodes and edges, represented as an array of graph edges.
 *        Each edge has a `from` ID and a `to` ID with a `distance` between the two nodes.
 *        The graph is directed, i.e. a connection from A to B does not imply a connection
 *        from B to A.
 * @param {string} start - The starting node.
 * @param {string} end - The ending node.
 * @returns {number} The distance between the start and end nodes, or -1 if no path could be found
 */
export const dijkstra = (graph: Graph, start: string, end: string): number => {
  const lookup: Map<string, Map<string, number>> = new Map();
  for (const { from, to, distance } of graph) {
    if (!lookup.has(from)) lookup.set(from, new Map());
    lookup.get(from)!.set(to, distance);
  }

  const visited = new Set<string>();
  const queue = new MinHeap<PathfindingNode>([{ id: start, dist: 0 }], n => n.dist);

  while (!queue.isEmpty) {
    const { id, dist } = queue.pop()!;
    if (id === end) return dist;
    if (visited.has(id)) continue;
    visited.add(id);

    for (const [neighbour, distance] of lookup.get(id)?.entries() ?? []) {
      queue.add({ id: neighbour, dist: dist + distance });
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
  const graph: Graph = [];

  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      for (const [dx, dy] of neighbours) {
        const [xx, yy] = [x + dx, y + dy];
        if (xx < 0 || xx >= grid[0].length || yy < 0 || yy >= grid.length) continue;
        graph.push({
          from: JSON.stringify([y, x]),
          to: JSON.stringify([yy, xx]),
          distance: grid[yy][xx]
        });
      }
    }
  }

  return dijkstra(graph, JSON.stringify(start), JSON.stringify(end));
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
