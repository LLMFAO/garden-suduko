import React from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../store/gameStore';
import type { CellValue } from '../engine/sudoku/types';

const NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export const NumberPad: React.FC = () => {
  const selectedCell = useGameStore((s) => s.selectedCell);
  const setCellValue = useGameStore((s) => s.setCellValue);
  const notesMode = useGameStore((s) => s.notesMode);
  const toggleNote = useGameStore((s) => s.toggleNote);
  const gameStatus = useGameStore((s) => s.gameStatus);

  const values = useGameStore((s) => s.values as CellValue[][] | undefined);
  const solution = useGameStore((s) => s.solution as CellValue[][] | undefined);

  const completedNumbers = React.useMemo(() => {
    if (!values || !solution || values.length !== 9) return new Set<number>();
    const completed = new Set<number>();
    for (let num = 1; num <= 9; num++) {
      let allCorrect = true;
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (solution[r][c] === num) {
            if (values[r][c] !== num) {
              allCorrect = false;
              break;
            }
          }
        }
        if (!allCorrect) break;
      }
      if (allCorrect) completed.add(num);
    }
    return completed;
  }, [values, solution]);

  const handleTap = (value: number) => {
    if (!selectedCell || gameStatus !== 'playing') return;
    if (notesMode) {
      toggleNote(value);
    } else {
      setCellValue(value as CellValue);
    }
  };

  const disabled = gameStatus !== 'playing';

  return (
    <div className="number-pad-container">
      <style>{`
        .number-pad {
          display: grid;
          grid-template-columns: repeat(9, 1fr);
          gap: 8px;
          width: 100%;
          padding: 8px;
        }
        @media (max-width: 360px) {
          .number-pad {
            grid-template-columns: repeat(3, 1fr);
          }
        }
      `}</style>

      <div className="number-pad" role="group" aria-label="Number pad">
        {NUMBERS.map((value) => {
          const isCompleted = completedNumbers.has(value);
          return (
            <motion.button
              key={value}
              onClick={() => handleTap(value)}
              whileTap={disabled ? undefined : { scale: 0.92 }}
              aria-label={`Enter ${value}`}
              role="button"
              style={{
                minHeight: 56,
                borderRadius: 14,
                border: 'none',
                background: disabled ? '#eee' : 'var(--card-bg, rgba(255,255,255,0.8))',
                boxShadow: disabled ? 'none' : 'var(--shadow-card)',
                fontFamily: "'Nunito', sans-serif",
                fontWeight: 800,
                fontSize: 24,
                color: disabled ? '#aaa' : 'var(--text-primary)',
                cursor: selectedCell && !disabled ? 'pointer' : 'default',
                opacity: isCompleted ? 0.35 : 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '8px 4px',
                outline: 'none',
                WebkitTapHighlightColor: 'transparent',
                touchAction: 'manipulation',
                userSelect: 'none',
              }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            >
              {value}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

export default NumberPad;
