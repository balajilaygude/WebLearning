import React from 'react';
import { motion } from 'framer-motion';
import { Check, Clock, Pencil, Repeat, Trash2 } from 'lucide-react';
import type { DailyTask, Priority } from '../types/task';
import { formatDueTime } from '../utils/dateUtils';

interface TaskCardProps {
  task: DailyTask;
  onToggle: (id: string) => void;
  onEdit: (task: DailyTask) => void;
  onDelete: (task: DailyTask) => void;
}

const PRIORITY_STYLES: Record<
  Priority,
  { label: string; dot: string; badge: string; bar: string }
> = {
  high: {
    label: 'High',
    dot: 'bg-rose-500',
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    bar: 'bg-rose-500',
  },
  medium: {
    label: 'Medium',
    dot: 'bg-amber-400',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    bar: 'bg-amber-400',
  },
  low: {
    label: 'Low',
    dot: 'bg-emerald-500',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    bar: 'bg-emerald-500',
  },
};

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onToggle,
  onEdit,
  onDelete,
}) => {
  const pStyle = PRIORITY_STYLES[task.priority];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14, scale: 0.98 }}
      animate={{ opacity: task.completed ? 0.62 : 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: -24, scale: 0.95 }}
      transition={{
        layout: { type: 'spring', stiffness: 360, damping: 30 },
        duration: 0.25,
      }}
      className={`group relative glass-card glass-card-hover rounded-2xl p-4 sm:p-4.5 flex items-start gap-3.5 overflow-hidden ${
        task.completed ? 'bg-white/55' : ''
      }`}
    >
      {/* Left priority indicator bar */}
      <span
        className={`absolute left-0 top-3 bottom-3 w-1 rounded-r-full ${pStyle.bar}`}
      />

      {/* Animated Checkbox */}
      <motion.button
        whileTap={{ scale: 0.85 }}
        onClick={() => onToggle(task.id)}
        aria-label={task.completed ? 'Mark as pending' : 'Mark as completed'}
        className={`mt-0.5 w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all cursor-pointer ${
          task.completed
            ? 'bg-gradient-to-br from-blue-600 to-sky-400 border-blue-600 text-white shadow-sm shadow-blue-500/30'
            : 'border-blue-300 bg-white hover:border-blue-500'
        }`}
      >
        {task.completed && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 480, damping: 22 }}
          >
            <Check className="w-3.5 h-3.5 stroke-[3]" />
          </motion.span>
        )}
      </motion.button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h4
            className={`text-sm sm:text-[15px] font-semibold transition-all ${
              task.completed
                ? 'line-through text-slate-400'
                : 'text-slate-900'
            }`}
          >
            {task.title}
          </h4>

          {/* Priority Badge */}
          <span
            className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2 py-0.5 rounded-full border ${pStyle.badge}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${pStyle.dot}`} />
            {pStyle.label}
          </span>

          {/* Regular Badge */}
          {task.type === 'regular' && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              <Repeat className="w-3 h-3" />
              Regular
            </span>
          )}
        </div>

        {task.description && (
          <p
            className={`text-xs mt-1 leading-relaxed ${
              task.completed ? 'text-slate-400 line-through' : 'text-slate-600'
            }`}
          >
            {task.description}
          </p>
        )}

        {task.dueTime && (
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-blue-600 mt-2">
            <Clock className="w-3.5 h-3.5" />
            <span>{formatDueTime(task.dueTime)}</span>
          </div>
        )}
      </div>

      {/* Edit & Delete Actions */}
      <div className="flex items-center gap-1 shrink-0 opacity-90 sm:opacity-70 group-hover:opacity-100 transition-opacity">
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          onClick={() => onEdit(task)}
          title="Edit task"
          className="p-2 rounded-xl text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
        >
          <Pencil className="w-4 h-4" />
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          onClick={() => onDelete(task)}
          title="Delete task"
          className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
        </motion.button>
      </div>
    </motion.div>
  );
};
