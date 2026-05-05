export type DifficultyLevel = 1 | 2 | 3;
export type DifficultyName = 'easy' | 'medium' | 'hard';
export type CellValue = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export interface CellPosition {
  row: number;
  col: number;
}

export interface SudokuPuzzle {
  puzzle: CellValue[][];
  solution: CellValue[][];
  difficulty: DifficultyLevel;
  givens: boolean[][];
}

export interface MoveRecord {
  row: number;
  col: number;
  previousValue: CellValue;
  nextValue: CellValue;
  previousNotes: number[];
  nextNotes: number[];
}
