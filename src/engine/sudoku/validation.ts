import type { CellValue } from './types';

export function isValidInRow(grid: CellValue[][], row: number, value: CellValue): boolean {
  return !grid[row].includes(value);
}

export function isValidInCol(grid: CellValue[][], col: number, value: CellValue): boolean {
  return !grid.some((row) => row[col] === value);
}

export function isValidInBox(grid: CellValue[][], row: number, col: number, value: CellValue): boolean {
  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;
  for (let r = boxRow; r < boxRow + 3; r++) {
    for (let c = boxCol; c < boxCol + 3; c++) {
      if (grid[r][c] === value) return false;
    }
  }
  return true;
}

export function isValidPlacement(
  grid: CellValue[][],
  row: number,
  col: number,
  value: CellValue,
  skipSelf = true,
): boolean {
  if (value === 0) return true;
  for (let c = 0; c < 9; c++) {
    if (skipSelf && c === col) continue;
    if (grid[row][c] === value) return false;
  }
  for (let r = 0; r < 9; r++) {
    if (skipSelf && r === row) continue;
    if (grid[r][col] === value) return false;
  }
  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;
  for (let r = boxRow; r < boxRow + 3; r++) {
    for (let c = boxCol; c < boxCol + 3; c++) {
      if (skipSelf && r === row && c === col) continue;
      if (grid[r][c] === value) return false;
    }
  }
  return true;
}

export function hasConflict(values: CellValue[][], row: number, col: number): boolean {
  const value = values[row][col];
  if (value === 0) return false;
  return !isValidPlacement(values, row, col, value, true);
}

export function getConflictingCells(values: CellValue[][]): boolean[][] {
  const conflicts: boolean[][] = Array.from({ length: 9 }, () => Array(9).fill(false));
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (hasConflict(values, row, col)) {
        conflicts[row][col] = true;
      }
    }
  }
  return conflicts;
}

export function isGridComplete(values: CellValue[][]): boolean {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (values[row][col] === 0) return false;
    }
  }
  return true;
}

export function isGridCorrect(values: CellValue[][], solution: CellValue[][]): boolean {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (values[row][col] !== solution[row][col]) return false;
    }
  }
  return true;
}

export function countCorrectCells(values: CellValue[][], solution: CellValue[][]): number {
  let count = 0;
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (values[row][col] !== 0 && values[row][col] === solution[row][col]) {
        count++;
      }
    }
  }
  return count;
}
