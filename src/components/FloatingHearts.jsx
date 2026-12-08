import React, { useMemo } from 'react';

const HEART_COLORS = ['#f06595', '#d6336c', '#faa2c1', '#db3aa6', '#ee6fc0'];

export default function FloatingHearts() {
  // Deterministic GPU-composited floating hearts (no per-frame JS overhead)
  const hearts = useMemo(() => {
    return Array.from({ length: 12 }).map((_, i) => ({
      id: i,
      left: `${5 + ((i * 8.3) % 88)}%`,
      size: 13 + ((i * 5) % 14),
      duration: `${13 + (i % 6) * 1.6}s`,
      delay: `${-(i * 1.4)}s`,
      opacity: (0.16 + (i % 4) * 0.05).toFixed(2),
      drift: `${i % 2 === 0 ? 18 : -18}px`,
      rot: `${i % 2 === 0 ? 22 : -22}deg`,
      color: HEART_COLORS[i % HEART_COLORS.length],
    }));
  }, []);

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-[1] select-none"
      style={{ contain: 'strict' }}
      aria-hidden="true"
    >
      {hearts.map((heart) => (
        <span
          key={heart.id}
          className="floating-heart absolute top-0"
          style={{
            left: heart.left,
            color: heart.color,
            fontSize: `${heart.size}px`,
            textShadow: '0 0 8px rgba(214, 51, 108, 0.28)',
            '--heart-dur': heart.duration,
            '--heart-delay': heart.delay,
            '--heart-opacity': heart.opacity,
            '--heart-drift': heart.drift,
            '--heart-rot': heart.rot,
          }}
        >
          ❤
        </span>
      ))}
    </div>
  );
}
