import type {
  DashboardStats,
  MemberTaskStats,
  MemberWorkload,
  Task,
  TeamMember,
} from "@/types";
import {
  DAILY_CAPACITY_HOURS,
  getDailyEstimatedHours,
} from "@/utils/capacity";
import { getTodayString, isOverdue } from "@/utils/date";

export function computeDashboardStats(
  members: TeamMember[],
  tasks: Task[]
): DashboardStats {
  const today = getTodayString();
  const todayTasks = tasks.filter((t) => t.date === today);

  return {
    totalMembers: members.length,
    activeMembers: members.filter((m) => m.status === "active").length,
    tasksToday: todayTasks.length,
    completedTasks: todayTasks.filter((t) => t.status === "completed").length,
    inProgressTasks: todayTasks.filter((t) => t.status === "in-progress")
      .length,
    pendingTasks: todayTasks.filter((t) => t.status === "pending").length,
    overdueTasks: tasks.filter((t) => isOverdue(t.date, t.status)).length,
  };
}

export function computeMemberTaskStats(
  memberId: string,
  tasks: Task[],
  date?: string
): MemberTaskStats {
  const targetDate = date ?? getTodayString();
  const memberTasks = tasks.filter(
    (t) => t.memberId === memberId && t.date === targetDate
  );

  return {
    memberId,
    todayTotal: memberTasks.length,
    completed: memberTasks.filter((t) => t.status === "completed").length,
    pending: memberTasks.filter((t) => t.status === "pending").length,
    inProgress: memberTasks.filter((t) => t.status === "in-progress").length,
  };
}

export function computeTeamWorkload(
  members: TeamMember[],
  tasks: Task[],
  date?: string
): MemberWorkload[] {
  const targetDate = date ?? getTodayString();

  return members
    .filter((member) => member.status === "active")
    .map((member) => {
      const usedHours = getDailyEstimatedHours(tasks, member.id, targetDate);
      const percentage = Math.min(
        100,
        Math.round((usedHours / DAILY_CAPACITY_HOURS) * 100)
      );

      return {
        memberId: member.id,
        memberName: member.name,
        usedHours,
        maxHours: DAILY_CAPACITY_HOURS,
        percentage,
      };
    })
    .sort((a, b) => b.usedHours - a.usedHours);
}

export function getRecentTasks(tasks: Task[], limit = 5): Task[] {
  return [...tasks]
    .sort((a, b) => {
      const aTime = a.updatedAt ?? `${a.date}T00:00:00`;
      const bTime = b.updatedAt ?? `${b.date}T00:00:00`;
      return bTime.localeCompare(aTime);
    })
    .slice(0, limit);
}

export function getMemberCurrentStatus(
  stats: MemberTaskStats
): "idle" | "working" | "done" {
  if (stats.todayTotal === 0) return "idle";
  if (stats.completed === stats.todayTotal) return "done";
  return "working";
}
