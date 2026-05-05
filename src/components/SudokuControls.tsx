import React from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../store/gameStore';

export const SudokuControls: React.FC = () => {
  const undo = useGameStore((s) => s.undo);
  const eraseCell = useGameStore((s) => s.eraseCell);
  const toggleNotesMode = useGameStore((s) => s.toggleNotesMode);
  const useHint = useGameStore((s) => s.useHint);
  const toggleCheckMode = useGameStore((s) => s.toggleCheckMode);
  const notesMode = useGameStore((s) => s.notesMode);

  const baseButtonStyle: React.CSSProperties = {
    width: 48,
    height: 48,
    borderRadius: 14,
    background: 'rgba(255, 255, 255, 0.75)',
    backdropFilter: 'blur(8px)',
    WebkitBackdropFilter: 'blur(8px)',
    border: '1px solid rgba(129, 199, 132, 0.25)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    cursor: 'pointer',
    padding: 0,
    outline: 'none',
  };

  const labelStyle: React.CSSProperties = {
    fontSize: 10,
    color: '#1B5E20',
    fontWeight: 600,
    lineHeight: 1,
    fontFamily: 'inherit',
  };

  const iconProps = {
    width: 20,
    height: 20,
    stroke: '#1B5E20',
    strokeWidth: 2,
    fill: 'none',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  const controls: {
    key: string;
    label: string;
    action: () => void;
    icon: React.ReactNode;
    active?: boolean;
  }[] = [
    {
      key: 'undo',
      label: 'Undo',
      action: undo,
      icon: (
        <svg viewBox="0 0 24 24" {...iconProps}>
          <path d="M3 7v6h6" />
          <path d="M21 17a9 9 0 0 0-9-9c-3.5 0-6.5 2-8 5" />
        </svg>
      ),
    },
    {
      key: 'erase',
      label: 'Erase',
      action: eraseCell,
      icon: (
        <svg viewBox="0 0 24 24" {...iconProps}>
          <path d="M18 6L6 18" />
          <path d="M6 6l12 12" />
        </svg>
      ),
    },
    {
      key: 'notes',
      label: 'Notes',
      action: toggleNotesMode,
      active: notesMode,
      icon: (
        <svg viewBox="0 0 24 24" {...iconProps}>
          <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
        </svg>
      ),
    },
    {
      key: 'hint',
      label: 'Hint',
      action: useHint,
      icon: (
        <svg viewBox="0 0 24 24" {...iconProps}>
          <path d="M9 18h6" />
          <path d="M10 22h4" />
          <path d="M12 2a7 7 0 0 0-7 7c0 2.38 1.19 4.48 3 5.74V17a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-2.26c1.81-1.26 3-3.36 3-5.74a7 7 0 0 0-7-7z" />
        </svg>
      ),
    },
    {
      key: 'check',
      label: 'Check',
      action: toggleCheckMode,
      icon: (
        <svg viewBox="0 0 24 24" {...iconProps}>
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
      ),
    },
  ];

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'row',
        gap: 8,
        justifyContent: 'center',
        padding: '8px 4px',
      }}
    >
      {controls.map((c) => (
        <motion.button
          key={c.key}
          onClick={c.action}
          whileTap={{ scale: 0.9 }}
          aria-pressed={c.active ?? false}
          style={{
            ...baseButtonStyle,
            ...(c.active ? { background: 'rgba(255, 214, 0, 0.25)' } : {}),
          }}
        >
          {c.icon}
          <span style={labelStyle}>{c.label}</span>
        </motion.button>
      ))}
    </div>
  );
};

export default SudokuControls;
