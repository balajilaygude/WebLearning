import React from 'react';
import { motion } from 'framer-motion';
import { ListTodo, CheckCircle2, Clock3, Flame } from 'lucide-react';

interface OverviewSectionProps {
  total: number;
  completed: number;
  pending: number;
  highPriority: number;
  progressPercent: number;
}

export const OverviewSection: React.FC<OverviewSectionProps> = ({
  total,
  completed,
  pending,
  highPriority,
  progressPercent,
}) => {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (progressPercent / 100) * circumference;

  const cards = [
    {
      label: 'Total Tasks',
      value: total,
      icon: ListTodo,
      accent: 'from-blue-600 to-blue-500',
      bgTint: 'bg-blue-50 text-blue-600',
      sub: 'Planned for today',
    },
    {
      label: 'Completed Tasks',
      value: completed,
      icon: CheckCircle2,
      accent: 'from-sky-500 to-cyan-400',
      bgTint: 'bg-sky-50 text-sky-600',
      sub: 'Checked off',
    },
    {
      label: 'Pending Tasks',
      value: pending,
      icon: Clock3,
      accent: 'from-indigo-500 to-blue-500',
      bgTint: 'bg-indigo-50 text-indigo-600',
      sub: 'Remaining today',
    },
    {
      label: 'High Priority',
      value: highPriority,
      icon: Flame,
      accent: 'from-rose-500 to-orange-400',
      bgTint: 'bg-rose-50 text-rose-600',
      sub: 'Needs focus first',
    },
  ];

  return (
    <section className="grid grid-cols-1 xl:grid-cols-12 gap-4">
      {/* 4 Summary Cards */}
      <div className="xl:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              whileHover={{ y: -3 }}
              className="glass-card glass-card-hover rounded-3xl p-4 sm:p-5 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center ${card.bgTint}`}
                >
                  <Icon className="w-5 h-5" />
                </span>
                <span
                  className={`h-1.5 w-8 rounded-full bg-gradient-to-r ${card.accent}`}
                />
              </div>

              <div className="mt-4">
                <motion.p
                  key={card.value}
                  initial={{ scale: 0.9, opacity: 0.6 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-2xl sm:text-3xl font-extrabold text-slate-900 tabular-nums"
                >
                  {card.value}
                </motion.p>
                <p className="text-xs font-semibold text-slate-700 mt-0.5">
                  {card.label}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">{card.sub}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Circular Animated Progress Indicator */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="xl:col-span-4 glass-blue-accent rounded-3xl p-5 text-white flex items-center justify-between gap-4 relative overflow-hidden"
      >
        {/* Subtle floating highlight */}
        <motion.div
          animate={{ y: [-4, 4, -4] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -right-8 -top-8 w-36 h-36 rounded-full bg-white/15 blur-2xl pointer-events-none"
        />

        <div className="space-y-1.5 relative z-10">
          <span className="inline-block text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/20 text-white">
            Daily Momentum
          </span>
          <h3 className="text-lg font-bold leading-snug">
            {progressPercent === 100 && total > 0
              ? 'All tasks completed!'
              : progressPercent >= 50
              ? 'Great pace today'
              : 'Ready to focus'}
          </h3>
          <p className="text-xs text-blue-100 leading-relaxed">
            {completed} of {total} tasks finished today.
          </p>
        </div>

        {/* SVG Circular Progress Ring */}
        <div className="relative w-28 h-28 shrink-0 flex items-center justify-center z-10">
          <svg className="w-28 h-28 -rotate-90" viewBox="0 0 104 104">
            <circle
              cx="52"
              cy="52"
              r={radius}
              stroke="rgba(255, 255, 255, 0.24)"
              strokeWidth="9"
              fill="transparent"
            />
            <motion.circle
              cx="52"
              cy="52"
              r={radius}
              stroke="#FFFFFF"
              strokeWidth="9"
              strokeLinecap="round"
              fill="transparent"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 0.85, ease: 'easeOut' }}
              style={{
                filter: 'drop-shadow(0 0 8px rgba(255,255,255,0.65))',
              }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xl font-extrabold tabular-nums">
              {progressPercent}%
            </span>
            <span className="text-[10px] font-medium text-blue-100 uppercase tracking-wider">
              Done
            </span>
          </div>
        </div>
      </motion.div>
    </section>
  );
};
