import { create } from 'zustand';
import { persist, createJSONStorage, StateStorage } from 'zustand/middleware';
import { Preferences } from '@capacitor/preferences';
import {
  type DifficultyLevel,
  type CellValue,
  type MoveRecord,
  generateSudoku,
  isGridCorrect,
} from '../engine/sudoku';

const capacitorStorage: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    const { value } = await Preferences.get({ key: name });
    return value ?? null;
  },
  setItem: async (name: string, value: string): Promise<void> => {
    await Preferences.set({ key: name, value });
  },
  removeItem: async (name: string): Promise<void> => {
    await Preferences.remove({ key: name });
  },
};

interface GameState {
  puzzle: CellValue[][];
  solution: CellValue[][];
  givens: boolean[][];
  values: CellValue[][];
  notes: number[][][];
  selectedCell: { row: number; col: number } | null;
  difficulty: DifficultyLevel;
  mistakes: number;
  hintsUsed: number;
  moves: number;
  timeElapsed: number;
  gameStatus: 'idle' | 'playing' | 'paused' | 'won';
  history: MoveRecord[];
  notesMode: boolean;
  checkMode: boolean;
  gardenBoosts: number;
  _resultRecorded: boolean;

  newGame: (difficulty?: DifficultyLevel) => void;
  restartGame: () => void;
  selectCell: (row: number, col: number) => void;
  setCellValue: (value: CellValue) => void;
  eraseCell: () => void;
  toggleNote: (value: number) => void;
  toggleNotesMode: () => void;
  toggleCheckMode: () => void;
  useHint: () => void;
  undo: () => void;
  togglePause: () => void;
  tickTimer: () => void;
  checkWin: () => void;
  popGardenBoost: () => void;
}

const EMPTY_NOTES = (): number[][][] =>
  Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => [] as number[]));

function cloneGrid<T>(grid: T[][]): T[][] {
  return grid.map((row) => [...row]);
}

function cloneNotes(notes: number[][][]): number[][][] {
  return notes.map((row) => row.map((cell) => [...cell]));
}

function createPuzzle(difficulty: DifficultyLevel): Pick<
  GameState,
  'puzzle' | 'solution' | 'givens' | 'values' | 'notes' | 'difficulty' | 'mistakes' | 'hintsUsed' | 'moves' | 'timeElapsed' | 'gameStatus' | 'history' | 'notesMode' | 'checkMode' | 'gardenBoosts' | '_resultRecorded'
> {
  const { puzzle, solution, givens } = generateSudoku(difficulty);
  return {
    puzzle: cloneGrid(puzzle),
    solution: cloneGrid(solution),
    givens: cloneGrid(givens),
    values: cloneGrid(puzzle),
    notes: EMPTY_NOTES(),
    difficulty,
    mistakes: 0,
    hintsUsed: 0,
    moves: 0,
    timeElapsed: 0,
    gameStatus: 'playing',
    history: [],
    notesMode: false,
    checkMode: false,
    gardenBoosts: 0,
    _resultRecorded: false,
  };
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      ...createPuzzle(1),
      selectedCell: null,

      newGame: (difficulty?: DifficultyLevel) => {
        const diff = difficulty ?? get().difficulty;
        set({ ...createPuzzle(diff), selectedCell: null });
      },

      restartGame: () => {
        const state = get();
        set({
          values: cloneGrid(state.puzzle),
          notes: EMPTY_NOTES(),
          selectedCell: null,
          mistakes: 0,
          hintsUsed: 0,
          moves: 0,
          timeElapsed: 0,
          gameStatus: 'playing',
          history: [],
          notesMode: false,
          checkMode: false,
          gardenBoosts: 0,
          _resultRecorded: false,
        });
      },

      selectCell: (row: number, col: number) => {
        if (row < 0 || row > 8 || col < 0 || col > 8) return;
        set({ selectedCell: { row, col } });
      },

      setCellValue: (value: CellValue) => {
        const state = get();
        if (!state.selectedCell || state.gameStatus !== 'playing') return;
        const { row, col } = state.selectedCell;
        if (state.givens[row][col]) return;

        const previousValue = state.values[row][col];
        const previousNotes = [...state.notes[row][col]];

        if (previousValue === value) return;

        const newValues = cloneGrid(state.values);
        newValues[row][col] = value;

        const newNotes = cloneNotes(state.notes);
        newNotes[row][col] = [];

        const move: MoveRecord = {
          row,
          col,
          previousValue,
          nextValue: value,
          previousNotes,
          nextNotes: [],
        };

        const newHistory = [...state.history, move];
        const newMoves = state.moves + 1;

        let newMistakes = state.mistakes;
        if (value !== 0 && value !== state.solution[row][col]) {
          newMistakes += 1;
        }

        set({
          values: newValues,
          notes: newNotes,
          history: newHistory,
          moves: newMoves,
          mistakes: newMistakes,
        });

        setTimeout(() => {
          get().checkWin();
        }, 0);
      },

      eraseCell: () => {
        const state = get();
        if (!state.selectedCell || state.gameStatus !== 'playing') return;
        const { row, col } = state.selectedCell;
        if (state.givens[row][col]) return;
        if (state.values[row][col] === 0 && state.notes[row][col].length === 0) return;

        const previousValue = state.values[row][col];
        const previousNotes = [...state.notes[row][col]];

        const newValues = cloneGrid(state.values);
        newValues[row][col] = 0;

        const newNotes = cloneNotes(state.notes);
        newNotes[row][col] = [];

        const move: MoveRecord = {
          row,
          col,
          previousValue,
          nextValue: 0,
          previousNotes,
          nextNotes: [],
        };

        set({
          values: newValues,
          notes: newNotes,
          history: [...state.history, move],
        });
      },

      toggleNote: (value: number) => {
        const state = get();
        if (!state.selectedCell || state.gameStatus !== 'playing') return;
        const { row, col } = state.selectedCell;
        if (state.givens[row][col]) return;
        if (state.values[row][col] !== 0) return;

        const previousValue = state.values[row][col];
        const previousNotes = [...state.notes[row][col]];

        const newNotes = cloneNotes(state.notes);
        const cellNotes = newNotes[row][col];
        const idx = cellNotes.indexOf(value);
        if (idx >= 0) {
          cellNotes.splice(idx, 1);
        } else {
          cellNotes.push(value);
          cellNotes.sort((a, b) => a - b);
        }

        const move: MoveRecord = {
          row,
          col,
          previousValue,
          nextValue: 0,
          previousNotes,
          nextNotes: [...cellNotes],
        };

        set({
          notes: newNotes,
          history: [...state.history, move],
        });
      },

      toggleNotesMode: () => {
        set((s) => ({ notesMode: !s.notesMode }));
      },

      toggleCheckMode: () => {
        set((s) => ({ checkMode: !s.checkMode }));
      },

      useHint: () => {
        const state = get();
        if (state.gameStatus !== 'playing') return;
        let filled = false;
        const newValues = cloneGrid(state.values);
        for (let r = 0; r < 9; r++) {
          for (let c = 0; c < 9; c++) {
            if (newValues[r][c] === 0 || newValues[r][c] !== state.solution[r][c]) {
              newValues[r][c] = state.solution[r][c];
              filled = true;
              break;
            }
          }
          if (filled) break;
        }
        if (!filled) return;
        set({
          values: newValues,
          hintsUsed: state.hintsUsed + 1,
          moves: state.moves + 1,
        });
        setTimeout(() => get().checkWin(), 0);
      },

      undo: () => {
        const state = get();
        if (state.history.length === 0) return;
        const last = state.history[state.history.length - 1];
        const newValues = cloneGrid(state.values);
        const newNotes = cloneNotes(state.notes);
        newValues[last.row][last.col] = last.previousValue;
        newNotes[last.row][last.col] = [...last.previousNotes];
        set({
          values: newValues,
          notes: newNotes,
          history: state.history.slice(0, -1),
        });
      },

      togglePause: () => {
        const state = get();
        if (state.gameStatus === 'playing') {
          set({ gameStatus: 'paused' });
        } else if (state.gameStatus === 'paused') {
          set({ gameStatus: 'playing' });
        }
      },

      tickTimer: () => {
        const state = get();
        if (state.gameStatus === 'playing') {
          set({ timeElapsed: state.timeElapsed + 1 });
        }
      },

      checkWin: () => {
        const state = get();
        if (state.gameStatus !== 'playing') return;
        if (isGridCorrect(state.values, state.solution)) {
          set({ gameStatus: 'won' });
        }
      },

      popGardenBoost: () => {
        const state = get();
        if (state.gameStatus === 'playing') {
          set({ gardenBoosts: state.gardenBoosts + 1 });
        }
      },
    }),
    {
      name: 'garden-sudoku-game',
      storage: createJSONStorage(() => capacitorStorage),
      partialize: (state) => ({
        puzzle: state.puzzle,
        solution: state.solution,
        givens: state.givens,
        values: state.values,
        notes: state.notes,
        selectedCell: state.selectedCell,
        difficulty: state.difficulty,
        mistakes: state.mistakes,
        hintsUsed: state.hintsUsed,
        moves: state.moves,
        timeElapsed: state.timeElapsed,
        gameStatus: state.gameStatus,
        history: state.history,
        notesMode: state.notesMode,
        checkMode: state.checkMode,
        gardenBoosts: state.gardenBoosts,
        _resultRecorded: state._resultRecorded,
      }),
    }
  )
);

export type { GameState };
