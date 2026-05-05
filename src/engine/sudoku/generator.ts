import { getSudoku } from 'sudoku-gen';
import type { DifficultyLevel, DifficultyName, CellValue, SudokuPuzzle } from './types';

export const DIFFICULTY_MAP: Record<DifficultyLevel, DifficultyName> = {
  1: 'easy',
  2: 'medium',
  3: 'hard',
};

function stringToGrid(puzzle: string): CellValue[][] {
  const grid: CellValue[][] = [];
  for (let row = 0; row < 9; row++) {
    const rowValues: CellValue[] = [];
    for (let col = 0; col < 9; col++) {
      const char = puzzle[row * 9 + col];
      const val = char === '-' ? 0 : parseInt(char, 10);
      rowValues.push(val as CellValue);
    }
    grid.push(rowValues);
  }
  return grid;
}

export function generateSudoku(difficulty: DifficultyLevel = 1): SudokuPuzzle {
  const name = DIFFICULTY_MAP[difficulty];
  const result = getSudoku(name);
  const puzzle = stringToGrid(result.puzzle);
  const solution = stringToGrid(result.solution);
  const givens: boolean[][] = puzzle.map((row) =>
    row.map((cell) => cell !== 0)
  );
  return { puzzle, solution, difficulty, givens };
}
