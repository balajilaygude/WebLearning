import type { DailyTask, DayFlowState, Priority, RegularTask, UserProfile } from '../types/task';
import { getLocalDateKey } from './dateUtils';

const STORAGE_KEY = 'dayflow_planner_v1';

const PRIORITY_RANK: Record<Priority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export function sortTasksByPriority(tasks: DailyTask[]): DailyTask[] {
  return [...tasks].sort((a, b) => {
    const priorityDiff = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
    if (priorityDiff !== 0) return priorityDiff;

    // Within each priority level, unfinished tasks appear before completed tasks
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }

    // Then sort by dueTime if available
    if (a.dueTime && b.dueTime) {
      const timeDiff = a.dueTime.localeCompare(b.dueTime);
      if (timeDiff !== 0) return timeDiff;
    } else if (a.dueTime && !b.dueTime) {
      return -1;
    } else if (!a.dueTime && b.dueTime) {
      return 1;
    }

    return a.createdAt.localeCompare(b.createdAt);
  });
}

export function sortRegularTasks(tasks: RegularTask[]): RegularTask[] {
  return [...tasks].sort((a, b) => {
    if (a.paused !== b.paused) return a.paused ? 1 : -1;
    const priorityDiff = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
    if (priorityDiff !== 0) return priorityDiff;
    return a.createdAt.localeCompare(b.createdAt);
  });
}

export function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function createDailyInstanceFromRegular(reg: RegularTask): DailyTask {
  return {
    id: createId('task'),
    title: reg.title,
    description: reg.description,
    priority: reg.priority,
    type: 'regular',
    dueTime: reg.dueTime,
    completed: false,
    regularTaskId: reg.id,
    createdAt: new Date().toISOString(),
  };
}

const DEFAULT_PROFILE: UserProfile = {
  name: 'User',
  role: 'Daily Focus',
  avatarColor: 'from-blue-600 to-sky-400',
  avatarInitials: 'DF',
};

function getInitialEmptyState(todayKey: string): DayFlowState {
  return {
    lastActiveDate: todayKey,
    todayTasks: [],
    regularTasks: [],
    profile: DEFAULT_PROFILE,
  };
}

/**
 * Performs daily reset if the stored date differs from current local date.
 * Ensures no duplicate regular tasks are ever created.
 */
export function reconcileDailyState(
  state: DayFlowState,
  currentDateKey: string = getLocalDateKey()
): { state: DayFlowState; didReset: boolean } {
  if (state.lastActiveDate !== currentDateKey) {
    // New calendar day detected:
    // 1. Clear all previous one-time tasks
    // 2. Keep all regular tasks
    // 3. Generate fresh pending instances of active regular tasks
    const freshRegularInstances = state.regularTasks
      .filter((reg) => !reg.paused)
      .map(createDailyInstanceFromRegular);

    return {
      didReset: true,
      state: {
        ...state,
        lastActiveDate: currentDateKey,
        todayTasks: sortTasksByPriority(freshRegularInstances),
      },
    };
  }

  // Same calendar day: deduplicate any regularTaskId just in case
  const seenRegularIds = new Set<string>();
  const cleanedTasks: DailyTask[] = [];
  for (const task of state.todayTasks) {
    if (task.regularTaskId) {
      if (seenRegularIds.has(task.regularTaskId)) continue;
      seenRegularIds.add(task.regularTaskId);
    }
    cleanedTasks.push(task);
  }

  return {
    didReset: false,
    state: {
      ...state,
      todayTasks: sortTasksByPriority(cleanedTasks),
    },
  };
}

export function loadDayFlowState(): { state: DayFlowState; didReset: boolean } {
  const todayKey = getLocalDateKey();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const empty = getInitialEmptyState(todayKey);
      saveDayFlowState(empty);
      return { state: empty, didReset: false };
    }

    const parsed = JSON.parse(raw) as Partial<DayFlowState>;
    const cleanTodayTasks = Array.isArray(parsed.todayTasks)
      ? parsed.todayTasks.filter(
          (t) =>
            !t.id.startsWith('task_seed_') &&
            !t.regularTaskId?.startsWith('reg_seed_')
        )
      : [];
    const cleanRegularTasks = Array.isArray(parsed.regularTasks)
      ? parsed.regularTasks.filter((r) => !r.id.startsWith('reg_seed_'))
      : [];

    const cleanProfile =
      parsed.profile?.name && parsed.profile.name !== 'Alex Morgan'
        ? parsed.profile
        : DEFAULT_PROFILE;

    const normalized: DayFlowState = {
      lastActiveDate: parsed.lastActiveDate || todayKey,
      todayTasks: cleanTodayTasks,
      regularTasks: cleanRegularTasks,
      profile: cleanProfile,
    };

    const reconciled = reconcileDailyState(normalized, todayKey);
    if (reconciled.didReset) {
      saveDayFlowState(reconciled.state);
    }
    return reconciled;
  } catch {
    const empty = getInitialEmptyState(todayKey);
    saveDayFlowState(empty);
    return { state: empty, didReset: false };
  }
}

export function saveDayFlowState(state: DayFlowState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
