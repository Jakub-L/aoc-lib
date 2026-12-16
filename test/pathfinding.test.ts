import { dijkstra, getNeighbours, gridDijkstra } from "../src/pathfinding/dijkstra";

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
