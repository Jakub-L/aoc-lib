import { aStar } from "../src/pathfinding/a-star";
import { dijkstra, getNeighbours, gridDijkstra } from "../src/pathfinding/dijkstra";

describe("aStar", () => {
  const graph = [
    { from: "A", to: "B", distance: 5 },
    { from: "A", to: "C", distance: 1 },
    { from: "C", to: "B", distance: 1 }
  ];

  it("matches Dijkstra with a zero heuristic", () => {
    const options = { graph, start: "A", end: "B" };
    expect(aStar({ ...options, heuristic: () => 0 })).toBe(2);
    expect(dijkstra(options)).toBe(2);
  });

  it("can return a different distance from Dijkstra with an overestimating heuristic", () => {
    const options = { graph, start: "A", end: "B" };
    const heuristic = (node: string) => (node === "C" ? 10 : 0);

    expect(dijkstra(options)).toBe(2);
    expect(aStar({ ...options, heuristic })).toBe(5);
  });

  it("uses an admissible heuristic to skip a detour while finding the shortest distance", () => {
    const graph = [
      { from: "A", to: "B", distance: 5 },
      { from: "A", to: "C", distance: 1 },
      { from: "C", to: "D", distance: 1 },
      { from: "D", to: "B", distance: 10 },
      { from: "A", to: "E", distance: 2 },
      { from: "E", to: "B", distance: 1 }
    ];
    const options = { graph, start: "A", end: "B" };
    const zeroHeuristic = jest.fn((_node: string) => 0);
    const heuristic = jest.fn((node: string) => (node === "C" ? 3 : 0));

    expect(aStar({ ...options, heuristic: zeroHeuristic })).toBe(3);
    expect(zeroHeuristic).toHaveBeenCalledWith("D");
    expect(aStar({ ...options, heuristic })).toBe(3);
    expect(heuristic).not.toHaveBeenCalledWith("D");
  });

  it("returns -1 if the target is unreachable", () => {
    expect(aStar({ graph, start: "B", end: "A", heuristic: () => 0 })).toBe(-1);
  });

  it("returns zero if the start is the target", () => {
    expect(aStar({ graph, start: "A", end: "A", heuristic: () => 0 })).toBe(0);
  });
});

describe("dijkstra", () => {
  describe("dijkstra", () => {
    const stringGraph = [
      { from: "A", to: "B", distance: 5 },
      { from: "A", to: "C", distance: 1 },
      { from: "C", to: "B", distance: 1 }
    ];
    const pointGraph = [
      { from: [0, 0], to: [1, 0], distance: 1 },
      { from: [0, 0], to: [0, 1], distance: 1 },
      { from: [1, 0], to: [1, 1], distance: 1 },
      { from: [0, 1], to: [1, 1], distance: 1 }
    ];

    it("calculates the shortest distance", () => {
      expect(dijkstra({ graph: stringGraph, start: "A", end: "B" })).toBe(2);
    });
    it("returns -1 if the target is unreachable", () => {
      expect(dijkstra({ graph: stringGraph, start: "A", end: "D" })).toBe(-1);
    });
    it("returns -1 if the start is not in graph", () => {
      expect(dijkstra({ graph: stringGraph, start: "D", end: "B" })).toBe(-1);
    });
    it("allows non-string types for nodes", () => {
      expect(dijkstra({ graph: pointGraph, start: [0, 0], end: [1, 1] })).toBe(2);
    });
    it("allows custom getId function", () => {
      expect(
        dijkstra({
          graph: pointGraph,
          start: [0, 0],
          end: [1, 1],
          getId: node => node.toString()
        })
      ).toBe(2);
    });
  });

  describe("getNeighbours", () => {
    it("returns 4 neighbours if allowDiagonals is false", () => {
      expect(getNeighbours(false)).toHaveLength(4);
    });
    it("returns 8 neighbours if allowDiagonals is true", () => {
      expect(getNeighbours(true)).toHaveLength(8);
    });
  });

  describe("gridDijkstra", () => {
    it("calculates distance if not allowed diagonal movement", () => {
      const grid = [
        [0, 1, 1],
        [5, 5, 1],
        [1, 1, 1]
      ];
      expect(gridDijkstra(grid)).toBe(4);
    });
    it("calculates distance if allowed diagonal movement", () => {
      const grid = [
        [0, 1, 1],
        [5, 5, 1],
        [1, 1, 1]
      ];
      const options = { allowDiagonals: true };
      expect(gridDijkstra(grid, options)).toBe(3);
    });
    it("returns -1 if target is outside the grid", () => {
      const grid = [
        [0, 1, 1],
        [5, 5, 1],
        [1, 1, 1]
      ];
      const options = { end: [5, 5] };
      expect(gridDijkstra(grid, options)).toBe(-1);
    });
    it("allows custom starting position", () => {
      const grid = [
        [0, 1, 1],
        [5, 5, 1],
        [1, 1, 1]
      ];
      const options = { start: [0, 1] };
      expect(gridDijkstra(grid, options)).toBe(3);
    });
    it("allows custom target position", () => {
      const grid = [
        [0, 1, 1],
        [5, 5, 1],
        [1, 1, 1]
      ];
      const options = { end: [1, 1] };
      expect(gridDijkstra(grid, options)).toBe(6);
    });
  });
});
