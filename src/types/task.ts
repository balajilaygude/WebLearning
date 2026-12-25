export type Priority = 'high' | 'medium' | 'low';

export type TaskType = 'one-time' | 'regular';

export type NavSection =
  | 'dashboard'
  | 'today'
  | 'regular'
  | 'completed'
  | 'settings';

export interface DailyTask {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  type: TaskType;
  dueTime?: string;
  completed: boolean;
  completedAt?: string;
  regularTaskId?: string;
  createdAt: string;
}

export interface RegularTask {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  dueTime?: string;
  paused: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  name: string;
  role: string;
  avatarColor: string;
  avatarInitials: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning';
}

export interface DayFlowState {
  lastActiveDate: string;
  todayTasks: DailyTask[];
  regularTasks: RegularTask[];
  profile: UserProfile;
}
