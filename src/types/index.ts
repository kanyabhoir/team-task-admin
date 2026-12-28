export type SprintStatus = "upcoming" | "active" | "completed";

export interface Sprint {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  status: SprintStatus;
}

export type SprintFormData = Omit<Sprint, "id">;

export interface SprintStats {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  pendingTasks: number;
  overdueTasks: number;
  estimatedHours: number;
  actualHours: number;
  completionPercentage: number;
}

export type MemberStatus = "active" | "inactive";
export type TaskPriority = "low" | "medium" | "high";
export type TaskStatus = "pending" | "in-progress" | "completed";

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  image?: string;
  email?: string;
  phone?: string;
  joiningDate: string;
  status: MemberStatus;
}

export interface Task {
  id: string;
  memberId: string;
  title: string;
  description?: string;
  date: string;
  priority: TaskPriority;
  status: TaskStatus;
  estimatedHours?: number;
  actualHours?: number;
  notes?: string;
  updatedAt?: string;
}

export type TaskFormData = Omit<Task, "id">;
export type MemberFormData = Omit<TeamMember, "id">;

export interface DashboardStats {
  totalMembers: number;
  activeMembers: number;
  tasksToday: number;
  completedTasks: number;
  inProgressTasks: number;
  pendingTasks: number;
  overdueTasks: number;
}

export interface MemberWorkload {
  memberId: string;
  memberName: string;
  usedHours: number;
  maxHours: number;
  percentage: number;
}

export interface MemberTaskStats {
  memberId: string;
  todayTotal: number;
  completed: number;
  pending: number;
  inProgress: number;
}

export interface TaskFilters {
  search: string;
  memberId: string;
  date: string;
  dateFrom: string;
  dateTo: string;
  status: TaskStatus | "all";
  priority: TaskPriority | "all";
}

export type ExportScope =
  | "today"
  | "date-range"
  | "member"
  | "all";

export interface ExportOptions {
  scope: ExportScope;
  dateFrom?: string;
  dateTo?: string;
  memberId?: string;
}
