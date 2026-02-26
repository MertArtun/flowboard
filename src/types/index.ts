export type Priority = 'urgent' | 'high' | 'medium' | 'low' | 'none';
export type Status = 'backlog' | 'todo' | 'in_progress' | 'in_review' | 'done';
export type Role = 'owner' | 'admin' | 'member' | 'viewer';
export type ActivityType =
  | 'task_created'
  | 'task_updated'
  | 'task_moved'
  | 'task_completed'
  | 'task_deleted'
  | 'comment_added'
  | 'member_added'
  | 'member_removed'
  | 'project_created'
  | 'board_created'
  | 'label_added'
  | 'label_removed';
export type ViewType = 'kanban' | 'list' | 'timeline' | 'calendar';

export interface Project {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  status: 'active' | 'archived';
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Board {
  id: string;
  projectId: string;
  name: string;
  view: ViewType;
  createdAt: string;
  updatedAt: string;
}

export interface Column {
  id: string;
  boardId: string;
  name: string;
  color: string;
  order: number;
  wipLimit: number | null;
}

export interface Task {
  id: string;
  boardId: string;
  columnId: string;
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  order: number;
  assigneeIds: string[];
  labelIds: string[];
  subtasks: Subtask[];
  comments: Comment[];
  attachments: Attachment[];
  startDate: string | null;
  dueDate: string | null;
  completedAt: string | null;
  estimatedHours: number | null;
  loggedHours: number;
  createdAt: string;
  updatedAt: string;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Comment {
  id: string;
  memberId: string;
  content: string;
  createdAt: string;
}

export interface Label {
  id: string;
  projectId: string;
  name: string;
  color: string;
}

export interface Member {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatarColor: string;
  createdAt: string;
}

export interface Activity {
  id: string;
  projectId: string;
  taskId: string | null;
  memberId: string;
  type: ActivityType;
  description: string;
  createdAt: string;
}

export interface FilterState {
  search: string;
  assigneeIds: string[];
  priorities: Priority[];
  labelIds: string[];
  dateRange: { start: string | null; end: string | null };
}

export interface UserSettings {
  displayName: string;
  email: string;
  avatarColor: string;
  theme: 'light' | 'dark' | 'system';
  sidebarCollapsed: boolean;
  defaultView: ViewType;
  compactMode: boolean;
  notifications: {
    taskAssigned: boolean;
    taskCommented: boolean;
    dueDateApproaching: boolean;
    dailySummary: boolean;
  };
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  type: string;
  size: number;
  createdAt: string;
}
