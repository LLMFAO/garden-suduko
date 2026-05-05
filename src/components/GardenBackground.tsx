import React from 'react';
import { motion } from 'framer-motion';

interface GardenBackgroundProps {
  progress: number;
  moves: number;
  gardenBoosts: number;
  onCollectBoost?: () => void;
}

interface GardenBoostToken {
  id: number;
  type: 'sun' | 'water';
  x: number;
  y: number;
  midX: number;
  endX: number;
  duration: number;
}

const BLOOM_COLORS = ['#F6EFE0', '#D9A7B4', '#B997C9', '#E8C2A4', '#F8F3E8', '#C47E92'];

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));
const reveal = (progress: number, start: number, range = 0.16) =>
  clamp01((progress - start) / range);

const TOP_FLOWERS = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  x: 5 + ((i * 34) % 90),
  y: 4 + ((i * 13) % 18),
  size: 0.6 + (i % 3) * 0.15,
  start: 0.05 + i * 0.045,
}));

const BOTTOM_FLOWERS = Array.from({ length: 22 }, (_, i) => ({
  id: i + 100,
  x: 4 + ((i * 31) % 92),
  y: 78 + ((i * 11) % 18),
  size: 0.65 + (i % 4) * 0.12,
  start: 0.12 + i * 0.035,
}));

const SimpleFlowerSVG: React.FC<{ color: string; size: number }> = ({ color, size }) => (
  <svg width={28 * size} height={36 * size} viewBox="0 0 28 36" style={{ overflow: 'visible' }}>
    <path d="M14 36 Q14 22 14 14" stroke="#596F50" strokeWidth="2" fill="none" strokeLinecap="round" />
    <path d="M14 26 Q9 23 7 19 Q12 21 14 26" fill="#7EA06B" opacity="0.8" />
    <path d="M14 22 Q20 19 22 15 Q17 18 14 22" fill="#7EA06B" opacity="0.7" />
    <g opacity="0.9">
      <ellipse cx="14" cy="9" rx="3" ry="5" fill={color} />
      <ellipse cx="9" cy="13" rx="2.8" ry="4.6" fill={color} opacity="0.85" transform="rotate(-45 9 13)" />
      <ellipse cx="19" cy="13" rx="2.8" ry="4.6" fill={color} opacity="0.85" transform="rotate(45 19 13)" />
      <ellipse cx="11" cy="18" rx="2.4" ry="4" fill={color} opacity="0.75" transform="rotate(30 11 18)" />
      <ellipse cx="17" cy="18" rx="2.4" ry="4" fill={color} opacity="0.75" transform="rotate(-30 17 18)" />
      <circle cx="14" cy="14" r="2.2" fill="#E8D88A" opacity="0.95" />
    </g>
  </svg>
);

export const GardenBackground: React.FC<GardenBackgroundProps> = ({
  progress,
  moves,
  gardenBoosts,
  onCollectBoost,
}) => {
  const [boostTokens, setBoostTokens] = React.useState<GardenBoostToken[]>([]);
  const previousActivity = React.useRef(moves);
  const tokenId = React.useRef(0);
  const collectedTokenIds = React.useRef<Set<number>>(new Set());

  const activityProgress = moves === 0 ? 0 : Math.min(0.96, 0.05 + moves / 145);
  const boostProgress = Math.min(0.32, gardenBoosts * 0.025);
  const totalProgress = Math.min(1, Math.max(progress, activityProgress) + boostProgress);

  React.useEffect(() => {
    if (moves < previousActivity.current) {
      previousActivity.current = moves;
      collectedTokenIds.current.clear();
      setBoostTokens([]);
      return;
    }

    if (moves <= previousActivity.current) return;

    const bubbleType: GardenBoostToken['type'] = Math.random() > 0.5 ? 'sun' : 'water';
    const createdTokens: GardenBoostToken[] = [
      {
        id: tokenId.current++,
        type: bubbleType,
        x: 14 + Math.random() * 72,
        y: 10 + Math.random() * 24,
        midX: 0,
        endX: 0,
        duration: 13 + Math.random() * 5,
      },
    ].map((token) => {
      const drift = Math.random() > 0.5 ? 1 : -1;
      const midX = Math.max(8, Math.min(92, token.x + drift * (5 + Math.random() * 8)));
      const endX = Math.max(8, Math.min(92, token.x - drift * (3 + Math.random() * 7)));
      return { ...token, midX, endX };
    });

    previousActivity.current = moves;
    setBoostTokens((tokens) => [...tokens.slice(-8), ...createdTokens]);
  }, [moves]);

  const collectBoostToken = (id: number) => {
    if (collectedTokenIds.current.has(id)) return;
    collectedTokenIds.current.add(id);
    onCollectBoost?.();
    setBoostTokens((tokens) => tokens.filter((token) => token.id !== id));
  };

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        zIndex: 0,
      }}
    >
      {/* Top edge flowers */}
      {TOP_FLOWERS.map((flower) => {
        const flowerProgress = reveal(totalProgress, flower.start, 0.12);
        if (flowerProgress <= 0) return null;
        return (
          <motion.div
            key={flower.id}
            style={{
              position: 'absolute',
              left: `${flower.x}%`,
              top: `${flower.y}%`,
              transform: 'translate(-50%, 0)',
              filter: 'drop-shadow(0 3px 3px rgba(41, 69, 43, 0.12))',
            }}
            initial={{ opacity: 0, scale: 0.45, y: 7 }}
            animate={{ opacity: 0.92, scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 210, damping: 18 }}
          >
            <motion.div
              animate={{ y: [0, -2, 0], rotate: [0, 1.5, -1.5, 0] }}
              transition={{ duration: 5 + flower.id * 0.3, repeat: Infinity, ease: 'easeInOut' }}
            >
              <SimpleFlowerSVG color={BLOOM_COLORS[flower.id % BLOOM_COLORS.length]} size={flower.size} />
            </motion.div>
          </motion.div>
        );
      })}

      {/* Bottom edge flowers */}
      {BOTTOM_FLOWERS.map((flower) => {
        const flowerProgress = reveal(totalProgress, flower.start, 0.12);
        if (flowerProgress <= 0) return null;
        return (
          <motion.div
            key={flower.id}
            style={{
              position: 'absolute',
              left: `${flower.x}%`,
              top: `${flower.y}%`,
              transform: 'translate(-50%, -100%)',
              filter: 'drop-shadow(0 3px 3px rgba(41, 69, 43, 0.12))',
            }}
            initial={{ opacity: 0, scale: 0.45, y: 7 }}
            animate={{ opacity: 0.92, scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 210, damping: 18 }}
          >
            <motion.div
              animate={{ y: [0, -2, 0], rotate: [0, 1.5, -1.5, 0] }}
              transition={{ duration: 5 + flower.id * 0.3, repeat: Infinity, ease: 'easeInOut' }}
            >
              <SimpleFlowerSVG color={BLOOM_COLORS[flower.id % BLOOM_COLORS.length]} size={flower.size} />
            </motion.div>
          </motion.div>
        );
      })}

      {/* Boost tokens */}
      {boostTokens.map((token) => (
        <motion.button
          key={token.id}
          type="button"
          aria-label={token.type === 'sun' ? 'Collect sunshine' : 'Collect water'}
          onPointerDown={(event) => {
            event.stopPropagation();
            collectBoostToken(token.id);
          }}
          onClick={(event) => {
            event.stopPropagation();
            collectBoostToken(token.id);
          }}
          onAnimationComplete={() => collectBoostToken(token.id)}
          style={{
            position: 'absolute',
            width: 40,
            height: 40,
            border: 'none',
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.78)',
            cursor: 'pointer',
            pointerEvents: 'auto',
            filter: 'drop-shadow(0 5px 10px rgba(44, 76, 46, 0.22))',
            zIndex: 30,
            transform: 'translate(-50%, -50%)',
            padding: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 20,
          }}
          initial={{ opacity: 0, scale: 0.35, left: `${token.x}%`, top: `${token.y}%` }}
          animate={{
            opacity: [0, 1, 1, 0.95, 0.82],
            scale: [0.35, 1.03, 0.98, 1.02, 0.96],
            left: [`${token.x}%`, `${token.midX}%`, `${token.endX}%`],
            top: [`${token.y}%`, `${Math.max(token.y + 7, 34)}%`, `${Math.max(token.y + 16, 50)}%`, '65%'],
          }}
          exit={{ opacity: 0, scale: 0 }}
          whileHover={{ scale: 1.12 }}
          whileTap={{ scale: 0.82 }}
          transition={{
            duration: token.duration,
            ease: 'easeInOut',
            left: { duration: token.duration, ease: 'easeInOut' },
            top: { duration: token.duration, ease: 'easeInOut' },
            scale: { duration: token.duration, ease: 'easeInOut' },
            opacity: { duration: token.duration, ease: 'easeInOut' },
          }}
        >
          {token.type === 'sun' ? '☀️' : '💧'}
        </motion.button>
      ))}
    </div>
  );
};

export default GardenBackground;
