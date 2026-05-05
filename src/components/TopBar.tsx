import React from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../store/gameStore';

interface TopBarProps {
  onMenuOpen: () => void;
  progress?: number;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export const TopBar: React.FC<TopBarProps> = ({ onMenuOpen, progress = 0 }) => {
  const timeElapsed = useGameStore((s) => s.timeElapsed);
  const gameStatus = useGameStore((s) => s.gameStatus);
  const mistakes = useGameStore((s) => s.mistakes);
  const difficulty = useGameStore((s) => s.difficulty);
  const togglePause = useGameStore((s) => s.togglePause);

  const diffLabel = difficulty === 1 ? 'Easy' : difficulty === 2 ? 'Medium' : 'Hard';
  const gardenProgress = Math.round(Math.min(1, Math.max(0, progress)) * 100);
  const isPaused = gameStatus === 'paused';

  return (
    <>
      <motion.div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '8px 12px',
          background: 'rgba(255, 255, 255, 0.7)',
          borderRadius: 20,
          margin: 'calc(6px + env(safe-area-inset-top)) 8px 0',
          backdropFilter: 'blur(10px)',
          boxShadow: '0 2px 12px rgba(27, 94, 32, 0.08)',
          position: 'relative',
          zIndex: 10,
          border: '1px solid rgba(129, 199, 132, 0.3)',
        }}
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
      >
        <motion.button
          onTap={onMenuOpen}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          style={{
            background: 'linear-gradient(135deg, #66BB6A 0%, #43A047 100%)',
            color: 'white',
            border: 'none',
            borderRadius: 14,
            padding: '6px 14px',
            fontSize: 14,
            fontWeight: 800,
            cursor: 'pointer',
            fontFamily: 'inherit',
            boxShadow: '0 2px 8px rgba(67, 160, 71, 0.3)',
            display: 'flex',
            alignItems: 'center',
            gap: 4,
          }}
        >
          🌿
        </motion.button>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
            <div style={{ opacity: gameStatus === 'playing' ? 1 : 0.5, fontVariantNumeric: 'tabular-nums' }}>{formatTime(timeElapsed)}</div>
            <div style={{ opacity: 0.7 }}>{diffLabel}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 3, color: '#D32F2F' }}>
              <span>🌹</span>
              <span>{mistakes}</span>
            </div>
          </div>

          <div
            style={{
              width: '100%',
              maxWidth: 120,
              height: 6,
              background: 'rgba(129, 199, 132, 0.2)',
              borderRadius: 3,
              marginTop: 4,
              overflow: 'hidden',
            }}
          >
            <motion.div
              style={{
                height: '100%',
                background: 'linear-gradient(90deg, #66BB6A 0%, #00E676 100%)',
                borderRadius: 3,
              }}
              animate={{ width: `${gardenProgress}%` }}
              transition={{ type: 'spring', stiffness: 100 }}
            />
          </div>
        </div>

        <motion.button
          onTap={togglePause}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          style={{
            background: isPaused
              ? 'linear-gradient(135deg, #FFD600 0%, #FFA000 100%)'
              : 'linear-gradient(135deg, #81D4FA 0%, #29B6F6 100%)',
            color: 'white',
            border: 'none',
            borderRadius: 14,
            padding: '6px 14px',
            fontSize: 14,
            fontWeight: 800,
            cursor: 'pointer',
            fontFamily: 'inherit',
            boxShadow: isPaused
              ? '0 2px 8px rgba(255, 160, 0, 0.3)'
              : '0 2px 8px rgba(41, 182, 246, 0.3)',
          }}
          aria-label={isPaused ? 'Resume game' : 'Pause game'}
        >
          {isPaused ? '▶️' : '⏸️'}
        </motion.button>
      </motion.div>

      {isPaused && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 25,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(27, 94, 32, 0.35)',
            backdropFilter: 'blur(4px)',
          }}
          onClick={togglePause}
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            style={{
              padding: '18px 36px',
              borderRadius: 24,
              background: 'rgba(255,255,255,0.9)',
              boxShadow: '0 12px 40px rgba(27,94,32,0.25)',
              fontSize: 20,
              fontWeight: 800,
              color: 'var(--text-primary)',
            }}
          >
            ⏸️ Paused
          </motion.div>
        </div>
      )}
    </>
  );
};

export default TopBar;
