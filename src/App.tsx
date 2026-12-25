import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type {
  DailyTask,
  DayFlowState,
  NavSection,
  RegularTask,
  ToastMessage,
  UserProfile,
} from './types/task';
import { getLocalDateKey } from './utils/dateUtils';
import {
  createDailyInstanceFromRegular,
  createId,
  loadDayFlowState,
  reconcileDailyState,
  saveDayFlowState,
  sortRegularTasks,
  sortTasksByPriority,
} from './utils/storage';
import { AnimatedBackground } from './components/AnimatedBackground';
import { LoadingSplash } from './components/LoadingSplash';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { OverviewSection } from './components/OverviewSection';
import {
  type PriorityFilter,
  type StatusFilter,
  TodaysPlan,
} from './components/TodaysPlan';
import { RegularTasksSection } from './components/RegularTasksSection';
import { SettingsSection } from './components/SettingsSection';
import { TaskFormModal, type TaskFormValues } from './components/TaskFormModal';
import { ConfirmModal } from './components/ConfirmModal';
import { ToastContainer } from './components/ToastContainer';
import { PinLockOverlay } from './components/PinLockOverlay';

export function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [state, setState] = useState<DayFlowState>(() => loadDayFlowState().state);
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Search & filters
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  // Task Modal state
  const [taskModal, setTaskModal] = useState<{
    isOpen: boolean;
    mode: 'create' | 'edit';
    targetKind: 'daily' | 'regular';
    editingDailyTask?: DailyTask;
    editingRegularTask?: RegularTask;
    lockType?: boolean;
  }>({
    isOpen: false,
    mode: 'create',
    targetKind: 'daily',
  });

  // Delete Confirmation state
  const [deleteTarget, setDeleteTarget] = useState<{
    kind: 'daily' | 'regular' | 'clear-today';
    id?: string;
    title: string;
    description: string;
  } | null>(null);

  const pushToast = useCallback(
    (message: string, type: ToastMessage['type'] = 'info') => {
      const id = createId('toast');
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    []
  );

  // Brief initial loading animation
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 750);
    return () => clearTimeout(timer);
  }, []);

  // Persist every state change to LocalStorage
  useEffect(() => {
    saveDayFlowState(state);
  }, [state]);

  // Automatic Midnight / Calendar Date Change Detection
  useEffect(() => {
    const checkDateRollover = () => {
      const currentKey = getLocalDateKey();
      setState((prev) => {
        if (prev.lastActiveDate === currentKey) return prev;
        const { state: resetState, didReset } = reconcileDailyState(
          prev,
          currentKey
        );
        if (didReset) {
          pushToast(
            'New day started! One-time tasks cleared and regular tasks refreshed.',
            'info'
          );
        }
        return resetState;
      });
    };

    const interval = setInterval(checkDateRollover, 30000);
    window.addEventListener('focus', checkDateRollover);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', checkDateRollover);
    };
  }, [pushToast]);

  // Computed metrics
  const metrics = useMemo(() => {
    const total = state.todayTasks.length;
    const completed = state.todayTasks.filter((t) => t.completed).length;
    const pending = total - completed;
    const highPriority = state.todayTasks.filter(
      (t) => t.priority === 'high' && !t.completed
    ).length;
    const progressPercent =
      total === 0 ? 0 : Math.round((completed / total) * 100);
    const regularActive = state.regularTasks.filter((r) => !r.paused).length;
    return {
      total,
      completed,
      pending,
      highPriority,
      progressPercent,
      regularActive,
    };
  }, [state.todayTasks, state.regularTasks]);

  const completedTasks = useMemo(
    () => state.todayTasks.filter((t) => t.completed),
    [state.todayTasks]
  );

  // Handlers
  const handleToggleTask = (id: string) => {
    let toggledTitle = '';
    let nowCompleted = false;

    setState((prev) => {
      const updated = prev.todayTasks.map((t) => {
        if (t.id !== id) return t;
        toggledTitle = t.title;
        nowCompleted = !t.completed;
        return {
          ...t,
          completed: nowCompleted,
          completedAt: nowCompleted ? new Date().toISOString() : undefined,
        };
      });
      return {
        ...prev,
        todayTasks: sortTasksByPriority(updated),
      };
    });

    if (toggledTitle) {
      pushToast(
        nowCompleted
          ? `Completed "${toggledTitle}"`
          : `Moved "${toggledTitle}" back to pending`,
        nowCompleted ? 'success' : 'info'
      );
    }
  };

  const handleTaskFormSubmit = (values: TaskFormValues) => {
    const nowIso = new Date().toISOString();

    if (taskModal.mode === 'create') {
      if (values.type === 'regular' || taskModal.targetKind === 'regular') {
        const newReg: RegularTask = {
          id: createId('reg'),
          title: values.title,
          description: values.description || undefined,
          priority: values.priority,
          dueTime: values.dueTime || undefined,
          paused: false,
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        const instance = createDailyInstanceFromRegular(newReg);

        setState((prev) => ({
          ...prev,
          regularTasks: sortRegularTasks([...prev.regularTasks, newReg]),
          todayTasks: sortTasksByPriority([...prev.todayTasks, instance]),
        }));
        pushToast(`Added regular task "${values.title}"`, 'success');
      } else {
        const newTask: DailyTask = {
          id: createId('task'),
          title: values.title,
          description: values.description || undefined,
          priority: values.priority,
          type: 'one-time',
          dueTime: values.dueTime || undefined,
          completed: false,
          createdAt: nowIso,
        };
        setState((prev) => ({
          ...prev,
          todayTasks: sortTasksByPriority([...prev.todayTasks, newTask]),
        }));
        pushToast(`Added "${values.title}" to today's plan`, 'success');
      }
      return;
    }

    // Edit mode
    if (taskModal.targetKind === 'regular' && taskModal.editingRegularTask) {
      const regId = taskModal.editingRegularTask.id;
      setState((prev) => {
        const updatedRegulars = sortRegularTasks(
          prev.regularTasks.map((r) =>
            r.id === regId
              ? {
                  ...r,
                  title: values.title,
                  description: values.description || undefined,
                  priority: values.priority,
                  dueTime: values.dueTime || undefined,
                  updatedAt: nowIso,
                }
              : r
          )
        );
        // Reflect edits in today's instance if present
        const updatedToday = sortTasksByPriority(
          prev.todayTasks.map((t) =>
            t.regularTaskId === regId
              ? {
                  ...t,
                  title: values.title,
                  description: values.description || undefined,
                  priority: values.priority,
                  dueTime: values.dueTime || undefined,
                }
              : t
          )
        );
        return {
          ...prev,
          regularTasks: updatedRegulars,
          todayTasks: updatedToday,
        };
      });
      pushToast(`Updated regular task "${values.title}"`, 'info');
    } else if (taskModal.editingDailyTask) {
      const target = taskModal.editingDailyTask;
      setState((prev) => {
        const updatedToday = sortTasksByPriority(
          prev.todayTasks.map((t) =>
            t.id === target.id
              ? {
                  ...t,
                  title: values.title,
                  description: values.description || undefined,
                  priority: values.priority,
                  dueTime: values.dueTime || undefined,
                }
              : t
          )
        );
        // If linked to a regular task, sync template too so future plans reflect changes
        const updatedRegulars = target.regularTaskId
          ? sortRegularTasks(
              prev.regularTasks.map((r) =>
                r.id === target.regularTaskId
                  ? {
                      ...r,
                      title: values.title,
                      description: values.description || undefined,
                      priority: values.priority,
                      dueTime: values.dueTime || undefined,
                      updatedAt: nowIso,
                    }
                  : r
              )
            )
          : prev.regularTasks;

        return {
          ...prev,
          todayTasks: updatedToday,
          regularTasks: updatedRegulars,
        };
      });
      pushToast(`Updated "${values.title}"`, 'info');
    }
  };

  const handleTogglePauseRegular = (regId: string) => {
    const target = state.regularTasks.find((r) => r.id === regId);
    if (!target) return;
    const willPause = !target.paused;

    setState((prev) => {
      const updatedRegulars = sortRegularTasks(
        prev.regularTasks.map((r) =>
          r.id === regId
            ? { ...r, paused: willPause, updatedAt: new Date().toISOString() }
            : r
        )
      );

      let updatedToday = prev.todayTasks;
      if (willPause) {
        // Remove pending instance from today's plan when paused
        updatedToday = prev.todayTasks.filter(
          (t) => !(t.regularTaskId === regId && !t.completed)
        );
      } else {
        // Resumed: add to today's plan if not already present
        const exists = prev.todayTasks.some((t) => t.regularTaskId === regId);
        if (!exists) {
          const resumedReg = updatedRegulars.find((r) => r.id === regId);
          if (resumedReg) {
            updatedToday = sortTasksByPriority([
              ...prev.todayTasks,
              createDailyInstanceFromRegular(resumedReg),
            ]);
          }
        }
      }

      return {
        ...prev,
        regularTasks: updatedRegulars,
        todayTasks: updatedToday,
      };
    });

    pushToast(
      willPause
        ? `Paused "${target.title}"`
        : `Resumed "${target.title}" for daily plans`,
      'info'
    );
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;

    if (deleteTarget.kind === 'daily' && deleteTarget.id) {
      setState((prev) => ({
        ...prev,
        todayTasks: prev.todayTasks.filter((t) => t.id !== deleteTarget.id),
      }));
      pushToast('Task deleted from today', 'warning');
    } else if (deleteTarget.kind === 'regular' && deleteTarget.id) {
      setState((prev) => ({
        ...prev,
        regularTasks: prev.regularTasks.filter((r) => r.id !== deleteTarget.id),
        todayTasks: prev.todayTasks.filter(
          (t) => t.regularTaskId !== deleteTarget.id
        ),
      }));
      pushToast('Regular task deleted', 'warning');
    } else if (deleteTarget.kind === 'clear-today') {
      setState((prev) => ({
        ...prev,
        todayTasks: [],
      }));
      pushToast("Cleared today's tasks", 'warning');
    }

    setDeleteTarget(null);
  };

  const handleSimulateNextDay = () => {
    setState((prev) => {
      // Force a date mismatch to run the exact daily reset pipeline
      const forcedPrev: DayFlowState = {
        ...prev,
        lastActiveDate: '1999-01-01',
      };
      const { state: nextState } = reconcileDailyState(
        forcedPrev,
        getLocalDateKey()
      );
      return nextState;
    });
    pushToast(
      'Simulated midnight reset: one-time tasks cleared, regular tasks refreshed!',
      'info'
    );
  };

  const handleUpdateProfile = (profile: UserProfile) => {
    setState((prev) => ({ ...prev, profile }));
    pushToast('Profile updated', 'success');
  };

  const openNewDailyTask = () =>
    setTaskModal({
      isOpen: true,
      mode: 'create',
      targetKind: 'daily',
      lockType: false,
    });

  const openNewRegularTask = () =>
    setTaskModal({
      isOpen: true,
      mode: 'create',
      targetKind: 'regular',
      lockType: true,
    });

  return (
    <div className="min-h-screen text-slate-900 relative">
      <AnimatedBackground />

      <AnimatePresence>{isLoading && <LoadingSplash />}</AnimatePresence>

      <AnimatePresence>
        {!isLoading && !isUnlocked && (
          <PinLockOverlay onUnlock={() => setIsUnlocked(true)} />
        )}
      </AnimatePresence>

      <div
        className={`max-w-[1440px] mx-auto flex flex-col lg:flex-row min-h-screen pb-24 lg:pb-6 transition-all duration-300 ${
          !isUnlocked
            ? 'blur-md scale-[1.01] pointer-events-none select-none'
            : ''
        }`}
      >
        <Sidebar
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          onOpenNewTask={openNewDailyTask}
          counts={{
            todayPending: metrics.pending,
            regularActive: metrics.regularActive,
            completed: metrics.completed,
          }}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 pt-4 space-y-5 min-w-0">
          <Header
            profile={state.profile}
            progressPercent={metrics.progressPercent}
            onOpenNewTask={openNewDailyTask}
            onNavigateSettings={() => setActiveSection('settings')}
            onLockApp={() => setIsUnlocked(false)}
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="space-y-5"
            >
              {activeSection === 'dashboard' && (
                <>
                  <OverviewSection
                    total={metrics.total}
                    completed={metrics.completed}
                    pending={metrics.pending}
                    highPriority={metrics.highPriority}
                    progressPercent={metrics.progressPercent}
                  />
                  <TodaysPlan
                    tasks={state.todayTasks}
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    priorityFilter={priorityFilter}
                    onPriorityFilterChange={setPriorityFilter}
                    statusFilter={statusFilter}
                    onStatusFilterChange={setStatusFilter}
                    onToggleTask={handleToggleTask}
                    onEditTask={(task) =>
                      setTaskModal({
                        isOpen: true,
                        mode: 'edit',
                        targetKind: 'daily',
                        editingDailyTask: task,
                        lockType: true,
                      })
                    }
                    onDeleteTask={(task) =>
                      setDeleteTarget({
                        kind: 'daily',
                        id: task.id,
                        title: 'Delete Task?',
                        description: `Remove "${task.title}" from today's plan?`,
                      })
                    }
                    onOpenNewTask={openNewDailyTask}
                  />
                  <RegularTasksSection
                    regularTasks={state.regularTasks}
                    onAddRegular={openNewRegularTask}
                    onEditRegular={(reg) =>
                      setTaskModal({
                        isOpen: true,
                        mode: 'edit',
                        targetKind: 'regular',
                        editingRegularTask: reg,
                        lockType: true,
                      })
                    }
                    onTogglePause={handleTogglePauseRegular}
                    onDeleteRegular={(reg) =>
                      setDeleteTarget({
                        kind: 'regular',
                        id: reg.id,
                        title: 'Delete Regular Task?',
                        description: `"${reg.title}" will be removed from future daily plans and today's list.`,
                      })
                    }
                  />
                </>
              )}

              {activeSection === 'today' && (
                <TodaysPlan
                  tasks={state.todayTasks}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  priorityFilter={priorityFilter}
                  onPriorityFilterChange={setPriorityFilter}
                  statusFilter={statusFilter}
                  onStatusFilterChange={setStatusFilter}
                  onToggleTask={handleToggleTask}
                  onEditTask={(task) =>
                    setTaskModal({
                      isOpen: true,
                      mode: 'edit',
                      targetKind: 'daily',
                      editingDailyTask: task,
                      lockType: true,
                    })
                  }
                  onDeleteTask={(task) =>
                    setDeleteTarget({
                      kind: 'daily',
                      id: task.id,
                      title: 'Delete Task?',
                      description: `Remove "${task.title}" from today's plan?`,
                    })
                  }
                  onOpenNewTask={openNewDailyTask}
                />
              )}

              {activeSection === 'regular' && (
                <RegularTasksSection
                  regularTasks={state.regularTasks}
                  onAddRegular={openNewRegularTask}
                  onEditRegular={(reg) =>
                    setTaskModal({
                      isOpen: true,
                      mode: 'edit',
                      targetKind: 'regular',
                      editingRegularTask: reg,
                      lockType: true,
                    })
                  }
                  onTogglePause={handleTogglePauseRegular}
                  onDeleteRegular={(reg) =>
                    setDeleteTarget({
                      kind: 'regular',
                      id: reg.id,
                      title: 'Delete Regular Task?',
                      description: `"${reg.title}" will be removed from future daily plans and today's list.`,
                    })
                  }
                />
              )}

              {activeSection === 'completed' && (
                <TodaysPlan
                  title="Completed Tasks"
                  subtitle="Everything you have checked off today."
                  tasks={completedTasks}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  priorityFilter={priorityFilter}
                  onPriorityFilterChange={setPriorityFilter}
                  statusFilter="all"
                  onStatusFilterChange={setStatusFilter}
                  hideStatusFilter
                  onToggleTask={handleToggleTask}
                  onEditTask={(task) =>
                    setTaskModal({
                      isOpen: true,
                      mode: 'edit',
                      targetKind: 'daily',
                      editingDailyTask: task,
                      lockType: true,
                    })
                  }
                  onDeleteTask={(task) =>
                    setDeleteTarget({
                      kind: 'daily',
                      id: task.id,
                      title: 'Delete Completed Task?',
                      description: `Remove "${task.title}" from today's history?`,
                    })
                  }
                  onOpenNewTask={openNewDailyTask}
                />
              )}

              {activeSection === 'settings' && (
                <SettingsSection
                  profile={state.profile}
                  lastActiveDate={state.lastActiveDate}
                  onUpdateProfile={handleUpdateProfile}
                  onSimulateNextDay={handleSimulateNextDay}
                  onClearAllTasks={() =>
                    setDeleteTarget({
                      kind: 'clear-today',
                      title: "Clear Today's Tasks?",
                      description:
                        'This removes all tasks currently in Today’s Plan. Your Regular Tasks templates remain safe for tomorrow.',
                    })
                  }
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Create / Edit Task Modal */}
      <TaskFormModal
        isOpen={taskModal.isOpen}
        mode={taskModal.mode}
        lockType={taskModal.lockType}
        heading={
          taskModal.targetKind === 'regular'
            ? taskModal.mode === 'create'
              ? 'New Regular Task'
              : 'Edit Regular Task'
            : undefined
        }
        initialValues={
          taskModal.mode === 'edit' && taskModal.editingDailyTask
            ? {
                title: taskModal.editingDailyTask.title,
                description: taskModal.editingDailyTask.description || '',
                priority: taskModal.editingDailyTask.priority,
                type: taskModal.editingDailyTask.type,
                dueTime: taskModal.editingDailyTask.dueTime || '',
              }
            : taskModal.mode === 'edit' && taskModal.editingRegularTask
            ? {
                title: taskModal.editingRegularTask.title,
                description: taskModal.editingRegularTask.description || '',
                priority: taskModal.editingRegularTask.priority,
                type: 'regular',
                dueTime: taskModal.editingRegularTask.dueTime || '',
              }
            : {
                type: taskModal.targetKind === 'regular' ? 'regular' : 'one-time',
              }
        }
        onClose={() => setTaskModal((prev) => ({ ...prev, isOpen: false }))}
        onSubmit={handleTaskFormSubmit}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title={deleteTarget?.title || ''}
        description={deleteTarget?.description || ''}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />

      <ToastContainer toasts={toasts} />
    </div>
  );
}

export default App;
