import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Delete, Lock, ShieldCheck, Sparkles } from 'lucide-react';

interface PinLockOverlayProps {
  onUnlock: () => void;
}

const VALID_PIN = '4080';

export const PinLockOverlay: React.FC<PinLockOverlayProps> = ({ onUnlock }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handleDigit = useCallback(
    (digit: string) => {
      if (pin.length >= 4) return;
      const next = pin + digit;
      setPin(next);
      setError(false);

      if (next.length === 4) {
        if (next === VALID_PIN) {
          setTimeout(() => {
            onUnlock();
          }, 160);
        } else {
          setError(true);
          setTimeout(() => {
            setPin('');
          }, 420);
        }
      }
    },
    [pin, onUnlock]
  );

  const handleBackspace = useCallback(() => {
    setError(false);
    setPin((prev) => prev.slice(0, -1));
  }, []);

  const handleClear = useCallback(() => {
    setError(false);
    setPin('');
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleClear();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleDigit, handleBackspace, handleClear]);

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-blue-950/20 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.96 }}
        animate={
          error
            ? { opacity: 1, y: 0, scale: 1, x: [0, -10, 10, -8, 8, 0] }
            : { opacity: 1, y: 0, scale: 1, x: 0 }
        }
        transition={{ duration: error ? 0.35 : 0.35 }}
        className="w-full max-w-xs sm:max-w-sm glass-panel bg-white/90 rounded-3xl p-6 sm:p-7 shadow-2xl border border-blue-200/90 text-center"
      >
        {/* App Emblem */}
        <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-sky-400 flex items-center justify-center text-white shadow-lg shadow-blue-500/30 mb-4">
          {pin === VALID_PIN ? (
            <ShieldCheck className="w-7 h-7" />
          ) : (
            <Lock className="w-6 h-6" />
          )}
        </div>

        <div className="flex items-center justify-center gap-1.5">
          <Sparkles className="w-4 h-4 text-blue-600" />
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
            Day<span className="text-blue-600">Flow</span>
          </h2>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Enter your 4-digit PIN to unlock your dashboard
        </p>

        {/* PIN Dots */}
        <div className="flex items-center justify-center gap-4 my-6">
          {[0, 1, 2, 3].map((idx) => {
            const filled = idx < pin.length;
            return (
              <motion.div
                key={idx}
                animate={{
                  scale: filled ? 1.18 : 1,
                }}
                transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                className={`w-4 h-4 rounded-full border-2 transition-colors ${
                  error
                    ? 'border-rose-500 bg-rose-500'
                    : filled
                    ? 'border-blue-600 bg-blue-600 shadow-sm shadow-blue-500/40'
                    : 'border-blue-200 bg-white'
                }`}
              />
            );
          })}
        </div>

        <div className="h-4 mb-3">
          {error && (
            <p className="text-xs font-semibold text-rose-500">
              Incorrect PIN. Please try again.
            </p>
          )}
        </div>

        {/* Touch-friendly Numeric Keypad */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          {keys.map((digit) => (
            <motion.button
              key={digit}
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => handleDigit(digit)}
              className="h-13 sm:h-14 rounded-2xl bg-white/95 hover:bg-blue-50 active:bg-blue-100 border border-blue-100 text-lg font-bold text-slate-800 shadow-xs transition-colors cursor-pointer select-none"
            >
              {digit}
            </motion.button>
          ))}

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={handleClear}
            className="h-13 sm:h-14 rounded-2xl bg-white/75 hover:bg-slate-100 border border-blue-100 text-xs font-semibold text-slate-500 transition-colors cursor-pointer select-none"
          >
            Clear
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => handleDigit('0')}
            className="h-13 sm:h-14 rounded-2xl bg-white/95 hover:bg-blue-50 active:bg-blue-100 border border-blue-100 text-lg font-bold text-slate-800 shadow-xs transition-colors cursor-pointer select-none"
          >
            0
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={handleBackspace}
            aria-label="Backspace"
            className="h-13 sm:h-14 rounded-2xl bg-white/75 hover:bg-blue-50 border border-blue-100 text-slate-600 flex items-center justify-center transition-colors cursor-pointer select-none"
          >
            <Delete className="w-5 h-5" />
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
};
