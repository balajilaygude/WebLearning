import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, Lock, Plus, Sparkles } from 'lucide-react';
import type { UserProfile } from '../types/task';
import {
  formatLiveTime,
  formatReadableDate,
  getTimeGreeting,
} from '../utils/dateUtils';

interface HeaderProps {
  profile: UserProfile;
  progressPercent: number;
  onOpenNewTask: () => void;
  onNavigateSettings: () => void;
  onLockApp: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  profile,
  progressPercent,
  onOpenNewTask,
  onNavigateSettings,
  onLockApp,
}) => {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const greeting = getTimeGreeting(now);
  const readableDate = formatReadableDate(now);
  const liveTime = formatLiveTime(now);

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="glass-panel rounded-3xl px-5 py-4 sm:px-7 sm:py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
    >
      {/* Left: Brand (mobile) + Greeting & Date/Time */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between md:justify-start gap-2.5">
          <div className="flex lg:hidden items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-sky-400 flex items-center justify-center text-white shadow-md shadow-blue-500/25">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="font-display font-extrabold text-lg text-slate-900">
              Day<span className="text-blue-600">Flow</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-medium text-blue-700 bg-blue-50/90 border border-blue-200/70 px-2.5 sm:px-3 py-1 rounded-full">
            <Calendar className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span>{readableDate}</span>
            <span className="text-blue-300">•</span>
            <Clock className="w-3.5 h-3.5 text-sky-500 shrink-0" />
            <span className="tabular-nums font-semibold">{liveTime}</span>
          </div>
        </div>

        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          {greeting},{' '}
          <span className="bg-gradient-to-r from-blue-700 to-sky-500 bg-clip-text text-transparent">
            {profile.name}
          </span>
        </h2>
      </div>

      {/* Right: Progress pill + Mobile Add + Lock + Profile Avatar */}
      <div className="flex items-center justify-between md:justify-end gap-2 sm:gap-3">
        {/* Today's Progress Pill */}
        <div className="flex items-center gap-2.5 sm:gap-3 bg-white/80 border border-blue-100 rounded-2xl px-3 sm:px-3.5 py-2 shadow-sm flex-1 sm:flex-initial justify-between sm:justify-start">
          <div className="text-left sm:text-right">
            <p className="text-[10px] sm:text-[11px] font-medium text-slate-500 leading-none">
              Today&apos;s Progress
            </p>
            <p className="text-xs sm:text-sm font-bold text-blue-700 mt-1 tabular-nums">
              {progressPercent}% Complete
            </p>
          </div>
          <div className="w-12 sm:w-14 h-2 bg-blue-100 rounded-full overflow-hidden shrink-0">
            <motion.div
              className="h-full bg-gradient-to-r from-blue-600 to-sky-400 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
          </div>
        </div>

        {/* Mobile Quick Add */}
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={onOpenNewTask}
          className="lg:hidden p-2.5 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-md shadow-blue-500/30 cursor-pointer shrink-0"
          aria-label="Add new task"
        >
          <Plus className="w-5 h-5" />
        </motion.button>

        {/* Lock App Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onLockApp}
          title="Lock Dashboard"
          aria-label="Lock Dashboard"
          className="p-2.5 rounded-2xl bg-white/85 border border-blue-100 hover:border-blue-300 text-blue-600 transition-colors cursor-pointer shadow-sm shrink-0"
        >
          <Lock className="w-4 h-4" />
        </motion.button>

        {/* Profile / Avatar */}
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={onNavigateSettings}
          title="Profile & Settings"
          className="flex items-center gap-2.5 pl-1.5 pr-1.5 sm:pr-3 py-1.5 rounded-2xl bg-white/85 border border-blue-100 hover:border-blue-300 transition-colors cursor-pointer shadow-sm shrink-0"
        >
          <div
            className={`w-9 h-9 rounded-xl bg-gradient-to-br ${profile.avatarColor} flex items-center justify-center text-white font-bold text-sm shadow-inner`}
          >
            {profile.avatarInitials}
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-bold text-slate-800 leading-tight">
              {profile.name}
            </p>
            <p className="text-[11px] text-slate-500 leading-tight">
              {profile.role}
            </p>
          </div>
        </motion.button>
      </div>
    </motion.header>
  );
};
