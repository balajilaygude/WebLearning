import React from 'react';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  CheckSquare,
  Repeat,
  CheckCircle2,
  Settings,
  Sparkles,
  Plus,
} from 'lucide-react';
import type { NavSection } from '../types/task';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  onOpenNewTask: () => void;
  counts: {
    todayPending: number;
    regularActive: number;
    completed: number;
  };
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'today', label: "Today's Tasks", icon: CheckSquare },
  { id: 'regular', label: 'Regular Tasks', icon: Repeat },
  { id: 'completed', label: 'Completed Tasks', icon: CheckCircle2 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  onOpenNewTask,
  counts,
}) => {
  const getBadge = (id: NavSection): number | null => {
    if (id === 'today' && counts.todayPending > 0) return counts.todayPending;
    if (id === 'regular' && counts.regularActive > 0) return counts.regularActive;
    if (id === 'completed' && counts.completed > 0) return counts.completed;
    return null;
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-68 shrink-0 h-[calc(100vh-2rem)] sticky top-4 ml-4 my-4 glass-panel rounded-3xl p-5 justify-between">
        <div>
          {/* Brand */}
          <div className="flex items-center gap-3 px-2 mb-7">
            <motion.div
              whileHover={{ rotate: 8, scale: 1.05 }}
              className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-sky-400 flex items-center justify-center text-white shadow-lg shadow-blue-500/30"
            >
              <Sparkles className="w-5 h-5" />
            </motion.div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900 leading-none">
                Day<span className="text-blue-600">Flow</span>
              </h1>
              <p className="text-[11px] font-medium text-slate-500 mt-1">
                Daily Focus Planner
              </p>
            </div>
          </div>

          {/* Primary Quick Add Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onOpenNewTask}
            className="w-full mb-6 py-3 px-4 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 text-white font-semibold text-sm flex items-center justify-center gap-2 btn-glow-blue cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            New Task
          </motion.button>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              const badge = getBadge(item.id);

              return (
                <button
                  key={item.id}
                  onClick={() => onSelectSection(item.id)}
                  className={`relative w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-600 hover:text-blue-700 hover:bg-blue-50/80'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeNavPill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 shadow-md shadow-blue-500/25"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </span>
                  {badge !== null && (
                    <span
                      className={`relative z-10 text-xs font-semibold px-2 py-0.5 rounded-full ${
                        isActive
                          ? 'bg-white/25 text-white'
                          : 'bg-blue-100/90 text-blue-700'
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Blue & White Glass Info Card */}
        <div className="glass-blue-accent rounded-2xl p-4 text-white">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-100">
            <Repeat className="w-3.5 h-3.5" />
            Auto Daily Reset
          </div>
          <p className="text-xs text-blue-50/90 mt-1.5 leading-relaxed">
            One-time tasks clear at midnight. Regular tasks stay ready every morning.
          </p>
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-2.5 inset-x-2.5 z-40 glass-panel rounded-2xl px-1.5 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] flex items-center justify-around shadow-xl">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectSection(item.id)}
              className={`relative flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[11px] font-medium transition-colors cursor-pointer ${
                isActive ? 'text-blue-600' : 'text-slate-500'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="mobileNavPill"
                  className="absolute inset-0 rounded-xl bg-blue-100/80"
                />
              )}
              <Icon className="relative z-10 w-4 h-4" />
              <span className="relative z-10 truncate max-w-[60px]">
                {item.id === 'today'
                  ? 'Today'
                  : item.id === 'regular'
                  ? 'Regular'
                  : item.id === 'completed'
                  ? 'Done'
                  : item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
