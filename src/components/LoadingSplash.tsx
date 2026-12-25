import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

export const LoadingSplash: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.4, ease: 'easeInOut' }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center animated-blue-white-bg"
    >
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="glass-panel rounded-3xl px-10 py-9 flex flex-col items-center gap-4 shadow-2xl"
      >
        <div className="relative flex items-center justify-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
            className="w-16 h-16 rounded-2xl border-2 border-blue-200 border-t-blue-600"
          />
          <div className="absolute w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-sky-400 flex items-center justify-center text-white shadow-lg shadow-blue-500/35">
            <Sparkles className="w-6 h-6" />
          </div>
        </div>

        <div className="text-center">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Day<span className="text-blue-600">Flow</span>
          </h1>
          <p className="text-xs font-medium text-slate-500 mt-1">
            Syncing your daily plan...
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
};
