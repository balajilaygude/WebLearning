import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Repeat,
  Plus,
  Pause,
  Play,
  Pencil,
  Trash2,
  Clock,
  Sparkles,
} from 'lucide-react';
import type { Priority, RegularTask } from '../types/task';
import { formatDueTime } from '../utils/dateUtils';

interface RegularTasksSectionProps {
  regularTasks: RegularTask[];
  onAddRegular: () => void;
  onEditRegular: (task: RegularTask) => void;
  onTogglePause: (id: string) => void;
  onDeleteRegular: (task: RegularTask) => void;
}

const PRIORITY_BADGE: Record<Priority, { label: string; cls: string }> = {
  high: { label: 'High', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
  medium: {
    label: 'Medium',
    cls: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  low: {
    label: 'Low',
    cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
};

export const RegularTasksSection: React.FC<RegularTasksSectionProps> = ({
  regularTasks,
  onAddRegular,
  onEditRegular,
  onTogglePause,
  onDeleteRegular,
}) => {

  return (
    <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-sky-400 text-white flex items-center justify-center shrink-0 shadow-md shadow-blue-500/25">
            <Repeat className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900">
              Regular Tasks
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Recurring daily habits that stay across midnight resets and reset
              to pending every morning.
            </p>
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onAddRegular}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 text-white text-xs font-semibold btn-glow-blue cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Regular Task
        </motion.button>
      </div>

      {/* Regular Tasks Grid */}
      {regularTasks.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <AnimatePresence mode="popLayout">
            {regularTasks.map((task) => {
              const p = PRIORITY_BADGE[task.priority];
              return (
                <motion.div
                  key={task.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: task.paused ? 0.65 : 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.22 }}
                  className="glass-card glass-card-hover rounded-2xl p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-sm font-bold text-slate-900 leading-snug">
                        {task.title}
                      </h4>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${
                          task.paused
                            ? 'bg-slate-100 text-slate-500 border-slate-200'
                            : 'bg-blue-50 text-blue-700 border-blue-200'
                        }`}
                      >
                        {task.paused ? 'Paused' : 'Active Daily'}
                      </span>
                    </div>

                    {task.description && (
                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                        {task.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-blue-100/80">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${p.cls}`}
                      >
                        {p.label}
                      </span>
                      {task.dueTime && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600">
                          <Clock className="w-3 h-3" />
                          {formatDueTime(task.dueTime)}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => onTogglePause(task.id)}
                        title={
                          task.paused
                            ? 'Resume daily recurrence'
                            : 'Pause daily recurrence'
                        }
                        className={`p-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                          task.paused
                            ? 'text-emerald-600 hover:bg-emerald-50'
                            : 'text-amber-600 hover:bg-amber-50'
                        }`}
                      >
                        {task.paused ? (
                          <Play className="w-4 h-4" />
                        ) : (
                          <Pause className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        onClick={() => onEditRegular(task)}
                        title="Edit regular task"
                        className="p-1.5 rounded-xl text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDeleteRegular(task)}
                        title="Delete regular task"
                        className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      ) : (
        <div className="py-10 px-4 text-center rounded-2xl border border-dashed border-blue-200 bg-white/50">
          <Sparkles className="w-7 h-7 text-blue-500 mx-auto mb-2" />
          <p className="text-sm font-bold text-slate-800">
            No regular tasks yet
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Add daily habits like Exercise, Reading, or Hydration so they appear
            automatically every morning.
          </p>
        </div>
      )}
    </section>
  );
};
