import { gcd, LinearEquationSolver, LinearEquationSolutionType, prod, sum } from "../src/math";

describe("sum", () => {
  it("returns 0 for empty array", () => {
    expect(sum([])).toEqual(0);
  });
  it("returns element if given array of length 1", () => {
    expect(sum([1])).toEqual(1);
  });
  it("sums positive integers", () => {
    expect(sum([1, 2, 3])).toEqual(6);
  });
  it("sums positive and negative integers", () => {
    expect(sum([-1, 2, -3])).toEqual(-2);
  });
  it("sums floats", () => {
    expect(sum([1.5, 2.5, 3.5])).toEqual(7.5);
    expect(sum([1.5, -2.5, 3.5])).toEqual(2.5);
  });
});

describe("prod", () => {
  it("returns 0 for empty array", () => {
    expect(prod([])).toEqual(1);
  });
  it("returns element if given array of length 1", () => {
    expect(prod([5])).toEqual(5);
  });
  it("sums positive integers", () => {
    expect(prod([8, 3, 5])).toEqual(120);
  });
  it("sums positive and negative integers", () => {
    expect(prod([-3, 2, -5])).toEqual(30);
    expect(prod([3, 2, -5])).toEqual(-30);
    expect(prod([3, 2, 5])).toEqual(30);
  });
  it("sums floats", () => {
    expect(prod([1.5, 2.5, 3.5])).toEqual(13.125);
    expect(prod([1.5, -2.5, 3.5])).toEqual(-13.125);
  });
});

describe("gcd", () => {
  it("returns 1 for coprime numbers", () => {
    expect(gcd(5, 7)).toEqual(1);
  });
  it("returns 1 for 1 and any number", () => {
    expect(gcd(1, 7)).toEqual(1);
  });
  it("returns largest number if one is multiple of the other", () => {
    expect(gcd(5, 10)).toEqual(5);
  });
  it("returns gcd for two numbers", () => {
    expect(gcd(12, 18)).toEqual(6);
  });
  it("returns the number if both are equal", () => {
    expect(gcd(5, 5)).toEqual(5);
  });
  it("returns positive gcd for negative numbers", () => {
    expect(gcd(-12, 18)).toEqual(6);
    expect(gcd(12, -18)).toEqual(6);
    expect(gcd(-12, -18)).toEqual(6);
  });
  it("returns the same gcd regardless of order", () => {
    expect(gcd(12, 18)).toEqual(gcd(18, 12));
  });
  it("returns gcd for floats", () => {
    expect(gcd(1.5, 4.5)).toEqual(1.5);
  });
});

describe("LinearEquationSolver", () => {
  describe("constructor", () => {
    it("copies the input arrays", () => {
      const coefficients = [[2]];
      const constants = [1];
      const variables = ["x"];
      const solver = new LinearEquationSolver(coefficients, constants, variables);

      coefficients[0][0] = 3;
      constants[0] = 4;
      variables[0] = "y";

      expect(solver.system).toEqual({ coefficients: [[2]], constants: [1], variables: ["x"] });
    });
    it("throws for duplicate variable names", () => {
      expect(() => new LinearEquationSolver([[1, 2]], [3], ["x", "x"])).toThrow(
        "Variable names must be unique."
      );
    });
    it("throws when the coefficient row and constant counts differ", () => {
      expect(() => new LinearEquationSolver([[1]], [], ["x"])).toThrow(
        "The number of coefficient rows must match the number of constants."
      );
    });
    it("throws when a coefficient row has the wrong number of columns", () => {
      expect(() => new LinearEquationSolver([[1], [2, 3]], [1, 2], ["x"])).toThrow(
        "Each coefficient row must have one column per variable."
      );
    });
    it("throws when a coefficient row is missing", () => {
      const coefficients = [[1], undefined] as unknown as number[][];
      expect(() => new LinearEquationSolver(coefficients, [1, 2], ["x"])).toThrow(
        "Each coefficient row must have one column per variable."
      );
    });
  });
  describe("system", () => {
    it("returns a copy of the system", () => {
      const solver = new LinearEquationSolver([[2]], [1], ["x"]);
      expect(solver.system).toEqual({ coefficients: [[2]], constants: [1], variables: ["x"] });
    });
  });
  describe("type", () => {
    it("returns null before solving", () => {
      const solver = new LinearEquationSolver([[1]], [1], ["x"]);
      expect(solver.type).toBeNull();
    });
    it("returns UNIQUE for consistent equations that determine every variable", () => {
      const solver = new LinearEquationSolver([[2], [4]], [1, 2], ["x"]);
      solver.solve();
      expect(solver.type).toBe(LinearEquationSolutionType.UNIQUE);
    });
    it("returns INFINITE when no equations constrain the variable", () => {
      const solver = new LinearEquationSolver([], [], ["x"]);
      solver.solve();
      expect(solver.type).toBe(LinearEquationSolutionType.INFINITE);
    });
    it("returns NO_SOLUTIONS for inconsistent equations", () => {
      const solver = new LinearEquationSolver([[1], [1]], [1, 2], ["x"]);
      solver.solve();
      expect(solver.type).toBe(LinearEquationSolutionType.NO_SOLUTIONS);
    });
  });
  describe("solve", () => {
    it("reduces a consistent overdetermined system to unit pivots", () => {
      const solver = new LinearEquationSolver([[0, 3], [2, 1], [4, 2]], [1, 2, 4], ["x", "y"]);
      solver.solve();
      expect(solver.system).toEqual({
        coefficients: [[1, 0], [0, 1]],
        constants: [5 / 6, 1 / 3],
        variables: ["x", "y"]
      });
    });
    it("keeps variable names aligned when swapping columns", () => {
      const solver = new LinearEquationSolver([[0, 2, 1]], [1], ["x", "y", "z"]);
      solver.solve();
      expect(solver.system).toEqual({
        coefficients: [[1, 0, 0.5]],
        constants: [0.5],
        variables: ["y", "x", "z"]
      });
    });
    it("keeps a contradictory row after elimination", () => {
      const solver = new LinearEquationSolver([[2], [4]], [1, 3], ["x"]);
      solver.solve();
      expect(solver.system).toEqual({ coefficients: [[1], [0]], constants: [0.5, 1], variables: ["x"] });
    });
  });
  describe("getVariableValue", () => {
    it("returns the value of a known variable", () => {
      const solver = new LinearEquationSolver([[-2]], [3], ["x"]);
      solver.solve();
      expect(solver.getVariableValue("x")).toBe(-1.5);
    });
    it("returns undefined for an unknown variable", () => {
      const solver = new LinearEquationSolver([[1]], [2], ["x"]);
      solver.solve();
      expect(solver.getVariableValue("y")).toBeUndefined();
    });
    it("throws before solving", () => {
      const solver = new LinearEquationSolver([[1]], [2], ["x"]);
      expect(() => solver.getVariableValue("x")).toThrow("System has not been solved yet.");
    });
    it("throws when there are infinitely many solutions", () => {
      const solver = new LinearEquationSolver([[1, 1]], [2], ["x", "y"]);
      solver.solve();
      expect(() => solver.getVariableValue("x")).toThrow("System has infinitely many solutions.");
    });
    it("throws when there are no solutions", () => {
      const solver = new LinearEquationSolver([[0]], [1], ["x"]);
      solver.solve();
      expect(() => solver.getVariableValue("x")).toThrow("System has no solutions.");
    });
  });
  describe("_eliminateElement", () => {
    // The public solver only calls this method after finding a nonzero pivot.
    it("leaves the system unchanged for a zero pivot", () => {
      const solver = new LinearEquationSolver([[0], [1]], [0, 1], ["x"]);
      const system = solver.system;
      solver["_eliminateElement"](0, 1);
      expect(solver.system).toEqual(system);
    });
  });
});
