import React from 'react';
import { motion } from 'framer-motion';

const ORBS = [
  {
    id: 1,
    size: 'w-[420px] h-[420px]',
    position: '-top-24 -left-24',
    color: 'bg-blue-400/25',
    x: [0, 40, -20, 0],
    y: [0, 30, 50, 0],
    duration: 20,
  },
  {
    id: 2,
    size: 'w-[360px] h-[360px]',
    position: 'top-1/3 -right-20',
    color: 'bg-sky-300/30',
    x: [0, -45, 20, 0],
    y: [0, -35, 30, 0],
    duration: 24,
  },
  {
    id: 3,
    size: 'w-[320px] h-[320px]',
    position: '-bottom-24 left-1/3',
    color: 'bg-blue-500/20',
    x: [0, 35, -35, 0],
    y: [0, -40, 20, 0],
    duration: 22,
  },
  {
    id: 4,
    size: 'w-[220px] h-[220px]',
    position: 'top-2/3 left-16',
    color: 'bg-white/75',
    x: [0, 25, -15, 0],
    y: [0, -25, 15, 0],
    duration: 16,
  },
];

export const AnimatedBackground: React.FC = () => {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden animated-blue-white-bg pointer-events-none">
      {/* Subtle architectural grid */}
      <div
        className="absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            'radial-gradient(rgba(37, 99, 235, 0.1) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Floating glowing blue & white orbs */}
      {ORBS.map((orb) => (
        <motion.div
          key={orb.id}
          className={`absolute rounded-full blur-3xl ${orb.size} ${orb.position} ${orb.color}`}
          animate={{
            x: orb.x,
            y: orb.y,
            scale: [1, 1.07, 0.96, 1],
          }}
          transition={{
            duration: orb.duration,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* Soft top light sheen */}
      <div className="absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-white/70 to-transparent" />
    </div>
  );
};
