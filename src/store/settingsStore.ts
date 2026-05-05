import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface Stats {
  gamesPlayed: number;
  gamesWon: number;
  bestTimeByDifficulty: Record<number, number | null>;
  currentStreak: number;
  bestStreak: number;
  fewestMistakes: number | null;
}

interface SettingsState {
  hapticsEnabled: boolean;
  stats: Stats;

  toggleHaptics: () => void;
  recordGameResult: (won: boolean, time: number, difficulty: number, mistakes: number) => void;
  resetStats: () => void;
}

const initialStats: Stats = {
  gamesPlayed: 0,
  gamesWon: 0,
  bestTimeByDifficulty: { 1: null, 2: null, 3: null },
  currentStreak: 0,
  bestStreak: 0,
  fewestMistakes: null,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      hapticsEnabled: true,
      stats: initialStats,

      toggleHaptics: () => set((s) => ({ hapticsEnabled: !s.hapticsEnabled })),

      recordGameResult: (won, time, difficulty, mistakes) => {
        const stats = get().stats;
        const newBestTime = won
          ? stats.bestTimeByDifficulty[difficulty] === null
            ? time
            : Math.min(stats.bestTimeByDifficulty[difficulty]!, time)
          : stats.bestTimeByDifficulty[difficulty];

        const newStats: Stats = {
          gamesPlayed: stats.gamesPlayed + 1,
          gamesWon: stats.gamesWon + (won ? 1 : 0),
          bestTimeByDifficulty: {
            ...stats.bestTimeByDifficulty,
            [difficulty]: newBestTime,
          },
          currentStreak: won ? stats.currentStreak + 1 : 0,
          bestStreak: won ? Math.max(stats.bestStreak, stats.currentStreak + 1) : stats.bestStreak,
          fewestMistakes: won
            ? stats.fewestMistakes === null
              ? mistakes
              : Math.min(stats.fewestMistakes, mistakes)
            : stats.fewestMistakes,
        };
        set({ stats: newStats });
      },

      resetStats: () => set({ stats: initialStats }),
    }),
    {
      name: 'garden-sudoku-settings',
      partialize: (state) => ({
        hapticsEnabled: state.hapticsEnabled,
        stats: state.stats,
      }),
    }
  )
);
