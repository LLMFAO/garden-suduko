import React, { useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../store/gameStore';
import type { CellValue } from '../engine/sudoku/types';

interface SudokuBoardProps {
  compact?: boolean;
}

export const SudokuBoard: React.FC<SudokuBoardProps> = ({ compact = false }) => {
  const selectedCell = useGameStore((s) => s.selectedCell as { row: number; col: number } | null);
  const values = useGameStore((s) => s.values as CellValue[][]);
  const solution = useGameStore((s) => s.solution as CellValue[][]);
  const givens = useGameStore((s) => s.givens as boolean[][]);
  const notes = useGameStore((s) => s.notes as number[][][]);
  const checkMode = useGameStore((s) => s.checkMode as boolean);
  const selectCell = useGameStore((s) => s.selectCell as (row: number, col: number) => void);
  const gameStatus = useGameStore((s) => s.gameStatus as 'idle' | 'playing' | 'won');

  const selectedValue = selectedCell ? values[selectedCell.row]?.[selectedCell.col] : null;

  const isSameBox = (r1: number, c1: number, r2: number, c2: number) => {
    return Math.floor(r1 / 3) === Math.floor(r2 / 3) && Math.floor(c1 / 3) === Math.floor(c2 / 3);
  };

  // Keyboard navigation
  useEffect(() => {
    if (gameStatus !== 'playing') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedCell) return;
      const { row, col } = selectedCell;
      let nextRow = row;
      let nextCol = col;

      switch (e.key) {
        case 'ArrowUp':
          nextRow = Math.max(0, row - 1);
          break;
        case 'ArrowDown':
          nextRow = Math.min(8, row + 1);
          break;
        case 'ArrowLeft':
          nextCol = Math.max(0, col - 1);
          break;
        case 'ArrowRight':
          nextCol = Math.min(8, col + 1);
          break;
        default:
          return;
      }

      e.preventDefault();
      selectCell(nextRow, nextCol);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedCell, selectCell, gameStatus]);

  const getCellStyle = (row: number, col: number): React.CSSProperties => {
    const value = values[row]?.[col] ?? 0;
    const isGiven = givens[row]?.[col] ?? false;
    const isSelected = selectedCell?.row === row && selectedCell?.col === col;
    const isSameRow = selectedCell?.row === row;
    const isSameCol = selectedCell?.col === col;
    const isSameBoxHighlighted = selectedCell ? isSameBox(row, col, selectedCell.row, selectedCell.col) : false;
    const isSameNumber = value !== 0 && value === selectedValue;

    const isWrong = value !== 0 && value !== solution[row]?.[col];
    const showMistake = isWrong && (checkMode || !isGiven);
    const isCorrect = value !== 0 && value === solution[row]?.[col] && !isGiven;

    let backgroundColor: string | undefined;
    let color: string | undefined;
    let fontWeight: React.CSSProperties['fontWeight'];

    if (isSelected) {
      backgroundColor = '#FFF9C4';
    } else if (showMistake) {
      backgroundColor = '#FFCDD2';
      color = '#D32F2F';
      fontWeight = isGiven ? 800 : 600;
    } else if (isCorrect) {
      backgroundColor = '#E8F5E9';
      color = '#2E7D32';
      fontWeight = 600;
    } else if (isSameNumber) {
      backgroundColor = 'rgba(255,214,0,0.15)';
    } else if (isSameRow || isSameCol || isSameBoxHighlighted) {
      backgroundColor = 'rgba(255,214,0,0.08)';
    } else if (isGiven) {
      backgroundColor = 'rgba(0,0,0,0.04)';
    }

    if (!color) {
      if (isGiven) {
        color = '#1B5E20';
        fontWeight = 800;
      } else {
        color = '#37474F';
        fontWeight = 600;
      }
    }

    const borderTop = row === 0 ? 'none' : row % 3 === 0 ? '2px solid var(--box-border-color)' : '1px solid rgba(0,0,0,0.08)';
    const borderLeft = col === 0 ? 'none' : col % 3 === 0 ? '2px solid var(--box-border-color)' : '1px solid rgba(0,0,0,0.08)';
    const borderRight = col === 8 ? 'none' : col % 3 === 2 ? '2px solid var(--box-border-color)' : '1px solid rgba(0,0,0,0.08)';
    const borderBottom = row === 8 ? 'none' : row % 3 === 2 ? '2px solid var(--box-border-color)' : '1px solid rgba(0,0,0,0.08)';

    return {
      backgroundColor,
      color,
      fontWeight,
      borderTop,
      borderLeft,
      borderRight,
      borderBottom,
    };
  };

  const notePositions = useMemo(() => [1, 2, 3, 4, 5, 6, 7, 8, 9], []);

  return (
    <>
      <style>{`
        .sudoku-board {
          --box-border-color: rgba(27, 94, 32, 0.25);
        }
      `}</style>
      <motion.div
        className="sudoku-board"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(9, 1fr)',
          gridTemplateRows: 'repeat(9, 1fr)',
          width: '100%',
          maxWidth: compact ? 320 : 420,
          aspectRatio: '1 / 1',
          margin: '0 auto',
          borderRadius: 12,
          overflow: 'hidden',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
          border: '2px solid var(--box-border-color)',
          touchAction: 'manipulation',
        }}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        {values.map((row, r) =>
          row.map((value, c) => {
            const isGiven = givens[r]?.[c] ?? false;
            const cellNotes = notes[r]?.[c] ?? [];
            const ariaLabel =
              value === 0
                ? `Row ${r + 1} column ${c + 1}, empty`
                : isGiven
                ? `Row ${r + 1} column ${c + 1}, given ${value}`
                : `Row ${r + 1} column ${c + 1}, filled ${value}`;

            const style = getCellStyle(r, c);

            return (
              <button
                key={`${r}-${c}`}
                aria-label={ariaLabel}
                onClick={() => selectCell(r, c)}
                style={{
                  position: 'relative',
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: compact ? '1.1rem' : '1.5rem',
                  lineHeight: 1,
                  cursor: 'pointer',
                  WebkitTapHighlightColor: 'transparent',
                  outline: 'none',
                  padding: 0,
                  margin: 0,
                  appearance: 'none',
                  border: 'none',
                  userSelect: 'none',
                  touchAction: 'manipulation',
                  ...style,
                }}
              >
                {value !== 0 ? (
                  <span>{value}</span>
                ) : (
                  <div
                    style={{
                      position: 'absolute',
                      inset: 2,
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, 1fr)',
                      gridTemplateRows: 'repeat(3, 1fr)',
                      pointerEvents: 'none',
                    }}
                  >
                    {notePositions.map((n) => (
                      <span
                        key={n}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: compact ? '0.35rem' : '0.45rem',
                          fontWeight: 600,
                          color: 'rgba(27,94,32,0.65)',
                          lineHeight: 1,
                        }}
                      >
                        {cellNotes.includes(n) ? n : ''}
                      </span>
                    ))}
                  </div>
                )}
              </button>
            );
          })
        )}
      </motion.div>
    </>
  );
};

export default SudokuBoard;
