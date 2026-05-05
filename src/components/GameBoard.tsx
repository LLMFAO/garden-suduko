import React from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../store/gameStore';
import { useGameTimer } from '../hooks/useGameTimer';
import { TopBar } from './TopBar';
import { SudokuBoard } from './SudokuBoard';
import { SudokuControls } from './SudokuControls';
import { NumberPad } from './NumberPad';
import { MenuOverlay } from './MenuOverlay';
import { WinOverlay } from './WinOverlay';
import { GardenBackground } from './GardenBackground';
import { countCorrectCells } from '../engine/sudoku';

export const GameBoard: React.FC<{ compact?: boolean }> = ({ compact }) => {
  const gameStatus = useGameStore((s) => s.gameStatus);
  const newGame = useGameStore((s) => s.newGame);
  const [menuOpen, setMenuOpen] = React.useState(false);

  const values = useGameStore((s) => s.values);
  const solution = useGameStore((s) => s.solution);
  const moves = useGameStore((s) => s.moves);
  const gardenBoosts = useGameStore((s) => s.gardenBoosts);
  const popGardenBoost = useGameStore((s) => s.popGardenBoost);

  useGameTimer();

  React.useEffect(() => {
    if (gameStatus === 'idle') {
      newGame();
    }
  }, [gameStatus, newGame]);

  const correctCells = countCorrectCells(values, solution);
  const progress = correctCells / 81;

  return (
    <motion.div
      className="garden-bg"
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        position: 'relative',
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <GardenBackground
        progress={progress}
        moves={moves}
        gardenBoosts={gardenBoosts}
        onCollectBoost={popGardenBoost}
      />
      <TopBar onMenuOpen={() => setMenuOpen(true)} progress={progress} />

      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '8px 12px',
          gap: 6,
          position: 'relative',
          zIndex: 1,
          overflowY: 'auto',
        }}
      >
        <SudokuBoard compact={compact} />
        <SudokuControls />
        <NumberPad />
      </div>

      <MenuOverlay isOpen={menuOpen} onClose={() => setMenuOpen(false)} />
      <WinOverlay isOpen={gameStatus === 'won'} />
    </motion.div>
  );
};

export default GameBoard;
