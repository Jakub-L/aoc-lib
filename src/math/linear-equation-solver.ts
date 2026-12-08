import { gcd } from "./operations";

export enum LinearEquationSolutionType {
  UNIQUE = "unique",
  INFINITE = "infinite",
  NO_SOLUTIONS = "no solutions"
}
/**
 * Represents a system of linear equations.
 *
 * The approach uses Gauss-Jordan elimination over integers to transform the system into
 * reduced row echelon form. The final normalization can produce fractions. If the system
 * has a unique solution, we can then use that form to find the value of any variable.
 */
export class LinearEquationSolver {
  /**
   * The coefficient matrix where each row represents an equation and each column represents a
   * variable.
   */
  private _coefficients: number[][];

  /**
   * The right-hand side of each equation, representing the constant term for the
   * corresponding equation.
   */
  private _constants: number[];

  /** The names of variables representing each column in the coefficient matrix. */
  private _variables: string[];

  /** The solution type, or null before solving. */
  private _type: LinearEquationSolutionType | null = null;

  /**
   * Constructs the equation system from a coefficient matrix, constants, and variables.
   *
   * A set of equations like:
   *   A + B + C = 10
   *   2A + B = 3
   *   C - B = 1
   *
   * Would be represented as:
   *   [[1, 1, 1], [2, 1, 0], [0, -1, 1]]
   *   [10, 3, 1]
   *   ["A", "B", "C"]
   *
   * @param coefficients - The coefficient matrix, with each row representing an equation and
   *        each column representing a variable
   * @param constants - The right-hand side constants, with each element representing the
   *        constant term for the corresponding equation
   * @param variables - The names of the variables corresponding to each column in the
   *        coefficient matrix
   * @throws Error if variable names are duplicated, the number of coefficient rows does not
   *         match the number of constants, or any row does not have one column per variable
   */
  constructor(coefficients: number[][], constants: number[], variables: string[]) {
    if (new Set(variables).size !== variables.length) {
      throw Error("Variable names must be unique.");
    }
    if (coefficients.length !== constants.length) {
      throw Error("The number of coefficient rows must match the number of constants.");
    }
    if (coefficients.some(row => row?.length !== variables.length)) {
      throw Error("Each coefficient row must have one column per variable.");
    }

    this._coefficients = coefficients.map(row => row.map(value => value));
    this._constants = [...constants];
    this._variables = [...variables];
  }

  /** The solution type, or null before solving. */
  public get type(): LinearEquationSolutionType | null {
    return this._type;
  }

  /**
   * Returns a copy of the system.
   */
  public get system(): { coefficients: number[][]; constants: number[]; variables: string[] } {
    return {
      coefficients: this._coefficients.map(row => [...row]),
      constants: [...this._constants],
      variables: [...this._variables]
    };
  }

  /**
   * Returns the value of the specified variable if it exists in a uniquely solvable system.
   *
   * @param name - The name of the variable to find
   * @returns The value of the variable, or undefined if not found
   * @throws Error if the system has not been solved or has no unique solution
   */
  public getVariableValue(name: string): number | undefined {
    this._checkIfSolutionsExist();

    const variableIndex = this._variables.indexOf(name);
    if (variableIndex === -1) return undefined;

    const rowIndex = this._coefficients.findIndex(row => row[variableIndex] !== 0);
    const coefficient = this._coefficients[rowIndex][variableIndex];
    return this._constants[rowIndex] / coefficient;
  }

  /**
   * Transforms the coefficient matrix to reduced row echelon form using Gauss-Jordan elimination.
   *
   * The algorithm proceeds in two phases:
   * 1. Forward elimination: For each pivot position, find a non-zero element (swapping
   *    columns if needed), move it to the pivot position, then eliminate all
   *    elements below it.
   * 2. Back substitution: Eliminate elements above each pivot, working from bottom to top.
   *    Divide each pivot row and its constant by the pivot value after eliminating above it.
   *
   * Column swapping keeps pivots on the diagonal when some columns are linearly dependent.
   * When columns are swapped, the corresponding variables are also swapped to maintain the
   * association between columns and variables.
   *
   * Zero rows are removed after forward elimination to simplify back substitution. Rows with
   * zero coefficients and a non-zero constant are kept as contradictions. The solution type
   * is determined by consistency and rank.
   */
  public solve(): void {
    this._forwardElimination();
    const rank = this._removeZeroRows();
    this._backSubstitution(rank);

    // Only contradictory rows remain below the pivots.
    if (this._coefficients.length > rank) {
      this._type = LinearEquationSolutionType.NO_SOLUTIONS;
    } else if (rank < this._variables.length) {
      this._type = LinearEquationSolutionType.INFINITE;
    } else {
      this._type = LinearEquationSolutionType.UNIQUE;
    }
  }

  /**
   * Performs forward elimination to create a matrix in row echelon form.
   *
   * For each pivot position, searches rightward for a column with a non-zero element in the
   * pivot row or below. If found, swaps columns to bring it to the pivot position, then
   * eliminates all elements below the pivot.
   */
  private _forwardElimination(): void {
    const numCols = this._coefficients[0]?.length ?? 0;
    const numRows = this._coefficients.length;

    for (let pivotIdx = 0; pivotIdx < numCols; pivotIdx++) {
      const pivotRow = this._findAndPositionPivot(pivotIdx, numCols, numRows);
      if (pivotRow === -1) break;

      for (let targetRow = pivotIdx + 1; targetRow < numRows; targetRow++) {
        this._eliminateElement(pivotIdx, targetRow);
      }
    }
  }

  /**
   * Finds a non-zero pivot element and positions it at the diagonal.
   *
   * Searches columns from pivotIdx rightward for one containing a non-zero element at or below
   * row pivotIdx. Swaps columns and rows as needed to position the pivot on the diagonal.
   *
   * @param pivotIdx - The current pivot position (row and target column)
   * @param numCols - Total number of columns
   * @param numRows - Total number of rows
   * @returns The row index where the pivot was found, or -1 if no pivot was found
   */
  private _findAndPositionPivot(pivotIdx: number, numCols: number, numRows: number): number {
    for (let searchCol = pivotIdx; searchCol < numCols; searchCol++) {
      for (let row = pivotIdx; row < numRows; row++) {
        if (this._coefficients[row][searchCol] !== 0) {
          this._swapCols(pivotIdx, searchCol);
          this._swapRows(pivotIdx, row);
          return row;
        }
      }
    }
    return -1;
  }

  /**
   * Removes rows that are entirely zero from the system.
   *
   * After forward elimination, rows with zero coefficients and a zero constant represent
   * redundant equations and can be safely removed. Rows with a non-zero constant are kept
   * as contradictions. The number of rows with non-zero coefficients gives the rank, which
   * determines how many free parameters exist in a consistent system.
   *
   * @returns The rank of the coefficient matrix
   */
  private _removeZeroRows(): number {
    const validIndices: number[] = [];
    let rank = 0;
    for (let row = 0; row < this._coefficients.length; row++) {
      if (this._coefficients[row].some(val => val !== 0)) {
        validIndices.push(row);
        rank++;
      } else if (this._constants[row] !== 0) {
        validIndices.push(row);
      }
    }
    this._coefficients = validIndices.map(i => this._coefficients[i]);
    this._constants = validIndices.map(i => this._constants[i]);
    return rank;
  }

  /**
   * Performs back substitution to achieve reduced row echelon form.
   *
   * Working from the last pivot row upward, eliminates all elements above each pivot, then
   * divides the pivot row and its constant by the pivot value. Combined with forward
   * elimination, this produces a matrix where each pivot column has a 1 at the pivot and
   * zeros elsewhere.
   *
   * @param rank - The number of pivot rows
   */
  private _backSubstitution(rank: number): void {
    for (let pivotRow = rank - 1; pivotRow >= 0; pivotRow--) {
      for (let targetRow = 0; targetRow < pivotRow; targetRow++) {
        this._eliminateElement(pivotRow, targetRow);
      }

      const row = this._coefficients[pivotRow];
      const pivotValue = row[pivotRow];
      this._coefficients[pivotRow] = row.map(value => (value === 0 ? 0 : value / pivotValue));
      this._constants[pivotRow] /= pivotValue;
    }
  }

  /**
   * Swaps two rows in both the coefficient matrix and constants vector.
   *
   * @param i - First row index
   * @param j - Second row index
   */
  private _swapRows(i: number, j: number): void {
    if (i === j) return;
    [this._coefficients[i], this._coefficients[j]] = [
      this._coefficients[j],
      this._coefficients[i]
    ];
    [this._constants[i], this._constants[j]] = [this._constants[j], this._constants[i]];
  }

  /**
   * Swaps two columns in both the coefficient matrix and variables array.
   *
   * Column swapping reorders which variable corresponds to which column. The variables array
   * must be swapped in parallel to maintain the correct variable-to-column mapping.
   *
   * @param i - First column index
   * @param j - Second column index
   */
  private _swapCols(i: number, j: number): void {
    if (i === j) return;
    for (const row of this._coefficients) {
      [row[i], row[j]] = [row[j], row[i]];
    }
    [this._variables[i], this._variables[j]] = [this._variables[j], this._variables[i]];
  }

  /**
   * Eliminates the element at the pivot column in the target row.
   *
   * Uses integer-preserving row operations: instead of dividing to get a multiplier, we scale
   * both rows and divide by the GCD of the multipliers. This keeps intermediate values integral
   * for integer inputs within the safe integer range.
   *
   * The operation is: targetRow = (scale1 * pivotRow + scale2 * targetRow) / gcd
   * where scale1 and scale2 are chosen to zero out the target element.
   *
   * @param pivotRow - The row containing the pivot element
   * @param targetRow - The row to eliminate into
   */
  private _eliminateElement(pivotRow: number, targetRow: number): void {
    const pivotValue = this._coefficients[pivotRow][pivotRow];
    if (pivotValue === 0) return;

    const targetValue = this._coefficients[targetRow][pivotRow];
    if (targetValue === 0) return;

    const scale1 = -targetValue;
    const scale2 = pivotValue;
    const divisor = gcd(scale1, scale2);

    const pivotConstant = this._constants[pivotRow];
    const targetConstant = this._constants[targetRow];

    this._coefficients[targetRow] = this._coefficients[targetRow].map(
      (val, col) => (scale1 * this._coefficients[pivotRow][col] + scale2 * val) / divisor
    );
    this._constants[targetRow] = (scale1 * pivotConstant + scale2 * targetConstant) / divisor;
  }

  /**
   * Checks if the system has been solved and if a unique solution exists.
   * @throws Error if the system has not been solved yet, has infinitely many solutions, or
   *         has no solutions
   */
  private _checkIfSolutionsExist(): void {
    switch (this._type) {
      case LinearEquationSolutionType.UNIQUE:
        return;
      case LinearEquationSolutionType.INFINITE:
        throw Error("System has infinitely many solutions.");
      case LinearEquationSolutionType.NO_SOLUTIONS:
        throw Error("System has no solutions.");
      case null:
        throw Error("System has not been solved yet.");
    }
  }
}
