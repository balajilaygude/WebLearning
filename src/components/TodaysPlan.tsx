import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, Plus, Sparkles, Filter } from 'lucide-react';
import type { DailyTask, Priority } from '../types/task';
import { TaskCard } from './TaskCard';

export type StatusFilter = 'all' | 'pending' | 'completed';
export type PriorityFilter = 'all' | Priority;

interface TodaysPlanProps {
  title?: string;
  subtitle?: string;
  tasks: DailyTask[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  priorityFilter: PriorityFilter;
  onPriorityFilterChange: (p: PriorityFilter) => void;
  statusFilter: StatusFilter;
  onStatusFilterChange: (s: StatusFilter) => void;
  onToggleTask: (id: string) => void;
  onEditTask: (task: DailyTask) => void;
  onDeleteTask: (task: DailyTask) => void;
  onOpenNewTask: () => void;
  hideStatusFilter?: boolean;
}

export const TodaysPlan: React.FC<TodaysPlanProps> = ({
  title = "Today's Plan",
  subtitle = 'Automatically sorted by priority — unfinished tasks stay on top.',
  tasks,
  searchQuery,
  onSearchChange,
  priorityFilter,
  onPriorityFilterChange,
  statusFilter,
  onStatusFilterChange,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onOpenNewTask,
  hideStatusFilter = false,
}) => {
  const filteredTasks = tasks.filter((t) => {
    if (
      searchQuery.trim() &&
      !t.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
    ) {
      return false;
    }
    if (priorityFilter !== 'all' && t.priority !== priorityFilter) {
      return false;
    }
    if (statusFilter === 'pending' && t.completed) return false;
    if (statusFilter === 'completed' && !t.completed) return false;
    return true;
  });

  return (
    <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-5">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900">
            {title}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onOpenNewTask}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 text-white text-xs font-semibold btn-glow-blue cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Task
        </motion.button>
      </div>

      {/* Search & Filters Bar */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tasks by title..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white/85 border border-blue-200/70 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-white/80 border border-blue-100 rounded-2xl p-1">
            <Filter className="w-3.5 h-3.5 text-blue-500 ml-2 mr-1" />
            {(['all', 'high', 'medium', 'low'] as PriorityFilter[]).map((p) => (
              <button
                key={p}
                onClick={() => onPriorityFilterChange(p)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold capitalize transition-all cursor-pointer ${
                  priorityFilter === p
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-blue-700 hover:bg-blue-50'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          {!hideStatusFilter && (
            <div className="flex items-center gap-1 bg-white/80 border border-blue-100 rounded-2xl p-1">
              {(['all', 'pending', 'completed'] as StatusFilter[]).map((s) => (
                <button
                  key={s}
                  onClick={() => onStatusFilterChange(s)}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold capitalize transition-all cursor-pointer ${
                    statusFilter === s
                      ? 'bg-sky-500 text-white shadow-sm'
                      : 'text-slate-600 hover:text-blue-700 hover:bg-blue-50'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Task List or Empty State */}
      {filteredTasks.length > 0 ? (
        <motion.div layout className="space-y-3">
          <AnimatePresence mode="popLayout">
            {filteredTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggle={onToggleTask}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="py-12 px-4 text-center rounded-2xl border border-dashed border-blue-200 bg-white/50 flex flex-col items-center"
        >
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-100 to-sky-100 text-blue-600 flex items-center justify-center mb-3 shadow-inner">
            <Sparkles className="w-7 h-7" />
          </div>
          <h4 className="text-sm font-bold text-slate-800">
            {tasks.length === 0
              ? 'Your plan is clear for today'
              : 'No matching tasks found'}
          </h4>
          <p className="text-xs text-slate-500 max-w-xs mt-1">
            {tasks.length === 0
              ? 'Add a one-time task or a recurring daily habit to start building momentum.'
              : 'Try adjusting your search query or priority filters.'}
          </p>
          {tasks.length === 0 && (
            <button
              onClick={onOpenNewTask}
              className="mt-4 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
            >
              Create First Task
            </button>
          )}
        </motion.div>
      )}
    </section>
  );
};
