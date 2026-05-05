import { strict as assert } from 'node:assert';
import test from 'node:test';
import {
  generateSudoku,
  DIFFICULTY_MAP,
  isValidPlacement,
  hasConflict,
  getConflictingCells,
  isGridComplete,
  isGridCorrect,
  countCorrectCells,
  type CellValue,
} from '../src/engine/sudoku';

test('difficulty mapping maps 1 -> easy, 2 -> medium, 3 -> hard', () => {
  assert.equal(DIFFICULTY_MAP[1], 'easy');
  assert.equal(DIFFICULTY_MAP[2], 'medium');
  assert.equal(DIFFICULTY_MAP[3], 'hard');
});

test('generator returns 9x9 puzzle and 9x9 solution', () => {
  const result = generateSudoku(1);
  assert.equal(result.puzzle.length, 9);
  assert.equal(result.solution.length, 9);
  for (let i = 0; i < 9; i++) {
    assert.equal(result.puzzle[i].length, 9);
    assert.equal(result.solution[i].length, 9);
  }
});

test('given cells match the solution in generated puzzle', () => {
  const result = generateSudoku(1);
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (result.givens[r][c]) {
        assert.equal(result.puzzle[r][c], result.solution[r][c]);
      }
    }
  }
});

test('row conflict detection works', () => {
  const grid: CellValue[][] = Array.from({ length: 9 }, () => Array(9).fill(0 as CellValue));
  grid[0][0] = 5;
  grid[0][3] = 5;
  assert.equal(isValidPlacement(grid, 0, 3, 5), false);
  assert.equal(hasConflict(grid, 0, 3), true);
});

test('column conflict detection works', () => {
  const grid: CellValue[][] = Array.from({ length: 9 }, () => Array(9).fill(0 as CellValue));
  grid[2][4] = 7;
  grid[5][4] = 7;
  assert.equal(isValidPlacement(grid, 5, 4, 7), false);
  assert.equal(hasConflict(grid, 5, 4), true);
});

test('box conflict detection works', () => {
  const grid: CellValue[][] = Array.from({ length: 9 }, () => Array(9).fill(0 as CellValue));
  grid[1][1] = 3;
  grid[2][2] = 3;
  assert.equal(isValidPlacement(grid, 2, 2, 3), false);
  assert.equal(hasConflict(grid, 2, 2), true);
});

test('getConflictingCells returns conflict matrix', () => {
  const grid: CellValue[][] = Array.from({ length: 9 }, () => Array(9).fill(0 as CellValue));
  grid[0][0] = 5;
  grid[0][3] = 5;
  const conflicts = getConflictingCells(grid);
  assert.equal(conflicts[0][0], true);
  assert.equal(conflicts[0][3], true);
  assert.equal(conflicts[1][1], false);
});

test('isGridComplete returns true when all cells are filled', () => {
  const fullGrid: CellValue[][] = Array.from({ length: 9 }, (_, r) =>
    Array.from({ length: 9 }, (_, c) => ((r * 9 + c + 1) % 9 || 9) as CellValue)
  );
  assert.equal(isGridComplete(fullGrid), true);

  const emptyGrid: CellValue[][] = Array.from({ length: 9 }, () => Array(9).fill(0 as CellValue));
  assert.equal(isGridComplete(emptyGrid), false);
});

test('isGridCorrect returns true when values match solution', () => {
  const result = generateSudoku(1);
  assert.equal(isGridCorrect(result.puzzle, result.solution), false); // puzzle has empty cells
  assert.equal(isGridCorrect(result.solution, result.solution), true);
});

test('countCorrectCells counts correctly', () => {
  const result = generateSudoku(1);
  let correct = 0;
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (result.puzzle[r][c] !== 0 && result.puzzle[r][c] === result.solution[r][c]) {
        correct++;
      }
    }
  }
  assert.equal(countCorrectCells(result.puzzle, result.solution), correct);
});

test('generator produces different puzzles across difficulties', () => {
  const easy = generateSudoku(1);
  const medium = generateSudoku(2);
  const hard = generateSudoku(3);

  const easyGivens = easy.givens.flat().filter(Boolean).length;
  const mediumGivens = medium.givens.flat().filter(Boolean).length;
  const hardGivens = hard.givens.flat().filter(Boolean).length;

  assert.ok(easyGivens >= 36, 'Easy should have at least 36 givens');
  assert.ok(mediumGivens >= 30, 'Medium should have at least 30 givens');
  assert.ok(hardGivens >= 22, 'Hard should have at least 22 givens');
});
