import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Repeat, CalendarCheck, Clock, Sparkles } from 'lucide-react';
import type { Priority, TaskType } from '../types/task';

export interface TaskFormValues {
  title: string;
  description: string;
  priority: Priority;
  type: TaskType;
  dueTime: string;
}

interface TaskFormModalProps {
  isOpen: boolean;
  mode: 'create' | 'edit';
  initialValues?: Partial<TaskFormValues>;
  lockType?: boolean;
  heading?: string;
  onClose: () => void;
  onSubmit: (values: TaskFormValues) => void;
}

const PRIORITY_OPTIONS: Array<{
  value: Priority;
  label: string;
  dot: string;
  activeClass: string;
}> = [
  {
    value: 'high',
    label: 'High',
    dot: 'bg-rose-500',
    activeClass: 'border-rose-300 bg-rose-50 text-rose-700 ring-2 ring-rose-200',
  },
  {
    value: 'medium',
    label: 'Medium',
    dot: 'bg-amber-400',
    activeClass:
      'border-amber-300 bg-amber-50 text-amber-700 ring-2 ring-amber-200',
  },
  {
    value: 'low',
    label: 'Low',
    dot: 'bg-emerald-500',
    activeClass:
      'border-emerald-300 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-200',
  },
];

export const TaskFormModal: React.FC<TaskFormModalProps> = ({
  isOpen,
  mode,
  initialValues,
  lockType = false,
  heading,
  onClose,
  onSubmit,
}) => {
  const formKey = `${mode}-${initialValues?.title ?? ''}-${initialValues?.type ?? 'one-time'}-${initialValues?.priority ?? 'medium'}`;

  if (!isOpen) {
    return <AnimatePresence>{null}</AnimatePresence>;
  }

  return (
    <AnimatePresence>
      <TaskFormModalInner
        key={formKey}
        mode={mode}
        initialValues={initialValues}
        lockType={lockType}
        heading={heading}
        onClose={onClose}
        onSubmit={onSubmit}
      />
    </AnimatePresence>
  );
};

const TaskFormModalInner: React.FC<Omit<TaskFormModalProps, 'isOpen'>> = ({
  mode,
  initialValues,
  lockType = false,
  heading,
  onClose,
  onSubmit,
}) => {
  const [title, setTitle] = useState(initialValues?.title ?? '');
  const [description, setDescription] = useState(
    initialValues?.description ?? ''
  );
  const [priority, setPriority] = useState<Priority>(
    initialValues?.priority ?? 'medium'
  );
  const [type, setType] = useState<TaskType>(initialValues?.type ?? 'one-time');
  const [dueTime, setDueTime] = useState(initialValues?.dueTime ?? '');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Please enter a task title.');
      return;
    }
    onSubmit({
      title: trimmed,
      description: description.trim(),
      priority,
      type,
      dueTime,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/35 backdrop-blur-sm"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="relative w-full max-w-lg glass-panel bg-white/95 rounded-3xl p-6 sm:p-7 shadow-2xl border border-blue-200/80"
          >
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-sky-400 flex items-center justify-center text-white shadow-md shadow-blue-500/25">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {heading ||
                      (mode === 'create' ? 'Create New Task' : 'Edit Task')}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Tasks automatically sort by priority
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-blue-50 transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Title */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Task Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="e.g., Review sprint deliverables"
                  autoFocus
                  className="w-full px-4 py-2.5 rounded-2xl bg-white border border-blue-200/80 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/35 focus:border-blue-500 transition-all"
                />
                {error && (
                  <p className="text-xs text-rose-500 mt-1 font-medium">
                    {error}
                  </p>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Description{' '}
                  <span className="text-slate-400 font-normal">(optional)</span>
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Add helpful context or notes..."
                  className="w-full px-4 py-2.5 rounded-2xl bg-white border border-blue-200/80 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/35 focus:border-blue-500 transition-all resize-none"
                />
              </div>

              {/* Priority */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Priority Level
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {PRIORITY_OPTIONS.map((opt) => {
                    const selected = priority === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setPriority(opt.value)}
                        className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl border text-xs font-semibold transition-all cursor-pointer ${
                          selected
                            ? opt.activeClass
                            : 'border-slate-200 bg-white/70 text-slate-600 hover:border-blue-200 hover:bg-blue-50/40'
                        }`}
                      >
                        <span className={`w-2.5 h-2.5 rounded-full ${opt.dot}`} />
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Task Type & Due Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {!lockType && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Task Type
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setType('one-time')}
                        className={`flex items-center justify-center gap-1.5 py-2.5 px-2.5 rounded-2xl border text-xs font-semibold transition-all cursor-pointer ${
                          type === 'one-time'
                            ? 'border-blue-500 bg-blue-50 text-blue-700 ring-2 ring-blue-200'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-blue-50/40'
                        }`}
                      >
                        <CalendarCheck className="w-3.5 h-3.5" />
                        One-time
                      </button>
                      <button
                        type="button"
                        onClick={() => setType('regular')}
                        className={`flex items-center justify-center gap-1.5 py-2.5 px-2.5 rounded-2xl border text-xs font-semibold transition-all cursor-pointer ${
                          type === 'regular'
                            ? 'border-blue-500 bg-blue-50 text-blue-700 ring-2 ring-blue-200'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-blue-50/40'
                        }`}
                      >
                        <Repeat className="w-3.5 h-3.5" />
                        Regular
                      </button>
                    </div>
                  </div>
                )}

                <div className={lockType ? 'sm:col-span-2' : ''}>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Due Time{' '}
                    <span className="text-slate-400 font-normal">
                      (optional)
                    </span>
                  </label>
                  <div className="relative">
                    <Clock className="w-4 h-4 text-blue-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="time"
                      value={dueTime}
                      onChange={(e) => setDueTime(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl bg-white border border-blue-200/80 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/35 focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              {type === 'regular' && !lockType && (
                <p className="text-[11px] text-blue-700 bg-blue-50/90 border border-blue-200/70 rounded-xl px-3 py-2">
                  Regular tasks repeat every day automatically and are never
                  cleared at midnight.
                </p>
              )}

              {/* Actions */}
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-2xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 text-white text-xs font-semibold btn-glow-blue cursor-pointer"
                >
                  {mode === 'create' ? 'Add Task' : 'Save Changes'}
                </motion.button>
              </div>
            </form>
          </motion.div>
        </div>
  );
};
